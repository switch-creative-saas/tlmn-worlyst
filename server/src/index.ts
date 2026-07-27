import express from 'express';
import cors from 'cors';
import { PrismaClient } from '@prisma/client';
import * as XLSX from 'xlsx';
import type { Request } from 'express';

const app = express();
const PORT = process.env.PORT ?? 3001;
const prisma = new PrismaClient();

app.use(cors({ origin: 'http://localhost:3000', credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

type TimesheetStatus = 'DRAFT' | 'SUBMITTED' | 'APPROVED' | 'REJECTED';
type DayOfWeek = 'MON' | 'TUE' | 'WED' | 'THU' | 'FRI' | 'SAT' | 'SUN';

interface TimesheetEntryInput {
  dayOfWeek?: DayOfWeek;
  date: string;
  projectId?: string;
  projectName?: string;
  activity: string;
  hours: number;
  notes?: string;
  isOvertime?: boolean;
}

interface TimesheetNotification {
  id: string;
  key: string;
  userId: string;
  message: string;
  read: boolean;
  createdAt: string;
  timesheetId?: string;
}

const timesheetNotifications: TimesheetNotification[] = [];

function asString(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim() ? value.trim() : undefined;
}

function parseDate(value: unknown): Date | undefined {
  const raw = asString(value);
  if (!raw) return undefined;
  const date = new Date(raw);
  return Number.isNaN(date.getTime()) ? undefined : date;
}

function addDays(date: Date, days: number): Date {
  const out = new Date(date);
  out.setDate(out.getDate() + days);
  return out;
}

function monthRange(month?: string, year?: string) {
  const now = new Date();
  const m = Number(month ?? now.getMonth() + 1);
  const y = Number(year ?? now.getFullYear());
  if (!Number.isFinite(m) || !Number.isFinite(y) || m < 1 || m > 12) return {};
  const start = new Date(Date.UTC(y, m - 1, 1));
  const end = new Date(Date.UTC(y, m, 1));
  return { start, end };
}

function currentUserId(req: Request): string | undefined {
  return asString(req.header('x-user-id'))
    ?? asString(req.query.employeeId)
    ?? asString((req.body as { employeeId?: unknown })?.employeeId);
}

async function getTimesheetConfig() {
  const existing = await prisma.timesheetConfig.findFirst({ orderBy: { updatedAt: 'desc' } });
  if (existing) return existing;
  return prisma.timesheetConfig.create({ data: {} });
}

function calculateTotals(entries: TimesheetEntryInput[], overtimeThreshold: number) {
  const totalHours = entries.reduce((sum, entry) => sum + Number(entry.hours || 0), 0);
  const explicitOvertime = entries.reduce((sum, entry) => sum + (entry.isOvertime ? Number(entry.hours || 0) : 0), 0);
  const thresholdOvertime = Math.max(0, totalHours - overtimeThreshold);
  const overtimeHours = Math.max(explicitOvertime, thresholdOvertime);
  return {
    totalHours,
    overtimeHours,
    regularHours: Math.max(0, totalHours - overtimeHours),
    leaveHours: 0,
  };
}

function serializeTimesheet(timesheet: any) {
  return {
    ...timesheet,
    weekStart: timesheet.weekStart?.toISOString?.().slice(0, 10) ?? timesheet.weekStart,
    weekEnd: timesheet.weekEnd?.toISOString?.().slice(0, 10) ?? timesheet.weekEnd,
    submittedAt: timesheet.submittedAt?.toISOString?.(),
    approvedAt: timesheet.approvedAt?.toISOString?.(),
    createdAt: timesheet.createdAt?.toISOString?.(),
    updatedAt: timesheet.updatedAt?.toISOString?.(),
    employeeName: timesheet.employee?.name,
    supervisorId: timesheet.employee?.supervisorId,
    supervisorName: timesheet.employee?.supervisor?.name,
    department: timesheet.employee?.role,
    approvedByName: timesheet.approvedBy?.name,
    entries: timesheet.entries?.map((entry: any) => ({
      ...entry,
      date: entry.date?.toISOString?.().slice(0, 10) ?? entry.date,
      createdAt: entry.createdAt?.toISOString?.(),
    })) ?? [],
  };
}

async function findTimesheet(id: string) {
  return prisma.timesheet.findUnique({
    where: { id },
    include: {
      employee: { include: { supervisor: true } },
      approvedBy: true,
      entries: { orderBy: [{ date: 'asc' }, { createdAt: 'asc' }] },
    },
  });
}

function enqueueNotification(key: string, userId: string | undefined | null, message: string, timesheetId?: string) {
  if (!userId || timesheetNotifications.some((note) => note.key === key && note.userId === userId)) return;
  timesheetNotifications.unshift({
    id: `ts-note-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    key,
    userId,
    message,
    read: false,
    createdAt: new Date().toISOString(),
    timesheetId,
  });
}

async function runTimesheetNotificationChecks() {
  const config = await getTimesheetConfig();
  const now = new Date();
  const lastWeekStart = addDays(now, -((now.getDay() || 7) + 6));
  lastWeekStart.setHours(0, 0, 0, 0);

  if (now.getDay() === 1 && now.getHours() < 12) {
    const employees = await prisma.user.findMany();
    for (const employee of employees) {
      const timesheet = await prisma.timesheet.findUnique({
        where: { employeeId_weekStart: { employeeId: employee.id, weekStart: lastWeekStart } },
      });
      if (!timesheet || timesheet.status === 'DRAFT' || timesheet.status === 'REJECTED') {
        enqueueNotification(
          `timesheet-reminder-${employee.id}-${lastWeekStart.toISOString().slice(0, 10)}`,
          employee.id,
          'Reminder: Your timesheet for last week has not been submitted. Please submit it as soon as possible.',
        );
      }
    }
  }

  const pendingSince = addDays(now, -config.autoApproveAfterDays);
  const overdueCount = await prisma.timesheet.count({
    where: { status: 'SUBMITTED', submittedAt: { lt: pendingSince } },
  });
  if (overdueCount > 0) {
    const hrManagers = await prisma.user.findMany({ where: { role: { contains: 'HR' } } });
    for (const hr of hrManagers) {
      enqueueNotification(
        `timesheet-hr-escalation-${config.autoApproveAfterDays}-${now.toISOString().slice(0, 10)}`,
        hr.id,
        `${overdueCount} timesheets have been pending approval for more than ${config.autoApproveAfterDays} days. Consider following up.`,
      );
    }
  }
}

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', mode: 'api' });
});

app.get('/api/notifications', (req, res) => {
  const userId = currentUserId(req);
  const notifications = userId
    ? timesheetNotifications.filter((note) => note.userId === userId)
    : timesheetNotifications;
  res.json({
    notifications,
    unreadCount: notifications.filter((note) => !note.read).length,
  });
});

app.get('/api/timesheets/config', async (_req, res) => {
  try {
    res.json(await getTimesheetConfig());
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch timesheet configuration' });
  }
});

app.patch('/api/timesheets/config', async (req, res) => {
  try {
    const existing = await getTimesheetConfig();
    const updated = await prisma.timesheetConfig.update({
      where: { id: existing.id },
      data: req.body,
    });
    res.json(updated);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to update timesheet configuration' });
  }
});

app.get('/api/timesheets/summary', async (req, res) => {
  try {
    await runTimesheetNotificationChecks();
    const week = parseDate(req.query.week);
    const { start, end } = monthRange(asString(req.query.month));
    const where: any = week ? { weekStart: week } : start && end ? { weekStart: { gte: start, lt: end } } : {};
    const users = await prisma.user.count();
    const timesheets = await prisma.timesheet.groupBy({
      by: ['status'],
      where,
      _count: { status: true },
    });
    const counts = Object.fromEntries(timesheets.map((row) => [row.status, row._count.status]));
    res.json({
      totalStaff: users,
      submitted: counts.SUBMITTED ?? 0,
      approved: counts.APPROVED ?? 0,
      rejected: counts.REJECTED ?? 0,
      draft: counts.DRAFT ?? 0,
      notSubmitted: Math.max(0, users - Object.values(counts).reduce((sum: number, n) => sum + Number(n), 0)),
      notifications: timesheetNotifications,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch timesheet summary' });
  }
});

app.get('/api/timesheets/utilization', async (req, res) => {
  try {
    const { start, end } = monthRange(asString(req.query.month), asString(req.query.year));
    const config = await getTimesheetConfig();
    const timesheets = await prisma.timesheet.findMany({
      where: start && end ? { weekStart: { gte: start, lt: end } } : undefined,
      include: { employee: true },
    });
    const byEmployee = new Map<string, { employeeId: string; employeeName: string; department: string; totalHours: number; weeks: number }>();
    for (const ts of timesheets) {
      const row = byEmployee.get(ts.employeeId) ?? {
        employeeId: ts.employeeId,
        employeeName: ts.employee.name,
        department: ts.employee.role,
        totalHours: 0,
        weeks: 0,
      };
      row.totalHours += ts.totalHours;
      row.weeks += 1;
      byEmployee.set(ts.employeeId, row);
    }
    res.json(Array.from(byEmployee.values()).map((row) => {
      const expectedHours = Math.max(1, row.weeks) * config.standardHoursPerWeek;
      return { ...row, expectedHours, utilizationPct: Math.round((row.totalHours / expectedHours) * 100) };
    }));
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch utilization report' });
  }
});

app.get('/api/timesheets/export/payroll', async (req, res) => {
  try {
    const { start, end } = monthRange(asString(req.query.month), asString(req.query.year));
    const timesheets = await prisma.timesheet.findMany({
      where: { status: 'APPROVED', ...(start && end ? { weekStart: { gte: start, lt: end } } : {}) },
      include: { employee: true, approvedBy: true },
      orderBy: [{ weekStart: 'asc' }, { employeeId: 'asc' }],
    });
    const headers = ['Employee ID', 'Employee Name', 'Week Start', 'Week End', 'Total Hours', 'Regular Hours', 'Overtime Hours', 'Leave Hours', 'Approved By', 'Approved At'];
    const rows = timesheets.map((ts) => [
      ts.employeeId,
      ts.employee.name,
      ts.weekStart.toISOString().slice(0, 10),
      ts.weekEnd.toISOString().slice(0, 10),
      ts.totalHours,
      ts.regularHours,
      ts.overtimeHours,
      ts.leaveHours,
      ts.approvedBy?.name ?? '',
      ts.approvedAt?.toISOString() ?? '',
    ]);
    const csv = [headers, ...rows]
      .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename=timesheet-payroll.csv');
    res.send(csv);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to export payroll timesheets' });
  }
});

app.get('/api/timesheets/my', async (req, res) => {
  try {
    const employeeId = currentUserId(req);
    if (!employeeId) return res.status(401).json({ error: 'Current user id required' });
    const weekStart = parseDate(req.query.weekStart);
    const timesheets = await prisma.timesheet.findMany({
      where: { employeeId, ...(weekStart ? { weekStart } : {}) },
      include: { employee: { include: { supervisor: true } }, approvedBy: true, entries: true },
      orderBy: { weekStart: 'desc' },
    });
    res.json(timesheets.map(serializeTimesheet));
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch current user timesheets' });
  }
});

app.get('/api/timesheets', async (req, res) => {
  try {
    const week = parseDate(req.query.week);
    const employeeId = asString(req.query.employeeId);
    const status = asString(req.query.status);
    const department = asString(req.query.department);
    const timesheets = await prisma.timesheet.findMany({
      where: {
        ...(week ? { weekStart: week } : {}),
        ...(employeeId ? { employeeId } : {}),
        ...(status ? { status } : {}),
        ...(department ? { employee: { role: department } } : {}),
      },
      include: { employee: { include: { supervisor: true } }, approvedBy: true, entries: true },
      orderBy: [{ weekStart: 'desc' }, { updatedAt: 'desc' }],
    });
    res.json(timesheets.map(serializeTimesheet));
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch timesheets' });
  }
});

app.get('/api/timesheets/:id', async (req, res) => {
  try {
    const timesheet = await findTimesheet(req.params.id);
    if (!timesheet) return res.status(404).json({ error: 'Timesheet not found' });
    res.json(serializeTimesheet(timesheet));
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch timesheet' });
  }
});

app.post('/api/timesheets', async (req, res) => {
  try {
    const employeeId = currentUserId(req);
    const weekStart = parseDate(req.body.weekStart);
    const entries = Array.isArray(req.body.entries) ? req.body.entries as TimesheetEntryInput[] : [];
    if (!employeeId || !weekStart) return res.status(400).json({ error: 'employeeId and weekStart are required' });
    const config = await getTimesheetConfig();
    const totals = calculateTotals(entries, config.overtimeThreshold);
    const weekEnd = addDays(weekStart, 6);
    const data = {
      employeeId,
      weekStart,
      weekEnd,
      status: 'DRAFT' as TimesheetStatus,
      ...totals,
    };
    const timesheet = await prisma.timesheet.upsert({
      where: { employeeId_weekStart: { employeeId, weekStart } },
      create: data,
      update: { ...data, submittedAt: null, approvedById: null, approvedAt: null, rejectionReason: null },
    });
    await prisma.timesheetEntry.deleteMany({ where: { timesheetId: timesheet.id } });
    if (entries.length > 0) {
      await prisma.timesheetEntry.createMany({
        data: entries.map((entry) => ({
          timesheetId: timesheet.id,
          dayOfWeek: entry.dayOfWeek ?? 'MON',
          date: new Date(entry.date),
          projectName: entry.projectName,
          activity: entry.activity,
          hours: Number(entry.hours || 0),
          notes: entry.notes,
          isOvertime: Boolean(entry.isOvertime),
        })),
      });
    }
    res.status(201).json(serializeTimesheet(await findTimesheet(timesheet.id)));
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to save draft timesheet' });
  }
});

app.post('/api/timesheets/:id/submit', async (req, res) => {
  try {
    const existing = await findTimesheet(req.params.id);
    if (!existing) return res.status(404).json({ error: 'Timesheet not found' });
    const updated = await prisma.timesheet.update({
      where: { id: existing.id },
      data: { status: 'SUBMITTED', submittedAt: new Date(), approvedById: null, approvedAt: null, rejectionReason: null },
      include: { employee: { include: { supervisor: true } }, approvedBy: true, entries: true },
    });
    enqueueNotification(
      `timesheet-submitted-${updated.id}-${updated.submittedAt?.toISOString()}`,
      updated.employee.supervisorId,
      `${updated.employee.name} submitted timesheet for week of ${updated.weekStart.toISOString().slice(0, 10)}. Awaiting your approval.`,
      updated.id,
    );
    res.json({ timesheet: serializeTimesheet(updated), pendingApprovalBadgeCount: timesheetNotifications.filter((note) => note.userId === updated.employee.supervisorId && !note.read).length });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to submit timesheet' });
  }
});

app.post('/api/timesheets/:id/recall', async (req, res) => {
  try {
    const existing = await findTimesheet(req.params.id);
    if (!existing) return res.status(404).json({ error: 'Timesheet not found' });
    if (existing.status !== 'SUBMITTED') return res.status(409).json({ error: 'Only submitted timesheets can be recalled' });
    const updated = await prisma.timesheet.update({
      where: { id: existing.id },
      data: { status: 'DRAFT', submittedAt: null },
      include: { employee: { include: { supervisor: true } }, approvedBy: true, entries: true },
    });
    res.json(serializeTimesheet(updated));
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to recall timesheet' });
  }
});

app.patch('/api/timesheets/:id/approve', async (req, res) => {
  try {
    const approverId = currentUserId(req);
    if (!approverId) return res.status(401).json({ error: 'Approver id required' });
    const existing = await findTimesheet(req.params.id);
    if (!existing) return res.status(404).json({ error: 'Timesheet not found' });
    if (existing.status !== 'SUBMITTED') return res.status(409).json({ error: 'Only submitted timesheets can be approved' });
    const updated = await prisma.timesheet.update({
      where: { id: existing.id },
      data: { status: 'APPROVED', approvedById: approverId, approvedAt: new Date(), rejectionReason: null },
      include: { employee: { include: { supervisor: true } }, approvedBy: true, entries: true },
    });
    enqueueNotification(
      `timesheet-approved-${updated.id}-${updated.approvedAt?.toISOString()}`,
      updated.employeeId,
      `Your timesheet for week of ${updated.weekStart.toISOString().slice(0, 10)} has been approved by ${updated.approvedBy?.name ?? 'Supervisor'}.`,
      updated.id,
    );
    res.json(serializeTimesheet(updated));
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to approve timesheet' });
  }
});

app.patch('/api/timesheets/:id/reject', async (req, res) => {
  try {
    const approverId = currentUserId(req);
    const reason = asString(req.body.reason);
    if (!approverId) return res.status(401).json({ error: 'Approver id required' });
    if (!reason) return res.status(400).json({ error: 'reason is required' });
    const existing = await findTimesheet(req.params.id);
    if (!existing) return res.status(404).json({ error: 'Timesheet not found' });
    if (existing.status !== 'SUBMITTED') return res.status(409).json({ error: 'Only submitted timesheets can be rejected' });
    const updated = await prisma.timesheet.update({
      where: { id: existing.id },
      data: { status: 'REJECTED', approvedById: approverId, approvedAt: null, rejectionReason: reason },
      include: { employee: { include: { supervisor: true } }, approvedBy: true, entries: true },
    });
    enqueueNotification(
      `timesheet-rejected-${updated.id}-${Date.now()}`,
      updated.employeeId,
      `Your timesheet for week of ${updated.weekStart.toISOString().slice(0, 10)} was rejected by ${updated.approvedBy?.name ?? 'Supervisor'}: '${reason}'`,
      updated.id,
    );
    res.json(serializeTimesheet(updated));
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to reject timesheet' });
  }
});

app.get('/api/programs', (_req, res) => {
  res.json({ message: 'Connect PostgreSQL via DATABASE_URL and run prisma db push' });
});

// Logframe Template Download
app.get('/api/logframe/template', (_req, res) => {
  const data = [
    ['Level', 'Code', 'Description', 'Indicator', 'Baseline', 'Annual Target', 'Q1 Target', 'Q2 Target', 'Q3 Target', 'Q4 Target', 'Q1 Actual', 'Q2 Actual', 'Q3 Actual', 'Q4 Actual', 'Cumulative Actual', '% Achievement', 'Means of Verification', 'Assumptions', 'Responsible Person', 'Status', 'Notes'],
    ['Goal', 'G1', 'Reduce leprosy prevalence in Kano State', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', ''],
    ['Outcome', 'O1', 'Increased early case detection', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', ''],
    ['Output', 'O1.1', 'Community sensitization sessions held', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', ''],
    ['Activity', 'O1.1.1', 'Train community health volunteers', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', ''],
  ];
  const ws = XLSX.utils.aoa_to_sheet(data);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Logframe');
  const buffer = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.setHeader('Content-Disposition', 'attachment; filename=logframe-template.xlsx');
  res.send(buffer);
});

// Get Logframe by Officer and Year
app.get('/api/logframe/officer/:officerId/year/:year', async (req, res) => {
  const { officerId, year } = req.params;
  try {
    const logframe = await prisma.logframe.findFirst({
      where: { officerId, year: parseInt(year) },
      include: { items: true, officer: true, thematic: true },
    });
    res.json(logframe);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch logframe' });
  }
});

// Get All Logframes
app.get('/api/logframes', async (_req, res) => {
  try {
    const logframes = await prisma.logframe.findMany({
      include: { items: true, officer: true, thematic: true },
    });
    res.json(logframes);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch logframes' });
  }
});

// Upload and Parse Logframe
app.post('/api/logframe/upload', async (req, res) => {
  try {
    const { year, projectName, thematicId, officerId, donor, notes, fileContent } = req.body;
    
    // Parse Excel file
    const workbook = XLSX.read(fileContent, { type: 'base64' });
    const sheet = workbook.Sheets[workbook.SheetNames[0]];
    const data = XLSX.utils.sheet_to_json(sheet, { header: 1 }) as any[][];
    
    // Create Logframe
    const logframe = await prisma.logframe.create({
      data: {
        year: parseInt(year),
        projectName,
        thematicId,
        officerId,
        donor,
        notes,
      },
    });
    
    // Parse and Create Logframe Items
    const items = [];
    for (let i = 1; i < data.length; i++) {
      const row = data[i];
      if (row[0]) {
        items.push({
          logframeId: logframe.id,
          level: row[0] as string,
          code: row[1] as string,
          parentCode: row[1]?.includes('.') ? row[1].split('.').slice(0, -1).join('.') : null,
          description: row[2] as string,
          indicator: row[3] as string,
          baseline: row[4] as string,
          annualTarget: parseFloat(row[5]) || null,
          q1Target: parseFloat(row[6]) || null,
          q2Target: parseFloat(row[7]) || null,
          q3Target: parseFloat(row[8]) || null,
          q4Target: parseFloat(row[9]) || null,
          q1Actual: parseFloat(row[10]) || 0,
          q2Actual: parseFloat(row[11]) || 0,
          q3Actual: parseFloat(row[12]) || 0,
          q4Actual: parseFloat(row[13]) || 0,
          cumulativeActual: parseFloat(row[14]) || 0,
          percentAchievement: parseFloat(row[15]) || 0,
          mov: row[16] as string,
          assumptions: row[17] as string,
          responsiblePerson: row[18] as string,
          status: row[19] as string || 'Not Started',
          notes: row[20] as string,
        });
      }
    }
    
    await prisma.logframeItem.createMany({ data: items });
    
    const updatedLogframe = await prisma.logframe.findUnique({
      where: { id: logframe.id },
      include: { items: true, officer: true, thematic: true },
    });
    
    res.json(updatedLogframe);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to upload logframe' });
  }
});

// Update Logframe Item Actuals
app.patch('/api/logframe-item/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { q1Actual, q2Actual, q3Actual, q4Actual } = req.body;
    
    const item = await prisma.logframeItem.findUnique({ where: { id } });
    if (!item) return res.status(404).json({ error: 'Item not found' });
    
    const cumulativeActual = (q1Actual ?? item.q1Actual) + (q2Actual ?? item.q2Actual) + (q3Actual ?? item.q3Actual) + (q4Actual ?? item.q4Actual);
    const percentAchievement = item.annualTarget ? (cumulativeActual / item.annualTarget) * 100 : 0;
    
    const updatedItem = await prisma.logframeItem.update({
      where: { id },
      data: {
        q1Actual,
        q2Actual,
        q3Actual,
        q4Actual,
        cumulativeActual,
        percentAchievement,
      },
    });
    
    res.json(updatedItem);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to update item' });
  }
});

// Get Thematics
app.get('/api/thematics', async (_req, res) => {
  try {
    const thematics = await prisma.thematic.findMany();
    res.json(thematics);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch thematics' });
  }
});

app.listen(PORT, () => {
  console.log(`NGO Platform API running on http://localhost:${PORT}`);
});
