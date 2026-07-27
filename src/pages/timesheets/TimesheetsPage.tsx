import { useMemo, useState, useEffect } from 'react';
import {
  ChevronLeft, ChevronRight, Search, Download, Users, CheckCircle2,
  Clock4, AlertCircle, FileSpreadsheet, BarChart3, Settings as SettingsIcon,
  User, Save, TrendingUp, Eye,
} from 'lucide-react';
import { toast } from 'sonner';
import { ModulePage } from '@/components/layout/ModulePage';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import type {
  TimesheetStatus, TimesheetConfigModel,
  TimesheetUtilizationRow, TimesheetActivityRow,
  ProjectTimesheetSummary, TimesheetPayrollRow, TimesheetSummary,
} from '@/types';
import {
  useTimesheetStore, getMondayOf, addDays, fmtDate, fmtRange,
  getStatusBadge, getStatusLabel, pendingDaysSinceSubmit, DAY_ORDER,
} from '@/stores/useTimesheetStore';
import { demoUsers, useAuthStore } from '@/stores/useAuthStore';
import { MyTimesheetPage, TimesheetReadonlyDrawer } from '@/pages/MyWorkPages';

type HRTab = 'staff' | 'mine' | 'activity' | 'config';

const STATUS_OPTIONS: { value: TimesheetStatus | ''; label: string }[] = [
  { value: '', label: 'All Statuses' },
  { value: 'NOT_SUBMITTED', label: 'Not Submitted' },
  { value: 'DRAFT', label: 'Draft' },
  { value: 'SUBMITTED', label: 'Submitted' },
  { value: 'APPROVED', label: 'Approved' },
  { value: 'REJECTED', label: 'Rejected' },
];

