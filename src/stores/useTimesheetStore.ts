import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  TimesheetV2,
  TimesheetEntryV2,
  TimesheetStatus,
  TimesheetConfigModel,
  TimesheetUtilizationRow,
  TimesheetActivityRow,
  ProjectTimesheetSummary,
  TimesheetPayrollRow,
} from '@/types';
import type { DemoUser } from './useAuthStore';
import { demoUsers, useAuthStore } from './useAuthStore';

export type DayOfWeek = 'MON' | 'TUE' | 'WED' | 'THU' | 'FRI' | 'SAT' | 'SUN';
export const DAY_ORDER: DayOfWeek[] = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];
export const DAY_LABELS: Record<DayOfWeek, string> = {
  MON: 'Mon', TUE: 'Tue', WED: 'Wed', THU: 'Thu', FRI: 'Fri', SAT: 'Sat', SUN: 'Sun',
};

export function getMondayOf(date: Date): Date {
  const d = new Date(date);
  const day = d.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diff);
  d.setHours(0, 0, 0, 0);
  return d;
}
export function addDays(date: Date, n: number): Date {
  const d = new Date(date); d.setDate(d.getDate() + n); return d;
}
export function fmtDate(d: Date): string {
  return d.toISOString().slice(0, 10);
}
export function fmtRange(start: Date, end: Date): string {
  const s = start.toLocaleDateString(undefined, { day: '2-digit', month: 'short' });
  const e = end.toLocaleDateString(undefined, { day: '2-digit', month: 'short', year: 'numeric' });
  return `${s} – ${e}`;
}
export function dayOfWeekStr(date: Date): DayOfWeek {
  const map: Record<number, DayOfWeek> = { 1: 'MON', 2: 'TUE', 3: 'WED', 4: 'THU', 5: 'FRI', 6: 'SAT', 0: 'SUN' };
  return map[date.getDay()];
}

const DEFAULT_CONFIG: TimesheetConfigModel = {
  standardHoursPerDay: 8,
  standardHoursPerWeek: 40,
  overtimeThreshold: 40,
  doubleTimeThreshold: 48,
  submissionDeadline: 'FRIDAY_5PM',
  requireApproval: true,
  autoApproveAfterDays: 5,
  allowRecall: true,
  trackOvertime: true,
  overtimeRateMult: 1.5,
  requireOvertimeApproval: true,
};

const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);

const WORK_DAYS: DayOfWeek[] = ['MON', 'TUE', 'WED', 'THU', 'FRI'];

function userById(id: string): DemoUser | undefined {
  return demoUsers.find(u => u.id === id);
}
function supervisorOf(user: DemoUser): DemoUser | undefined {
  if (user.supervisorId) return demoUsers.find(u => u.id === user.supervisorId);
  if (user.supervisor) return demoUsers.find(u => u.name === user.supervisor);
  if (user.role === 'HR Manager') return demoUsers.find(u => u.role === 'National Director');
  if (user.role === 'National Director') return undefined;
  return demoUsers.find(u => u.role === 'HR Manager');
}
function projectOptionsFor(user: DemoUser): { id: string; name: string }[] {
  const opts = (user.assignedProjects ?? []).map(p => ({ id: p.replace(/\s+/g, '-').toLowerCase(), name: p }));
  if (!opts.length) opts.push({ id: 'general-admin', name: 'General / Administrative' });
  return opts;
}

function seedTimesheets(): TimesheetV2[] {
  const out: TimesheetV2[] = [];
  const today = new Date('2025-07-25');
  const thisWeek = getMondayOf(today);
  const weeks = [
    { monday: addDays(thisWeek, -14), status: 'APPROVED' as TimesheetStatus, userKeys: ['u-james', 'u-chidi', 'u-ada', 'u-faith', 'u-emeka', 'u-ngozi', 'u-aaron', 'u-amina'] },
    { monday: addDays(thisWeek, -7), status: 'SUBMITTED' as TimesheetStatus, userKeys: ['u-james', 'u-chidi', 'u-ada'] },
    { monday: addDays(thisWeek, -7), status: 'APPROVED' as TimesheetStatus, userKeys: ['u-faith', 'u-emeka', 'u-ngozi', 'u-aaron'] },
    { monday: thisWeek, status: 'DRAFT' as TimesheetStatus, userKeys: ['u-james', 'u-chidi'] },
  ];
  for (const w of weeks) {
    for (const uk of w.userKeys) {
      const user = demoUsers.find(u => u.id === uk);
      if (!user) continue;
      const sup = supervisorOf(user);
      const weekEnd = addDays(w.monday, 6);
      const entries: TimesheetEntryV2[] = [];
      const projOpts = projectOptionsFor(user);
      let total = 0, reg = 0, ovt = 0;
      for (let i = 0; i < 5; i++) {
        const d = addDays(w.monday, i);
        const day = dayOfWeekStr(d);
        const proj = projOpts[i % projOpts.length];
        let hrs = 8;
        if (w.status === 'DRAFT' && i === 4) hrs = 0;
        if (w.status === 'SUBMITTED' && user.id === 'u-james' && i === 2) hrs = 10;
        const isOvt = (w.status === 'SUBMITTED' && user.id === 'u-james' && i === 2);
        total += hrs;
        if (isOvt) ovt += (hrs - 8);
        if (hrs > 0) reg += Math.min(hrs, 8);
        entries.push({
          id: uid(),
          timesheetId: '',
          dayOfWeek: day,
          date: fmtDate(d),
          projectId: proj.id,
          projectName: proj.name,
          activity: ['Field visit', 'Report writing', 'Stakeholder meeting', 'Data entry', 'Training'][i % 5],
          hours: hrs,
          notes: i === 0 ? 'Visited Jos communities' : undefined,
          isOvertime: isOvt,
        });
      }
      const ts: TimesheetV2 = {
        id: `ts-${uk}-${fmtDate(w.monday)}`,
        employeeId: user.id,
        employeeName: user.name,
        supervisorId: sup?.id,
        supervisorName: sup?.name,
        department: user.department,
        weekStart: fmtDate(w.monday),
        weekEnd: fmtDate(weekEnd),
        status: w.status,
        totalHours: total,
        regularHours: reg,
        overtimeHours: ovt,
        doubleTimeHours: 0,
        leaveHours: 0,
        submittedAt: w.status === 'SUBMITTED' || w.status === 'APPROVED' ? fmtDate(w.monday) : undefined,
        approvedById: w.status === 'APPROVED' ? sup?.id : undefined,
        approvedByName: w.status === 'APPROVED' ? sup?.name : undefined,
        approvedAt: w.status === 'APPROVED' ? fmtDate(addDays(w.monday, 3)) : undefined,
        rejectionReason: undefined,
        entries,
        createdAt: fmtDate(w.monday),
        updatedAt: fmtDate(w.monday),
      };
      ts.entries = entries.map(e => ({ ...e, timesheetId: ts.id }));
      out.push(ts);
    }
  }
  return out;
}

export function computeHours(config: TimesheetConfigModel, entries: TimesheetEntryV2[]) {
  const total = entries.reduce((s, e) => s + Number(e.hours || 0), 0);
  let regular = 0, overtime = 0, double = 0;
  const dayTotals: Record<string, number> = {};
  for (const e of entries) dayTotals[e.date] = (dayTotals[e.date] || 0) + Number(e.hours || 0);
  const daySorted = Object.entries(dayTotals).sort(([a], [b]) => a.localeCompare(b));
  let weekRunning = 0;
  for (const [, hrs] of daySorted) {
    weekRunning += hrs;
    if (weekRunning <= config.overtimeThreshold) {
      regular += Math.min(hrs, config.overtimeThreshold - (weekRunning - hrs));
      const leftAfterReg = hrs - Math.min(hrs, config.overtimeThreshold - (weekRunning - hrs));
      if (leftAfterReg > 0) {
        if (weekRunning <= config.doubleTimeThreshold) {
          overtime += Math.min(leftAfterReg, config.doubleTimeThreshold - (weekRunning - hrs - (config.overtimeThreshold - (weekRunning - hrs))));
          const leftAfterOvt = leftAfterReg - Math.min(leftAfterReg, Math.max(0, config.doubleTimeThreshold - (weekRunning - (weekRunning - hrs) - 0)));
          double += Math.max(0, leftAfterOvt);
        } else {
          double += leftAfterReg;
        }
      }
    } else {
      const intoOvt = Math.min(Math.max(0, config.doubleTimeThreshold - (weekRunning - hrs)), hrs);
      overtime += Math.max(0, intoOvt);
      double += hrs - intoOvt;
    }
  }
  if (Math.abs(total - (regular + overtime + double)) > 0.01) {
    overtime = Math.max(0, total - regular - double);
  }
  return { totalHours: round2(total), regularHours: round2(regular), overtimeHours: round2(overtime), doubleTimeHours: round2(double) };
}
function round2(n: number) { return Math.round(n * 100) / 100; }