export function TimesheetsPage({ view = 'hr' }: { view?: 'hr' | 'nd' | 'finance' }) {
  const ver = useTimesheetStore(s => s.version);
  const store = useTimesheetStore.getState();
  const currentUser = useAuthStore(s => s.user);
  const config = useTimesheetStore(s => s.config);
  const today = new Date();
  const [weekStart, setWeekStart] = useState(() => getMondayOf(today));
  const currentWeekMonday = useMemo(() => getMondayOf(today), []);
  const canGoNext = weekStart.getTime() < currentWeekMonday.getTime();
  const [tab, setTab] = useState<HRTab>(view === 'hr' || view === 'nd' || view === 'finance' ? 'staff' : 'staff');
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState<TimesheetStatus | ''>('');
  const [supervisorFilter, setSupervisorFilter] = useState('');
  const [drawerId, setDrawerId] = useState<string | null>(null);
  const [payrollMonth, setPayrollMonth] = useState(() => { const d = new Date(); return { m: d.getMonth() + 1, y: d.getFullYear() }; });

  useEffect(() => {
    if (view === 'finance') setTab('staff');
  }, [view]);

  const departments = useMemo(() => Array.from(new Set(demoUsers.map(u => u.department)).values()), []);
  const supervisors = useMemo(() => Array.from(new Set(demoUsers.map(u => u.supervisor).filter(Boolean) as string[]).values()), []);

  const pageTitle = view === 'nd' ? 'Staff Timesheets'
    : view === 'finance' ? 'Staff Timesheets'
    : 'Timesheet Management';

  const breadcrumbs = view === 'nd'
    ? [{ label: 'INSIGHTS' }, { label: 'Staff Timesheets' }]
    : view === 'finance'
      ? [{ label: 'FINANCE' }, { label: 'Staff Timesheets' }]
      : [{ label: 'People & HR' }, { label: 'Timesheets' }];

  const summary = useMemo(() => store.getSummary(fmtDate(weekStart)), [ver, weekStart]);

  const filteredList = useMemo(() => {
    const w = fmtDate(weekStart);
    const weeks = store.getFiltered({ weekStart: w, search, statuses: statusFilter ? [statusFilter] : undefined, department: deptFilter || undefined, supervisorId: supervisorFilter || undefined });
    if (view === 'finance') return weeks.filter(t => t.status === 'APPROVED');
    return weeks;
  }, [ver, weekStart, search, statusFilter, deptFilter, supervisorFilter, view]);

  const allEmps = demoUsers.filter(u => !u.isIntern);
  const empWithoutRecords = useMemo(() => {
    const idsWithRecords = new Set(filteredList.map(t => t.employeeId));
    const base = allEmps.filter(e => !idsWithRecords.has(e.id) && (!deptFilter || e.department === deptFilter));
    return base;
  }, [ver, weekStart, deptFilter, search, view]);

  const exportStaffCSV = () => {
    const headers = ['Employee Name', 'Supervisor', 'Week', 'Regular Hours', 'Overtime', 'Double Time', 'Leave Hours', 'Total', 'Status'];
    const lines = [headers.join(',')];
    for (const t of filteredList) {
      lines.push([`"${t.employeeName}"`, `"${t.supervisorName || ''}"`, `${t.weekStart}–${t.weekEnd}`, t.regularHours, t.overtimeHours, t.doubleTimeHours || 0, t.leaveHours, t.totalHours, getStatusLabel(t.status)].join(','));
    }
    for (const e of empWithoutRecords) {
      const statusName = 'Not Submitted';
      lines.push([`"${e.name}"`, `"${e.supervisor || ''}"`, `${fmtDate(weekStart)}`, 0, 0, 0, 0, 0, statusName].join(','));
    }
    downloadCSV(lines.join('\n'), `timesheets_${fmtDate(weekStart)}.csv`);
  };

  const payrollData = useMemo(() => store.getPayrollForMonth(payrollMonth.m, payrollMonth.y), [ver, payrollMonth]);
  const exportPayroll = () => {
    const csv = store.exportPayrollCSV(payrollMonth.m, payrollMonth.y);
    downloadCSV(csv, `payroll_${payrollMonth.y}-${String(payrollMonth.m).padStart(2, '0')}.csv`);
    toast.success('Payroll CSV exported');
  };

  const projectDist = useMemo(() => store.getProjectDistribution(fmtDate(weekStart).slice(0, 7)), [ver, weekStart]);
  const topActivities = useMemo(() => store.getTopActivities(fmtDate(weekStart).slice(0, 7)), [ver, weekStart]);
  const utilization = useMemo(() => store.getUtilization(fmtDate(weekStart).slice(0, 7)), [ver, weekStart]);
  const utilizationByDept = useMemo(() => {
    const m = new Map<string, { total: number; expected: number; count: number }>();
    for (const r of utilization) {
      const rec = m.get(r.department) || { total: 0, expected: 0, count: 0 };
      rec.total += r.totalHours;
      rec.expected += r.expectedHours;
      rec.count += 1;
      m.set(r.department, rec);
    }
    return [...m.entries()].map(([dept, r]) => ({
      dept,
      pct: r.expected ? Math.round((r.total / r.expected) * 100) : 0,
      total: r.total,
    })).sort((a, b) => b.pct - a.pct);
  }, [utilization]);
  const overallUtil = useMemo(() => {
    const total = utilization.reduce((s, r) => s + r.totalHours, 0);
    const exp = utilization.reduce((s, r) => s + r.expectedHours, 0);
    return exp ? Math.round((total / exp) * 100) : 0;
  }, [utilization]);

  const orgWeeklyHistory = useMemo(() => {
    const weeks: { label: string; total: number }[] = [];
    for (let i = 11; i >= 0; i--) {
      const w = addDays(currentWeekMonday, -7 * i);
      const list = store.getFiltered({ weekStart: fmtDate(w), statuses: ['APPROVED', 'SUBMITTED'] });
      const total = list.reduce((s, t) => s + t.totalHours, 0);
      weeks.push({ label: new Date(w).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }), total });
    }
    return weeks;
  }, [ver]);

  const canApproveAsHR = currentUser.role === 'HR Manager' || currentUser.role === 'Admin / Global Admin' || currentUser.role === 'Admin';
  const canViewOnly = view === 'nd';

  const openDrawerFor = (tsId: string) => setDrawerId(tsId);
  const openDrawerForEmployeeMissing = (empId: string) => {
    // Create a draft record for drawer preview if missing — we just open a synthetic empty one
    const entries = DAY_ORDER.slice(0, 5).map((d, i) => {
      const date = fmtDate(addDays(weekStart, i));
      return {
        id: `ghost-${d}-${i}`, timesheetId: 'ghost',
        dayOfWeek: d, date, projectId: 'general-admin', projectName: 'No record', activity: '—', hours: 0, notes: undefined, isOvertime: false,
      };
    });
    const emp = demoUsers.find(u => u.id === empId)!;
    const synthetic = {
      id: `ghost-${empId}`, employeeId: empId, employeeName: emp.name,
      supervisorName: emp.supervisor, department: emp.department,
      weekStart: fmtDate(weekStart), weekEnd: fmtDate(addDays(weekStart, 6)),
      status: 'NOT_SUBMITTED' as TimesheetStatus,
      totalHours: 0, regularHours: 0, overtimeHours: 0, doubleTimeHours: 0, leaveHours: 0,
      entries, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
    };
    // temporarily inject into store (read-only drawer, so we can use upsertDraft pattern but leave status not-submitted)
    // Instead, just open by ID and let drawer look up; so create synthetic by upserting
    const created = store.upsertDraft({ employeeId: empId, weekStart: fmtDate(weekStart), entries: [] });
    void created;
    setDrawerId(store.getByEmployeeWeek(empId, fmtDate(weekStart))?.id || synthetic.id);
  };

  const drawerTs = drawerId ? store.getById(drawerId) : undefined;
  const drawerPendingDays = drawerTs ? pendingDaysSinceSubmit(drawerTs.submittedAt) : 0;
  const hrOverride = canApproveAsHR && drawerPendingDays >= 3 && view === 'hr';

  return (
    <ModulePage title={pageTitle} breadcrumbs={breadcrumbs}>
      {view === 'finance' ? (
        <FinancePayrollView
          payrollMonth={payrollMonth}
          setPayrollMonth={setPayrollMonth}
          payrollData={payrollData}
          exportPayroll={exportPayroll}
          onOpenDrawer={openDrawerFor}
        />
      ) : (
        <>
          {view === 'nd' && (
            <NdInsightsHeader
              overallUtil={overallUtil}
              utilizationByDept={utilizationByDept}
              orgWeeklyHistory={orgWeeklyHistory}
            />
          )}

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
            <SummaryCard label="Total Staff" value={String(summary.totalStaff)} icon={<Users className="h-4 w-4" />} tone="bg-gray-100 text-gray-700" />
            <SummaryCard label="Submitted" value={String(summary.submitted)} icon={<Clock4 className="h-4 w-4" />} tone="bg-blue-100 text-blue-700" />
            <SummaryCard label="Approved" value={String(summary.approved)} icon={<CheckCircle2 className="h-4 w-4" />} tone="bg-green-100 text-green-700" />
            <SummaryCard label="Not Submitted" value={String(summary.notSubmitted)} icon={<AlertCircle className="h-4 w-4" />} tone="bg-amber-100 text-amber-700" />
          </div>

          <div className="bg-glass/40 border-b border-border/40 backdrop-blur-sm px-4 mb-4 rounded-t-lg">
            <div className="flex items-center gap-1 overflow-x-auto">
              {(view === 'hr' ? (
                [{ k: 'staff', label: 'Employee Timesheets' }, { k: 'mine', label: 'My Timesheets' }, { k: 'activity', label: 'Activity Info' }, { k: 'config', label: 'Configuration' }] as { k: HRTab; label: string }[]
              ) : view === 'nd' ? (
                [{ k: 'staff', label: 'Staff Timesheets' }, { k: 'activity', label: 'Activity Info' }] as { k: HRTab; label: string }[]
              ) : (
                [{ k: 'staff', label: 'Employee Timesheets' }] as { k: HRTab; label: string }[]
              )).map(t => (
                <button key={t.k} onClick={() => setTab(t.k)}
                  className={cn('px-4 py-2.5 text-sm font-medium whitespace-nowrap',
                    tab === t.k ? 'text-brand-primary border-b-2 border-brand-primary' : 'text-gray-600 hover:text-gray-800')}>
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {tab === 'staff' && (
            <div className="space-y-4">
              <div className="flex flex-wrap gap-2 items-center justify-between">
                <div className="flex flex-wrap items-center gap-2">
                  <div className="flex items-center gap-2">
                    <Button size="sm" variant="outline" onClick={() => setWeekStart(d => addDays(d, -7))}><ChevronLeft className="h-4 w-4" /> Prev</Button>
                    <div className="rounded-md border bg-[#82154F]/5 px-3 py-1.5 text-sm font-semibold text-[#82154F]">
                      Week of {fmtRange(weekStart, addDays(weekStart, 4))}
                    </div>
                    <Button size="sm" variant="outline" disabled={!canGoNext} onClick={() => setWeekStart(d => addDays(d, 7))}>Next <ChevronRight className="h-4 w-4" /></Button>
                  </div>
                  <div className="relative">
                    <Search className="h-4 w-4 absolute left-2 top-1/2 -translate-y-1/2 text-gray-400" />
                    <Input className="pl-8 w-56" placeholder="Search employee name..." value={search} onChange={e => setSearch(e.target.value)} />
                  </div>
                  <select className="h-9 rounded-md border bg-white px-2 text-sm" value={deptFilter} onChange={e => setDeptFilter(e.target.value)}>
                    <option value="">All Departments</option>
                    {departments.map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                  <select className="h-9 rounded-md border bg-white px-2 text-sm" value={statusFilter} onChange={e => setStatusFilter(e.target.value as any)}>
                    {STATUS_OPTIONS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
                  </select>
                  <select className="h-9 rounded-md border bg-white px-2 text-sm" value={supervisorFilter} onChange={e => setSupervisorFilter(e.target.value)}>
                    <option value="">All Supervisors</option>
                    {supervisors.map(s => <option key={s} value={demoUsers.find(u => u.name === s)?.id || s}>{s}</option>)}
                  </select>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" onClick={exportStaffCSV}><FileSpreadsheet className="h-4 w-4" /> Export to CSV</Button>
                </div>
              </div>

              <div className="overflow-x-auto rounded-lg border">
                <table className="w-full min-w-[1100px] text-sm">
                  <thead className="bg-[#F8FAFC]">
                    <tr>
                      {['Employee Name', 'Supervisor', 'Regular Time', 'Overtime', 'Double Time', 'Leave Time', 'Total Time', 'Status', 'Actions'].map(h => (
                        <th key={h} className="px-3 py-2 text-left text-xs font-semibold text-gray-500">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {filteredList.map(t => (
                      <StaffRow key={t.id} ts={t}
                        onOpen={() => openDrawerFor(t.id)}
                        pendingDays={pendingDaysSinceSubmit(t.submittedAt)} />
                    ))}
                    {empWithoutRecords.filter(e => !search || e.name.toLowerCase().includes(search.toLowerCase())).map(e => (
                      <tr key={e.id + '-missing'} className="border-t hover:bg-gray-50/50 cursor-pointer" onClick={() => openDrawerForEmployeeMissing(e.id)}>
                        <td className="px-3 py-2 font-medium">{e.name}</td>
                        <td className="px-3 py-2 text-gray-600">{e.supervisor || '—'}</td>
                        <td className="px-3 py-2">0.0h</td>
                        <td className="px-3 py-2">0.0h</td>
                        <td className="px-3 py-2">0.0h</td>
                        <td className="px-3 py-2">0.0h</td>
                        <td className="px-3 py-2">0.0h</td>
                        <td className="px-3 py-2"><Badge className={cn('text-[11px]', getStatusBadge('NOT_SUBMITTED'))}>{getStatusLabel('NOT_SUBMITTED')}</Badge></td>
                        <td className="px-3 py-2">
                          <Button size="sm" variant="ghost" className="h-7 px-2 text-xs"><Eye className="h-3.5 w-3.5" /> View</Button>
                        </td>
                      </tr>
                    ))}
                    {filteredList.length === 0 && empWithoutRecords.length === 0 && (
                      <tr><td colSpan={9} className="px-3 py-10 text-center text-gray-500">No timesheets found for this week.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 'mine' && view === 'hr' && (
            <div>
              <MyTimesheetPage />
            </div>
          )}

          {tab === 'activity' && (
            <ActivityInfoView
              projectDist={projectDist}
              topActivities={topActivities}
              utilization={utilization}
              weekLabel={fmtRange(weekStart, addDays(weekStart, 4))}
            />
          )}

          {tab === 'config' && view === 'hr' && (
            <ConfigPanel config={config} onSave={(p) => { store.updateConfig(p); toast.success('Configuration saved'); }} />
          )}
        </>
      )}

      {drawerId && drawerTs && (
        <TimesheetReadonlyDrawer
          timesheetId={drawerId}
          onClose={() => setDrawerId(null)}
          canApprove={canApproveAsHR && view === 'hr' && !canViewOnly}
          approverId={currentUser.id}
          hrOverride={hrOverride}
          pendingDays={drawerPendingDays}
        />
      )}
    </ModulePage>
  );
}

function SummaryCard({ label, value, icon, tone }: { label: string; value: string; icon: React.ReactNode; tone: string }) {
  return (
    <div className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
      <div className="flex items-center justify-between">
        <div className="text-xs text-gray-500">{label}</div>
        <div className={cn('rounded-md p-1.5', tone)}>{icon}</div>
      </div>
      <div className="mt-2 text-2xl font-bold text-gray-800">{value}</div>
    </div>
  );
}

function StaffRow({ ts, onOpen, pendingDays }: { ts: ReturnType<typeof useTimesheetStore.getState>['timesheets'][number]; onOpen: () => void; pendingDays: number }) {
  return (
    <tr className="border-t hover:bg-gray-50/50 cursor-pointer" onClick={onOpen}>
      <td className="px-3 py-2 font-medium">{ts.employeeName}</td>
      <td className="px-3 py-2 text-gray-600">{ts.supervisorName || '—'}</td>
      <td className="px-3 py-2">{ts.regularHours.toFixed(1)}h</td>
      <td className="px-3 py-2">{ts.overtimeHours.toFixed(1)}h</td>
      <td className="px-3 py-2">{(ts.doubleTimeHours || 0).toFixed(1)}h</td>
      <td className="px-3 py-2">{ts.leaveHours.toFixed(1)}h</td>
      <td className="px-3 py-2 font-semibold">{ts.totalHours.toFixed(1)}h</td>
      <td className="px-3 py-2">
        <div className="flex items-center gap-2">
          <Badge className={cn('text-[11px]', getStatusBadge(ts.status))}>{getStatusLabel(ts.status)}</Badge>
          {ts.status === 'SUBMITTED' && pendingDays >= 3 && (
            <span className="inline-flex items-center gap-1 text-[11px] text-amber-700"><AlertCircle className="h-3 w-3" /> {pendingDays}d pending</span>
          )}
        </div>
      </td>
      <td className="px-3 py-2" onClick={e => { e.stopPropagation(); onOpen(); }}>
        <Button size="sm" variant="ghost" className="h-7 px-2 text-xs"><Eye className="h-3.5 w-3.5" /> View</Button>
      </td>
    </tr>
  );
}

function ActivityInfoView({ projectDist, topActivities, utilization, weekLabel }: {
  projectDist: ProjectTimesheetSummary[];
  topActivities: TimesheetActivityRow[];
  utilization: TimesheetUtilizationRow[];
  weekLabel: string;
}) {
  const maxHours = Math.max(1, ...projectDist.map(p => p.totalHours));
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
        <div className="mb-4 flex items-center gap-2"><BarChart3 className="h-4 w-4 text-[#82154F]" /><h3 className="font-semibold">Project Time Distribution — {weekLabel}</h3></div>
        {projectDist.length === 0 ? <p className="text-sm text-gray-500">No hours logged this period.</p> : (
          <div className="space-y-3">
            {projectDist.slice(0, 8).map(p => (
              <div key={p.projectName}>
                <div className="flex justify-between text-xs mb-1">
                  <span className="font-medium text-gray-700">{p.projectName}</span>
                  <span className="text-gray-500">{p.totalHours.toFixed(1)}h</span>
                </div>
                <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
                  <div className="h-full rounded-full bg-[#82154F]" style={{ width: `${(p.totalHours / maxHours) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
        <div className="mb-4 flex items-center gap-2"><TrendingUp className="h-4 w-4 text-[#82154F]" /><h3 className="font-semibold">Top Activities</h3></div>
        <div className="overflow-x-auto rounded-lg border">
          <table className="w-full min-w-[420px] text-sm">
            <thead className="bg-[#F8FAFC]">
              <tr>
                <th className="px-3 py-2 text-left text-xs font-semibold text-gray-500">Activity Description</th>
                <th className="px-3 py-2 text-right text-xs font-semibold text-gray-500">Total Hours</th>
                <th className="px-3 py-2 text-right text-xs font-semibold text-gray-500">No. Staff</th>
                <th className="px-3 py-2 text-right text-xs font-semibold text-gray-500">% of Time</th>
              </tr>
            </thead>
            <tbody>
              {topActivities.slice(0, 8).map(a => (
                <tr key={a.activity} className="border-t">
                  <td className="px-3 py-2">{a.activity}</td>
                  <td className="px-3 py-2 text-right font-semibold">{a.totalHours.toFixed(1)}h</td>
                  <td className="px-3 py-2 text-right">{a.staffCount}</td>
                  <td className="px-3 py-2 text-right">{a.pctOfTotal.toFixed(1)}%</td>
                </tr>
              ))}
              {topActivities.length === 0 && <tr><td colSpan={4} className="px-3 py-6 text-center text-gray-500">No data.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm lg:col-span-2">
        <div className="mb-4 flex items-center gap-2"><User className="h-4 w-4 text-[#82154F]" /><h3 className="font-semibold">Staff Utilization — {weekLabel}</h3></div>
        <div className="overflow-x-auto rounded-lg border">
          <table className="w-full min-w-[620px] text-sm">
            <thead className="bg-[#F8FAFC]">
              <tr>
                <th className="px-3 py-2 text-left text-xs font-semibold text-gray-500">Employee</th>
                <th className="px-3 py-2 text-left text-xs font-semibold text-gray-500">Department</th>
                <th className="px-3 py-2 text-right text-xs font-semibold text-gray-500">Total Hours This Period</th>
                <th className="px-3 py-2 text-right text-xs font-semibold text-gray-500">Expected</th>
                <th className="px-3 py-2 text-left text-xs font-semibold text-gray-500 w-64">Utilization</th>
              </tr>
            </thead>
            <tbody>
              {utilization.map(u => (
                <tr key={u.employeeId} className="border-t">
                  <td className="px-3 py-2 font-medium">{u.employeeName}</td>
                  <td className="px-3 py-2 text-gray-600">{u.department}</td>
                  <td className="px-3 py-2 text-right">{u.totalHours.toFixed(1)}h</td>
                  <td className="px-3 py-2 text-right">{u.expectedHours.toFixed(1)}h</td>
                  <td className="px-3 py-2">
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-2 rounded-full bg-gray-100 overflow-hidden">
                        <div className={cn('h-full rounded-full',
                          u.utilizationPct < 80 ? 'bg-amber-500' : u.utilizationPct > 100 ? 'bg-red-500' : 'bg-green-500')}
                          style={{ width: `${Math.min(100, u.utilizationPct)}%` }} />
                      </div>
                      <span className={cn('text-xs font-semibold w-12 text-right',
                        u.utilizationPct < 80 ? 'text-amber-700' : u.utilizationPct > 100 ? 'text-red-700' : 'text-green-700')}>{u.utilizationPct}%</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function ConfigPanel({ config, onSave }: { config: TimesheetConfigModel; onSave: (p: Partial<TimesheetConfigModel>) => void }) {
  const [local, setLocal] = useState(config);
  useEffect(() => { setLocal(config); }, [config]);
  return (
    <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm max-w-3xl mx-auto">
      <div className="mb-5 flex items-center gap-2"><SettingsIcon className="h-4 w-4 text-[#82154F]" /><h3 className="font-semibold text-lg">Work Week & Approval Settings</h3></div>

      <section className="mb-8">
        <h4 className="font-semibold text-sm text-gray-700 mb-3">Work Week Settings</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <NumberField label="Standard hours per day" value={local.standardHoursPerDay} min={1} max={24} step={0.5}
            onChange={v => setLocal({ ...local, standardHoursPerDay: v })} />
          <NumberField label="Standard hours per week" value={local.standardHoursPerWeek} min={5} max={80} step={1}
            onChange={v => setLocal({ ...local, standardHoursPerWeek: v })} />
          <NumberField label="Overtime threshold (h/week)" value={local.overtimeThreshold} min={5} max={120} step={1}
            onChange={v => setLocal({ ...local, overtimeThreshold: v })} />
          <NumberField label="Double time threshold (h/week)" value={local.doubleTimeThreshold} min={5} max={168} step={1}
            onChange={v => setLocal({ ...local, doubleTimeThreshold: v })} />
          <div className="md:col-span-2">
            <Label htmlFor="deadline">Submission deadline</Label>
            <select id="deadline" className="mt-1 h-10 w-full rounded-md border bg-white px-3 text-sm"
              value={local.submissionDeadline}
              onChange={e => setLocal({ ...local, submissionDeadline: e.target.value as any })}>
              <option value="FRIDAY_5PM">Friday 5:00 PM</option>
              <option value="SUNDAY_MIDNIGHT">Sunday Midnight</option>
              <option value="MONDAY_9AM">Monday 9:00 AM</option>
            </select>
          </div>
        </div>
      </section>

      <section className="mb-8">
        <h4 className="font-semibold text-sm text-gray-700 mb-3">Approval Settings</h4>
        <div className="space-y-3">
          <ToggleRow label="Require supervisor approval" description="Submitted timesheets must be approved by supervisor."
            checked={local.requireApproval} onChange={v => setLocal({ ...local, requireApproval: v })} />
          <NumberField label="Auto-approve after N days (if supervisor doesn't act)"
            value={local.autoApproveAfterDays} min={1} max={30} step={1}
            onChange={v => setLocal({ ...local, autoApproveAfterDays: v })} />
          <ToggleRow label="Allow employees to recall submitted timesheets" description="If enabled, employees can take back submissions before approval."
            checked={local.allowRecall} onChange={v => setLocal({ ...local, allowRecall: v })} />
        </div>
      </section>

      <section className="mb-6">
        <h4 className="font-semibold text-sm text-gray-700 mb-3">Overtime Settings</h4>
        <div className="space-y-3">
          <ToggleRow label="Track overtime" description="Classify hours beyond overtime threshold separately for payroll."
            checked={local.trackOvertime} onChange={v => setLocal({ ...local, trackOvertime: v })} />
          <NumberField label="Overtime rate multiplier" value={local.overtimeRateMult} min={1} max={5} step={0.1}
            onChange={v => setLocal({ ...local, overtimeRateMult: v })} />
          <ToggleRow label="Require separate approval for overtime" description="Flag overtime entries for extra attention."
            checked={local.requireOvertimeApproval} onChange={v => setLocal({ ...local, requireOvertimeApproval: v })} />
        </div>
      </section>

      <div className="flex justify-end">
        <Button className="bg-[#82154F] text-white" onClick={() => onSave(local)}><Save className="h-4 w-4" /> Save Configuration</Button>
      </div>
    </div>
  );
}

function NumberField({ label, value, min, max, step, onChange }: { label: string; value: number; min: number; max: number; step: number; onChange: (n: number) => void }) {
  return (
    <div>
      <Label>{label}</Label>
      <Input type="number" min={min} max={max} step={step} className="mt-1"
        value={value}
        onChange={e => onChange(Number(e.target.value))} />
    </div>
  );
}

function ToggleRow({ label, description, checked, onChange }: { label: string; description?: string; checked: boolean; onChange: (b: boolean) => void }) {
  return (
    <div className="flex items-start justify-between gap-4 rounded-md border p-3">
      <div>
        <div className="text-sm font-semibold text-gray-700">{label}</div>
        {description && <div className="text-xs text-gray-500 mt-0.5">{description}</div>}
      </div>
      <Switch checked={checked} onCheckedChange={onChange} />
    </div>
  );
}

function FinancePayrollView({ payrollMonth, setPayrollMonth, payrollData, exportPayroll, onOpenDrawer }: {
  payrollMonth: { m: number; y: number };
  setPayrollMonth: (v: { m: number; y: number }) => void;
  payrollData: TimesheetPayrollRow[];
  exportPayroll: () => void;
  onOpenDrawer: (id: string) => void;
}) {
  const store = useTimesheetStore.getState();
  const months = Array.from({ length: 12 }, (_, i) => i + 1);
  const years = Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - 2 + i);
  const totalRegular = payrollData.reduce((s, r) => s + r.regularHours, 0);
  const totalOvertime = payrollData.reduce((s, r) => s + r.overtimeHours, 0);
  const grandTotal = payrollData.reduce((s, r) => s + r.totalHours, 0);
  const tsForMonth = (eid: string) => store.getByEmployee(eid).find(t => t.weekStart.startsWith(`${payrollMonth.y}-${String(payrollMonth.m).padStart(2, '0')}`));
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-semibold text-lg flex items-center gap-2"><FileSpreadsheet className="h-4 w-4 text-[#82154F]" /> Payroll Period Summary</h3>
          <p className="text-sm text-gray-500">Approved timesheets only, for payroll import.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select className="h-9 rounded-md border bg-white px-2 text-sm" value={payrollMonth.m} onChange={e => setPayrollMonth({ ...payrollMonth, m: Number(e.target.value) })}>
            {months.map(m => <option key={m} value={m}>{new Date(2000, m - 1, 1).toLocaleString(undefined, { month: 'long' })}</option>)}
          </select>
          <select className="h-9 rounded-md border bg-white px-2 text-sm" value={payrollMonth.y} onChange={e => setPayrollMonth({ ...payrollMonth, y: Number(e.target.value) })}>
            {years.map(y => <option key={y} value={y}>{y}</option>)}
          </select>
          <Button className="bg-[#82154F] text-white" onClick={exportPayroll}><Download className="h-4 w-4" /> Export Payroll Data (CSV)</Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
        <SummaryCard label="Records" value={String(payrollData.length)} icon={<Users className="h-4 w-4" />} tone="bg-gray-100 text-gray-700" />
        <SummaryCard label="Regular Hours" value={totalRegular.toFixed(1) + 'h'} icon={<Clock4 className="h-4 w-4" />} tone="bg-blue-100 text-blue-700" />
        <SummaryCard label="Overtime Hours" value={totalOvertime.toFixed(1) + 'h'} icon={<AlertCircle className="h-4 w-4" />} tone="bg-amber-100 text-amber-700" />
        <SummaryCard label="Total Payable Hours" value={grandTotal.toFixed(1) + 'h'} icon={<CheckCircle2 className="h-4 w-4" />} tone="bg-green-100 text-green-700" />
      </div>

      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full min-w-[900px] text-sm">
          <thead className="bg-[#F8FAFC]">
            <tr>
              {['Employee ID', 'Employee', 'Job Title', 'Regular Hours', 'Overtime Hours', 'Leave Hours', 'Total Hours', 'Status', 'Actions'].map(h => (
                <th key={h} className="px-3 py-2 text-left text-xs font-semibold text-gray-500">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {payrollData.map(r => (
              <tr key={r.employeeId} className="border-t hover:bg-gray-50/50">
                <td className="px-3 py-2 text-gray-500 text-xs">{r.employeeId}</td>
                <td className="px-3 py-2 font-medium">{r.employeeName}</td>
                <td className="px-3 py-2 text-gray-600">{r.jobTitle}</td>
                <td className="px-3 py-2">{r.regularHours.toFixed(1)}</td>
                <td className="px-3 py-2">{r.overtimeHours.toFixed(1)}</td>
                <td className="px-3 py-2">{r.leaveHours.toFixed(1)}</td>
                <td className="px-3 py-2 font-semibold">{r.totalHours.toFixed(1)}</td>
                <td className="px-3 py-2"><Badge className="bg-green-100 text-green-700 text-[11px]">Approved</Badge></td>
                <td className="px-3 py-2">
                  {(() => {
                    const ts = tsForMonth(r.employeeId);
                    return ts ? (
                      <Button size="sm" variant="ghost" className="h-7 px-2 text-xs" onClick={() => onOpenDrawer(ts.id)}><Eye className="h-3.5 w-3.5" /> View</Button>
                    ) : null;
                  })()}
                </td>
              </tr>
            ))}
            {payrollData.length === 0 && <tr><td colSpan={9} className="px-3 py-10 text-center text-gray-500">No approved timesheets for this month.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function NdInsightsHeader({ overallUtil, utilizationByDept, orgWeeklyHistory }: {
  overallUtil: number;
  utilizationByDept: Array<{ dept: string; pct: number; total: number }>;
  orgWeeklyHistory: Array<{ label: string; total: number }>;
}) {
  const maxWeek = Math.max(1, ...orgWeeklyHistory.map(w => w.total));
  return (
    <div className="space-y-4 mb-6">
      <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
        <div className="mb-3 flex items-center gap-2"><BarChart3 className="h-4 w-4 text-[#82154F]" /><h3 className="font-semibold">Overall Staff Utilization This Period</h3></div>
        <div className="flex items-center justify-between gap-3 mb-2">
          <span className="text-2xl font-bold text-gray-800">{overallUtil}%</span>
          <span className={cn('text-xs font-semibold px-2 py-0.5 rounded-full', overallUtil < 80 ? 'bg-amber-100 text-amber-700' : overallUtil > 100 ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700')}>
            {overallUtil < 80 ? 'Under target' : overallUtil > 100 ? 'Over target (OT flagged)' : 'On target'}
          </span>
        </div>
        <div className="h-3.5 bg-gray-100 rounded-full overflow-hidden">
          <div className={cn('h-full rounded-full', overallUtil < 80 ? 'bg-amber-500' : overallUtil > 100 ? 'bg-red-500' : 'bg-green-500')}
            style={{ width: `${Math.min(100, overallUtil)}%` }} />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
          <h3 className="font-semibold mb-3">Utilization by Department</h3>
          <div className="space-y-3">
            {utilizationByDept.map(d => (
              <div key={d.dept}>
                <div className="flex justify-between text-xs mb-1">
                  <span className="font-medium text-gray-700">{d.dept}</span>
                  <span className="font-semibold text-[#82154F]">{d.pct}%</span>
                </div>
                <div className="h-2.5 bg-gray-100 rounded-full overflow-hidden">
                  <div className="h-full rounded-full bg-[#82154F]" style={{ width: `${Math.min(100, d.pct)}%` }} />
                </div>
              </div>
            ))}
            {utilizationByDept.length === 0 && <p className="text-xs text-gray-500">No data this period.</p>}
          </div>
        </div>
        <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
          <h3 className="font-semibold mb-3">Monthly Hours — Past 12 Weeks</h3>
          <div className="flex items-end gap-2 h-40 mt-3">
            {orgWeeklyHistory.map(w => (
              <div key={w.label} className="flex-1 flex flex-col items-center gap-1">
                <div className="w-full bg-[#82154F]/90 rounded-t" style={{ height: `${(w.total / maxWeek) * 100}%`, minHeight: w.total > 0 ? 3 : 0 }} title={`${w.total.toFixed(1)}h`} />
                <span className="text-[10px] text-gray-500 whitespace-nowrap -rotate-45 origin-left">{w.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function downloadCSV(content: string, name: string) {
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function HrTimesheetsPage() { return <TimesheetsPage view="hr" />; }
export function NdTimesheetsPage() { return <TimesheetsPage view="nd" />; }
export function FinanceTimesheetsPage() { return <TimesheetsPage view="finance" />; }