export function computeIsOvertime(_config: TimesheetConfigModel, entries: TimesheetEntryV2[]): Record<string, boolean> {
  const out: Record<string, boolean> = {};
  for (const e of entries) {
    if (e.hours > 12) out[e.id] = true;
  }
  return out;
}

export interface NewTimesheetEntryDraft {
  dayOfWeek: DayOfWeek;
  date: string;
  projectId?: string;
  projectName?: string;
  activity: string;
  hours: number;
  notes?: string;
  isOvertime?: boolean;
}

export interface UpsertTimesheetParams {
  employeeId: string;
  weekStart: string;
  entries: NewTimesheetEntryDraft[];
}

export interface TimesheetFilters {
  weekStart?: string;
  employeeId?: string;
  department?: string;
  thematic?: string;
  supervisorId?: string;
  statuses?: TimesheetStatus[];
  search?: string;
}

interface TimesheetStoreState {
  timesheets: TimesheetV2[];
  config: TimesheetConfigModel;
  version: number;
  selectedTimesheetId: string | null;

  upsertDraft: (p: UpsertTimesheetParams) => TimesheetV2;
  markDraftSavedAt: (id: string) => void;
  submitTimesheet: (id: string) => { ok: boolean; message: string };
  recallTimesheet: (id: string) => { ok: boolean; message: string };
  approveTimesheet: (id: string, approverId: string) => { ok: boolean; message: string };
  rejectTimesheet: (id: string, approverId: string, reason: string) => { ok: boolean; message: string };

  getByEmployeeWeek: (employeeId: string, weekStart: string) => TimesheetV2 | undefined;
  getByEmployee: (employeeId: string) => TimesheetV2[];
  getForSupervisor: (supervisorId: string) => TimesheetV2[];
  getFiltered: (f: TimesheetFilters) => TimesheetV2[];
  getById: (id: string) => TimesheetV2 | undefined;
  getPendingApprovalsFor: (approverId: string) => TimesheetV2[];
  getSummary: (weekStart?: string) => { totalStaff: number; submitted: number; approved: number; notSubmitted: number; rejected: number; draft: number };
  getProjectDistribution: (month?: string) => ProjectTimesheetSummary[];
  getTopActivities: (month?: string) => TimesheetActivityRow[];
  getUtilization: (month?: string) => TimesheetUtilizationRow[];
  getPayrollForMonth: (month: number, year: number) => TimesheetPayrollRow[];
  exportPayrollCSV: (month: number, year: number) => string;
  setSelectedTimesheet: (id: string | null) => void;
  updateConfig: (partial: Partial<TimesheetConfigModel>) => void;

  broadcastUpdate: () => void;
}

const SYNC_CHANNEL = 'worklyst-timesheet-sync';
let bc: BroadcastChannel | undefined;
try { bc = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel(SYNC_CHANNEL) : undefined; } catch {}

const subs = new Set<() => void>();

export const useTimesheetStore = create<TimesheetStoreState>()(
  persist(
    (set, get) => ({
      timesheets: seedTimesheets(),
      config: { ...DEFAULT_CONFIG },
      version: 0,
      selectedTimesheetId: null,

      upsertDraft: ({ employeeId, weekStart, entries }) => {
        const weekEnd = fmtDate(addDays(new Date(weekStart), 6));
        const config = get().config;
        const mappedEntries: TimesheetEntryV2[] = entries.map(e => {
          const h = Number(e.hours) || 0;
          return {
            id: (e as any).id || uid(),
            timesheetId: '',
            dayOfWeek: e.dayOfWeek,
            date: e.date,
            projectId: e.projectId,
            projectName: e.projectName,
            activity: e.activity,
            hours: h,
            notes: e.notes,
            isOvertime: h > 12,
          };
        });
        const { totalHours, regularHours, overtimeHours, doubleTimeHours } = computeHours(config, mappedEntries);
        const existing = get().timesheets.find(t => t.employeeId === employeeId && t.weekStart === weekStart);
        const emp = userById(employeeId);
        const sup = emp ? supervisorOf(emp) : undefined;
        if (existing) {
          const updated: TimesheetV2 = {
            ...existing,
            weekEnd,
            totalHours,
            regularHours,
            overtimeHours,
            doubleTimeHours,
            entries: mappedEntries.map(e => ({ ...e, timesheetId: existing.id })),
            lastDraftSavedAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          };
          set(s => ({
            timesheets: s.timesheets.map(t => t.id === existing.id ? updated : t),
            version: s.version + 1,
          }));
          get().broadcastUpdate();
          return updated;
        }
        const id = `ts-${employeeId}-${weekStart}-${Date.now()}`;
        const created: TimesheetV2 = {
          id,
          employeeId,
          employeeName: emp?.name || employeeId,
          supervisorId: sup?.id,
          supervisorName: sup?.name,
          department: emp?.department,
          weekStart,
          weekEnd,
          status: 'DRAFT',
          totalHours,
          regularHours,
          overtimeHours,
          doubleTimeHours,
          leaveHours: 0,
          entries: mappedEntries.map(e => ({ ...e, timesheetId: id })),
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          lastDraftSavedAt: new Date().toISOString(),
        };
        set(s => ({ timesheets: [created, ...s.timesheets], version: s.version + 1 }));
        get().broadcastUpdate();
        return created;
      },

      markDraftSavedAt: (id) => {
        set(s => ({
          timesheets: s.timesheets.map(t => t.id === id ? { ...t, lastDraftSavedAt: new Date().toISOString(), updatedAt: new Date().toISOString() } : t),
          version: s.version + 1,
        }));
      },

      submitTimesheet: (id) => {
        const ts = get().timesheets.find(t => t.id === id);
        if (!ts) return { ok: false, message: 'Timesheet not found' };
        if (ts.status !== 'DRAFT' && ts.status !== 'REJECTED') return { ok: false, message: 'Only drafts/rejected can be submitted' };
        const hasAny = ts.entries.some(e => Number(e.hours) > 0);
        if (!hasAny) return { ok: false, message: 'At least one entry must have hours > 0' };
        const missing = ts.entries.filter(e => Number(e.hours) > 0 && !e.activity.trim());
        if (missing.length) return { ok: false, message: 'All entries with hours require an Activity description' };
        const user = useAuthStore.getState();
        if (ts.supervisorId) {
          user.addNotification(`${ts.employeeName} submitted their timesheet for week of ${ts.weekStart}. Please review.`);
        }
        set(s => ({
          timesheets: s.timesheets.map(t => t.id === id
            ? { ...t, status: 'SUBMITTED', submittedAt: new Date().toISOString(), updatedAt: new Date().toISOString() }
            : t),
          version: s.version + 1,
        }));
        const empUser = userById(ts.employeeId);
        if (empUser && userById(empUser.id) && empUser.id === useAuthStore.getState().user.id) {
          // notifications already scoped to current user store instance; seed a notification to current user if they're the submitter
          useAuthStore.getState().addNotification('Your timesheet has been submitted for approval.');
        }
        get().broadcastUpdate();
        return { ok: true, message: 'Timesheet submitted for approval' };
      },

      recallTimesheet: (id) => {
        const ts = get().timesheets.find(t => t.id === id);
        if (!ts) return { ok: false, message: 'Timesheet not found' };
        if (ts.status !== 'SUBMITTED') return { ok: false, message: 'Only submitted timesheets can be recalled' };
        if (!get().config.allowRecall) return { ok: false, message: 'Recall is disabled by HR policy' };
        set(s => ({
          timesheets: s.timesheets.map(t => t.id === id
            ? { ...t, status: 'DRAFT', submittedAt: undefined, updatedAt: new Date().toISOString() }
            : t),
          version: s.version + 1,
        }));
        useAuthStore.getState().addNotification('Timesheet submission recalled.');
        get().broadcastUpdate();
        return { ok: true, message: 'Recalled to draft' };
      },

      approveTimesheet: (id, approverId) => {
        const ts = get().timesheets.find(t => t.id === id);
        if (!ts) return { ok: false, message: 'Timesheet not found' };
        if (ts.status !== 'SUBMITTED') return { ok: false, message: 'Only submitted timesheets can be approved' };
        const approver = userById(approverId);
        set(s => ({
          timesheets: s.timesheets.map(t => t.id === id
            ? {
                ...t, status: 'APPROVED', approvedById: approverId,
                approvedByName: approver?.name, approvedAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
              }
            : t),
          version: s.version + 1,
        }));
        const currentUser = useAuthStore.getState().user;
        if (currentUser.id === ts.employeeId) {
          useAuthStore.getState().addNotification(`Your timesheet for week ${ts.weekStart} has been approved by ${approver?.name || 'HR'}.`);
        } else {
          // Also notify employee via auth store; here we can't switch user so we'll log to notifications
          // In multi-user demo we simulate by using store.addNotification for current user (approver) as ACK
          useAuthStore.getState().addNotification(`Approved ${ts.employeeName}'s timesheet for week ${ts.weekStart}.`);
        }
        get().broadcastUpdate();
        return { ok: true, message: 'Timesheet approved' };
      },

      rejectTimesheet: (id, approverId, reason) => {
        if (!reason?.trim()) return { ok: false, message: 'Rejection reason is required' };
        const ts = get().timesheets.find(t => t.id === id);
        if (!ts) return { ok: false, message: 'Timesheet not found' };
        if (ts.status !== 'SUBMITTED') return { ok: false, message: 'Only submitted timesheets can be rejected' };
        const approver = userById(approverId);
        set(s => ({
          timesheets: s.timesheets.map(t => t.id === id
            ? { ...t, status: 'REJECTED', rejectionReason: reason, approvedById: approverId, approvedByName: approver?.name, approvedAt: new Date().toISOString(), updatedAt: new Date().toISOString() }
            : t),
          version: s.version + 1,
        }));
        useAuthStore.getState().addNotification(`Rejected ${ts.employeeName}'s timesheet: ${reason}`);
        get().broadcastUpdate();
        return { ok: true, message: 'Timesheet rejected' };
      },

      getByEmployeeWeek: (employeeId, weekStart) =>
        get().timesheets.find(t => t.employeeId === employeeId && t.weekStart === weekStart),

      getByEmployee: (employeeId) =>
        [...get().timesheets].filter(t => t.employeeId === employeeId).sort((a, b) => b.weekStart.localeCompare(a.weekStart)),

      getForSupervisor: (supervisorId) =>
        get().timesheets.filter(t => t.supervisorId === supervisorId),

      getFiltered: (f) => {
        let list = [...get().timesheets];
        const emps = demoUsers;
        if (f.employeeId) list = list.filter(t => t.employeeId === f.employeeId);
        if (f.weekStart) list = list.filter(t => t.weekStart === f.weekStart);
        if (f.supervisorId) list = list.filter(t => t.supervisorId === f.supervisorId);
        if (f.department) list = list.filter(t => {
          const emp = emps.find(e => e.id === t.employeeId); return emp?.department === f.department;
        });
        if (f.thematic) list = list.filter(t => {
          const emp = emps.find(e => e.id === t.employeeId);
          return emp?.thematics?.includes(f.thematic!) || emp?.thematic?.includes(f.thematic!);
        });
        if (f.statuses && f.statuses.length) {
          list = list.filter(t => {
            if (f.statuses!.includes('NOT_SUBMITTED')) {
              const inPeriod = f.weekStart ? t.weekStart === f.weekStart : true;
              if (inPeriod && (t.status === 'DRAFT')) {
                // include draft as NOT_SUBMITTED when that filter is active
              }
            }
            return f.statuses!.includes(t.status);
          });
          if (f.statuses.includes('NOT_SUBMITTED')) {
            const empIdsNotSubmitted = new Set(list.filter(t => f.statuses!.includes(t.status)).map(t => t.employeeId));
            // NOT_SUBMITTED: employees without a non-draft record for this week are handled by UI summary only (not here)
            void empIdsNotSubmitted;
          }
        }
        if (f.search) {
          const q = f.search.toLowerCase();
          list = list.filter(t => t.employeeName.toLowerCase().includes(q));
        }
        return list.sort((a, b) => b.weekStart.localeCompare(a.weekStart));
      },

      getById: (id) => get().timesheets.find(t => t.id === id),

      getPendingApprovalsFor: (approverId) =>
        get().timesheets.filter(t => t.status === 'SUBMITTED' && t.supervisorId === approverId)
          .concat(get().timesheets.filter(t => {
            const approver = userById(approverId);
            return approver?.role === 'HR Manager' && t.status === 'SUBMITTED';
          }))
          .filter((v, i, arr) => arr.findIndex(a => a.id === v.id) === i),

      getSummary: (weekStart) => {
        const weeks = weekStart ? get().timesheets.filter(t => t.weekStart === weekStart) : get().timesheets;
        const empSet = new Set(weeks.map(t => t.employeeId));
        const submitted = weeks.filter(t => t.status === 'SUBMITTED').length;
        const approved = weeks.filter(t => t.status === 'APPROVED').length;
        const rejected = weeks.filter(t => t.status === 'REJECTED').length;
        const draft = weeks.filter(t => t.status === 'DRAFT').length;
        const notSubmitted = empSet.size - (submitted + approved + rejected);
        return {
          totalStaff: demoUsers.filter(u => !u.isIntern).length,
          submitted, approved,
          notSubmitted: Math.max(0, notSubmitted + (demoUsers.filter(u => !u.isIntern).length - empSet.size)),
          rejected, draft,
        };
      },

      getProjectDistribution: (month) => {
        const list = get().timesheets.filter(t => {
          if (!month) return true;
          const yyyyMm = t.weekStart.slice(0, 7);
          return yyyyMm === month;
        });
        const map = new Map<string, number>();
        for (const ts of list) {
          for (const e of ts.entries) {
            const name = e.projectName || 'Unspecified';
            map.set(name, (map.get(name) || 0) + Number(e.hours || 0));
          }
        }
        return [...map.entries()].map(([projectName, totalHours]) => ({ projectName, totalHours: round2(totalHours) }))
          .sort((a, b) => b.totalHours - a.totalHours);
      },

      getTopActivities: (month) => {
        const list = get().timesheets.filter(t => {
          if (!month) return true;
          return t.weekStart.slice(0, 7) === month;
        });
        const totals = new Map<string, { hours: number; staff: Set<string> }>();
        let grand = 0;
        for (const ts of list) {
          for (const e of ts.entries) {
            if (!e.activity.trim()) continue;
            const h = Number(e.hours || 0);
            grand += h;
            const key = e.activity.trim();
            const rec = totals.get(key) || { hours: 0, staff: new Set<string>() };
            rec.hours += h;
            rec.staff.add(ts.employeeId);
            totals.set(key, rec);
          }
        }
        return [...totals.entries()]
          .map(([activity, r]) => ({
            activity,
            totalHours: round2(r.hours),
            staffCount: r.staff.size,
            pctOfTotal: grand ? round2((r.hours / grand) * 100) : 0,
          }))
          .sort((a, b) => b.totalHours - a.totalHours);
      },

      getUtilization: (month) => {
        const std = get().config.standardHoursPerDay;
        const workDaysPerWeek = 5;
        let weeksInMonth = 4.33;
        let weeksInScope = weeksInMonth;
        if (month) {
          const [y, m] = month.split('-').map(Number);
          const days = new Date(y, m, 0).getDate();
          const mondays = Math.ceil(days / 7);
          weeksInScope = mondays;
        }
        const expectedPerEmp = Math.round(workDaysPerWeek * std * weeksInScope * 100) / 100;
        const rows = new Map<string, { total: number; name: string; dept: string }>();
        for (const u of demoUsers.filter(u => !u.isIntern)) {
          rows.set(u.id, { total: 0, name: u.name, dept: u.department });
        }
        for (const ts of get().timesheets.filter(t => {
          if (!month) return true;
          return t.weekStart.slice(0, 7) === month;
        })) {
          const rec = rows.get(ts.employeeId);
          if (rec) rec.total += ts.totalHours;
        }
        const out: TimesheetUtilizationRow[] = [];
        for (const [empId, rec] of rows.entries()) {
          const total = round2(rec.total);
          const pct = expectedPerEmp ? round2((total / expectedPerEmp) * 100) : 0;
          out.push({
            employeeId: empId,
            employeeName: rec.name,
            department: rec.dept,
            totalHours: total,
            expectedHours: round2(expectedPerEmp),
            utilizationPct: pct,
          });
        }
        return out.sort((a, b) => b.utilizationPct - a.utilizationPct);
      },

      getPayrollForMonth: (month, year) => {
        const pad = (n: number) => String(n).padStart(2, '0');
        const mm = `${year}-${pad(month)}`;
        const payroll = new Map<string, { emp: DemoUser; regular: number; overtime: number; leave: number; total: number }>();
        for (const ts of get().timesheets) {
          if (!ts.weekStart.startsWith(mm)) continue;
          if (ts.status !== 'APPROVED') continue;
          const existing = payroll.get(ts.employeeId);
          const emp = userById(ts.employeeId);
          if (!emp) continue;
          const rec = existing || { emp, regular: 0, overtime: 0, leave: 0, total: 0 };
          rec.regular += ts.regularHours;
          rec.overtime += ts.overtimeHours;
          rec.leave += ts.leaveHours;
          rec.total += ts.totalHours;
          payroll.set(ts.employeeId, rec);
        }
        return [...payroll.values()].map(r => ({
          employeeId: r.emp.id,
          employeeName: r.emp.name,
          jobTitle: r.emp.designation,
          regularHours: round2(r.regular),
          overtimeHours: round2(r.overtime),
          leaveHours: round2(r.leave),
          totalHours: round2(r.total),
          payrollStatus: 'READY',
          month,
          year,
        }));
      },

      exportPayrollCSV: (month, year) => {
        const rows = get().getPayrollForMonth(month, year);
        const header = ['Employee ID', 'Employee Name', 'Job Title', 'Regular Hours', 'Overtime Hours', 'Leave Hours', 'Total Hours', 'Payroll Status', 'Month', 'Year'];
        const lines = [header.join(',')];
        for (const r of rows) {
          lines.push([r.employeeId, `"${r.employeeName.replace(/"/g, '""')}"`, `"${r.jobTitle.replace(/"/g, '""')}"`, r.regularHours, r.overtimeHours, r.leaveHours, r.totalHours, r.payrollStatus, r.month, r.year].join(','));
        }
        return lines.join('\n');
      },

      setSelectedTimesheet: (id) => set({ selectedTimesheetId: id }),

      updateConfig: (partial) => set(s => ({ config: { ...s.config, ...partial }, version: s.version + 1 })),

      broadcastUpdate: () => {
        set(s => ({ version: s.version + 1 }));
        subs.forEach(fn => { try { fn(); } catch {} });
        try { bc?.postMessage({ v: get().version, t: Date.now() }); } catch {}
      },
    }),
    { name: 'tlmn-timesheets-v1' }
  )
);

if (bc) {
  bc.onmessage = (ev) => {
    if (ev.data?.v !== undefined) {
      subs.forEach(fn => { try { fn(); } catch {} });
    }
  };
}

export function getStatusBadge(s: TimesheetStatus) {
  switch (s) {
    case 'DRAFT': return 'bg-gray-100 text-gray-700';
    case 'SUBMITTED': return 'bg-blue-100 text-blue-700';
    case 'APPROVED': return 'bg-green-100 text-green-700';
    case 'REJECTED': return 'bg-red-100 text-red-700';
    case 'NOT_SUBMITTED': return 'bg-amber-100 text-amber-700';
  }
}
export function getStatusLabel(s: TimesheetStatus) {
  switch (s) {
    case 'DRAFT': return 'Draft';
    case 'SUBMITTED': return 'Submitted';
    case 'APPROVED': return 'Approved';
    case 'REJECTED': return 'Rejected';
    case 'NOT_SUBMITTED': return 'Not Submitted';
  }
}
export function pendingDaysSinceSubmit(submittedAt?: string, now = new Date()): number {
  if (!submittedAt) return 0;
  const diff = now.getTime() - new Date(submittedAt).getTime();
  return Math.floor(diff / (24 * 60 * 60 * 1000));
}

export { WORK_DAYS };
export function projectOptionsForUser(userId: string) {
  const u = userById(userId);
  return u ? projectOptionsFor(u) : [{ id: 'general-admin', name: 'General / Administrative' }];
}
export function getUserById(id: string) { return userById(id); }
