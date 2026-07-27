import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import {
  Calendar, Clock, FileText, Send, Info, ChevronLeft, ChevronRight,
  Plus, X, Save, CheckCircle, AlertTriangle, XCircle, Clock3,
  Eye, Pencil, BarChart3,
} from 'lucide-react';
import { toast } from 'sonner';
import { ModulePage } from '@/components/layout/ModulePage';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { useAuthStore } from '@/stores/useAuthStore';
import { useWorkflowStore } from '@/stores/useWorkflowStore';
import { qrPayloadForEmployee, useAttendanceStore } from '@/stores/useAttendanceStore';
import { useLeaveStore } from '@/stores/useLeaveStore';
import { leaveTypesConfig } from '@/data/leave';
import { cn } from '@/lib/utils';
import { QRCodeSVG } from 'qrcode.react';
import {
  useTimesheetStore,
  getMondayOf, addDays, fmtDate, fmtRange, dayOfWeekStr,
  DAY_ORDER, DAY_LABELS, getStatusBadge, getStatusLabel, projectOptionsForUser,
  type DayOfWeek,
} from '@/stores/useTimesheetStore';
import type { NewTimesheetEntryDraft } from '@/stores/useTimesheetStore';
import type { TimesheetV2, TimesheetStatus } from '@/types';

function Field({ label, children, className }: { label: string; children: React.ReactNode; className?: string }) {
  return <label className={cn('block min-w-0 space-y-1 text-sm', className)}><span className="font-medium text-gray-700">{label}</span>{children}</label>;
}

function Panel({ children, className }: { children: React.ReactNode; className?: string }) {
  return <section className={cn('min-w-0 overflow-hidden rounded-xl border border-gray-100 bg-white p-4 shadow-sm', className)}>{children}</section>;
}

interface RowModel {
  id: string;
  dayOfWeek: DayOfWeek;
  date: string;
  projectId: string;
  projectName: string;
  activity: string;
  hours: number;
  notes: string;
}

const rowUid = () => Math.random().toString(36).slice(2, 9);

function makeEmptyWeekRows(weekStart: Date, projectOpts: { id: string; name: string }[]): RowModel[] {
  const rows: RowModel[] = [];
  for (let i = 0; i < 5; i++) {
    const d = addDays(weekStart, i);
    const proj = projectOpts[0];
    rows.push({
      id: rowUid(),
      dayOfWeek: dayOfWeekStr(d),
      date: fmtDate(d),
      projectId: proj.id,
      projectName: proj.name,
      activity: '',
      hours: 0,
      notes: '',
    });
  }
  return rows;
}

function loadRowsFromTimesheet(ts?: TimesheetV2, weekStart?: Date, projOpts?: { id: string; name: string }[]): RowModel[] {
  if (ts && ts.entries?.length) {
    return ts.entries.map(e => ({
      id: e.id,
      dayOfWeek: e.dayOfWeek as DayOfWeek,
      date: e.date,
      projectId: e.projectId || 'general-admin',
      projectName: e.projectName || 'General / Administrative',
      activity: e.activity,
      hours: e.hours,
      notes: e.notes || '',
    }));
  }
  if (weekStart && projOpts) return makeEmptyWeekRows(weekStart, projOpts);
  return [];
}

export function MyTimesheetPage() {
  const user = useAuthStore(s => s.user);
  const submitWorkflow = useWorkflowStore(s => s.submitWorkflow);
  const storeVer = useTimesheetStore(s => s.version);
  const store = useTimesheetStore.getState();
  const config = useTimesheetStore(s => s.config);
  const today = new Date();
  const [weekStart, setWeekStart] = useState<Date>(() => getMondayOf(today));
  const weekEnd = addDays(weekStart, 6);
  const currentWeekMonday = useMemo(() => getMondayOf(today), []);
  const canGoNext = weekStart.getTime() < currentWeekMonday.getTime();
  const projectOpts = useMemo(() => projectOptionsForUser(user.id), [user.id]);
  const existing = useMemo(() => store.getByEmployeeWeek(user.id, fmtDate(weekStart)), [storeVer, user.id, weekStart]);
  const editable = !existing || existing.status === 'DRAFT' || existing.status === 'REJECTED';
  const [rows, setRows] = useState<RowModel[]>(() => loadRowsFromTimesheet(existing, weekStart, projectOpts));
  const [lastSavedAt, setLastSavedAt] = useState<string | undefined>(existing?.lastDraftSavedAt);
  const [viewHistoryId, setViewHistoryId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState(false);
  const dirtyRef = useRef(false);
  const rowsRef = useRef(rows);
  rowsRef.current = rows;

  useEffect(() => {
    setRows(loadRowsFromTimesheet(store.getByEmployeeWeek(user.id, fmtDate(weekStart)), weekStart, projectOpts));
    setLastSavedAt(store.getByEmployeeWeek(user.id, fmtDate(weekStart))?.lastDraftSavedAt);
    dirtyRef.current = false;
  }, [weekStart, user.id]);

  useEffect(() => {
    const handle = setInterval(() => {
      if (!editable) return;
      if (!dirtyRef.current) return;
      const r = rowsRef.current;
      const entries: NewTimesheetEntryDraft[] = r.map(row => ({
        dayOfWeek: row.dayOfWeek,
        date: row.date,
        projectId: row.projectId,
        projectName: row.projectName,
        activity: row.activity,
        hours: Number(row.hours) || 0,
        notes: row.notes,
      }));
      const created = store.upsertDraft({ employeeId: user.id, weekStart: fmtDate(weekStart), entries });
      store.markDraftSavedAt(created.id);
      dirtyRef.current = false;
      setLastSavedAt(new Date().toISOString());
    }, 30000);
    return () => clearInterval(handle);
  }, [editable, weekStart, user.id]);

  useEffect(() => {
    const save = () => {
      if (!editable) return;
      if (!dirtyRef.current) return;
      const r = rowsRef.current;
      const entries: NewTimesheetEntryDraft[] = r.map(row => ({
        dayOfWeek: row.dayOfWeek,
        date: row.date,
        projectId: row.projectId,
        projectName: row.projectName,
        activity: row.activity,
        hours: Number(row.hours) || 0,
        notes: row.notes,
      }));
      const created = store.upsertDraft({ employeeId: user.id, weekStart: fmtDate(weekStart), entries });
      store.markDraftSavedAt(created.id);
      dirtyRef.current = false;
      setLastSavedAt(new Date().toISOString());
    };
    window.addEventListener('beforeunload', save);
    return () => window.removeEventListener('beforeunload', save);
  }, [editable, weekStart, user.id]);

  const updateRow = useCallback((id: string, patch: Partial<RowModel>) => {
    setRows(rs => rs.map(r => r.id === id ? { ...r, ...patch } : r));
    dirtyRef.current = true;
  }, []);

  const addRowForDay = useCallback((day: DayOfWeek) => {
    const d = new Date(weekStart);
    const map: Record<DayOfWeek, number> = { MON: 0, TUE: 1, WED: 2, THU: 3, FRI: 4, SAT: 5, SUN: 6 };
    d.setDate(d.getDate() + map[day]);
    const proj = projectOpts[0];
    setRows(rs => [...rs, {
      id: rowUid(),
      dayOfWeek: day,
      date: fmtDate(d),
      projectId: proj.id,
      projectName: proj.name,
      activity: '',
      hours: 0,
      notes: '',
    }]);
    dirtyRef.current = true;
  }, [weekStart, projectOpts]);

  const removeRow = useCallback((id: string) => {
    setRows(rs => rs.filter(r => r.id !== id));
    dirtyRef.current = true;
  }, []);

  const totalHours = useMemo(() => rows.reduce((s, r) => s + Number(r.hours || 0), 0), [rows]);
  const hoursByDay = useMemo(() => {
    const m: Record<string, number> = {};
    for (const r of rows) m[r.date] = (m[r.date] || 0) + Number(r.hours || 0);
    return m;
  }, [rows]);
  const overtimeFlag = totalHours > config.standardHoursPerWeek;
  const rowsSorted = useMemo(() => {
    const byDay: Record<DayOfWeek, RowModel[]> = { MON: [], TUE: [], WED: [], THU: [], FRI: [], SAT: [], SUN: [] };
    for (const r of rows) byDay[r.dayOfWeek].push(r);
    const out: RowModel[] = [];
    for (const d of DAY_ORDER) {
      if (byDay[d].length) out.push(...byDay[d]);
    }
    return out;
  }, [rows]);

  const groups = useMemo(() => {
    const g: Record<DayOfWeek, RowModel[]> = { MON: [], TUE: [], WED: [], THU: [], FRI: [], SAT: [], SUN: [] };
    for (const r of rowsSorted) g[r.dayOfWeek].push(r);
    return g;
  }, [rowsSorted]);

  const saveDraft = () => {
    const entries: NewTimesheetEntryDraft[] = rows.map(row => ({
      dayOfWeek: row.dayOfWeek, date: row.date, projectId: row.projectId,
      projectName: row.projectName, activity: row.activity,
      hours: Number(row.hours) || 0, notes: row.notes,
    }));
    const created = store.upsertDraft({ employeeId: user.id, weekStart: fmtDate(weekStart), entries });
    store.markDraftSavedAt(created.id);
    dirtyRef.current = false;
    setLastSavedAt(new Date().toISOString());
    toast.success('Draft saved');
  };

  const validate = (): { ok: boolean; message?: string } => {
    const anyHours = rows.some(r => Number(r.hours) > 0);
    if (!anyHours) return { ok: false, message: 'At least one entry must have hours > 0' };
    const missing = rows.filter(r => Number(r.hours) > 0 && !r.activity.trim());
    if (missing.length) return { ok: false, message: 'All entries with hours require an Activity description' };
    const perDayExceed = Object.entries(hoursByDay).find(([, h]) => h > 24);
    if (perDayExceed) return { ok: false, message: `Hours on ${perDayExceed[0]} exceed 24` };
    return { ok: true };
  };

  const submitForApproval = () => {
    const v = validate();
    if (!v.ok) { toast.error(v.message!); return; }
    const entries: NewTimesheetEntryDraft[] = rows.map(row => ({
      dayOfWeek: row.dayOfWeek, date: row.date, projectId: row.projectId,
      projectName: row.projectName, activity: row.activity,
      hours: Number(row.hours) || 0, notes: row.notes,
    }));
    const ups = store.upsertDraft({ employeeId: user.id, weekStart: fmtDate(weekStart), entries });
    const res = store.submitTimesheet(ups.id);
    if (!res.ok) { toast.error(res.message); return; }
    submitWorkflow({ type: 'timesheet', submitter: user, title: `Timesheet ${fmtRange(weekStart, weekEnd)}`, summary: `${totalHours.toFixed(1)} hours submitted`, payload: rows });
    toast.success(res.message);
  };

  const recall = () => {
    if (!existing) return;
    const res = store.recallTimesheet(existing.id);
    if (!res.ok) { toast.error(res.message); return; }
    toast.success(res.message);
  };

  const history = useMemo(() => store.getByEmployee(user.id).slice(0, 30), [storeVer, user.id]);

  const status = existing?.status || (rows.length && totalHours > 0 ? 'DRAFT' as TimesheetStatus : undefined);

  return (
    <ModulePage title="My Timesheet" breadcrumbs={[{ label: 'My Work' }, { label: 'Timesheet' }]}>
      <Panel className="mb-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Button size="sm" variant="outline" onClick={() => setWeekStart(d => addDays(d, -7))}><ChevronLeft className="h-4 w-4" /> Prev</Button>
            <div className="rounded-md border bg-[#82154F]/5 px-3 py-1.5 text-sm font-semibold text-[#82154F]">
              Week of {fmtRange(weekStart, addDays(weekStart, 4))}
            </div>
            <Button size="sm" variant="outline" disabled={!canGoNext} onClick={() => setWeekStart(d => addDays(d, 7))}>Next <ChevronRight className="h-4 w-4" /></Button>
          </div>
          <div className="flex items-center gap-2 text-xs text-gray-500">
            {lastSavedAt && <span className="inline-flex items-center gap-1"><Save className="h-3.5 w-3.5" /> Draft saved {new Date(lastSavedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>}
          </div>
        </div>
      </Panel>

      {status && (
        <div className={cn('mb-4 rounded-lg border px-4 py-3',
          status === 'SUBMITTED' ? 'border-blue-200 bg-blue-50 text-blue-800' :
          status === 'APPROVED' ? 'border-green-200 bg-green-50 text-green-800' :
          status === 'REJECTED' ? 'border-red-200 bg-red-50 text-red-800' :
          'border-amber-200 bg-amber-50 text-amber-800')}>
          <div className="flex flex-wrap items-start gap-3">
            <div className="mt-0.5">
              {status === 'DRAFT' ? <Save className="h-5 w-5" /> :
               status === 'SUBMITTED' ? <Clock3 className="h-5 w-5" /> :
               status === 'APPROVED' ? <CheckCircle className="h-5 w-5" /> :
               <XCircle className="h-5 w-5" />}
            </div>
            <div className="flex-1 text-sm">
              {status === 'DRAFT' && <p className="font-semibold">Draft saved — not yet submitted.</p>}
              {status === 'SUBMITTED' && <p className="font-semibold">Submitted — awaiting {existing?.supervisorName || 'Supervisor'} approval.</p>}
              {status === 'APPROVED' && <p className="font-semibold">Approved by {existing?.approvedByName || 'Supervisor'} on {existing?.approvedAt ? new Date(existing.approvedAt).toLocaleDateString() : '—'}.</p>}
              {status === 'REJECTED' && <p className="font-semibold">Rejected by {existing?.approvedByName || 'Supervisor'}: &ldquo;{existing?.rejectionReason}&rdquo; — Edit and resubmit.</p>}
            </div>
            <Badge className={cn('text-[11px]', getStatusBadge(status))}>{getStatusLabel(status)}</Badge>
          </div>
        </div>
      )}

      <Panel className="mb-4">
        <div className="mb-4 flex items-center gap-2"><Clock className="h-5 w-5 text-[#82154F]" /><h2 className="font-semibold">Weekly Timesheet</h2></div>
        <div className="w-full overflow-x-auto rounded-lg border">
          <table className="w-full min-w-[980px] text-sm">
            <thead className="bg-[#F8FAFC]">
              <tr>
                {['Day', 'Date', 'Project', 'Activity', 'Hours', 'Notes', ''].map(h => (
                  <th key={h} className="px-3 py-2 text-left text-xs font-semibold text-gray-500">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {DAY_ORDER.slice(0, 5).map(day => {
                const rowsForDay = groups[day];
                const d = new Date(weekStart);
                const map: Record<DayOfWeek, number> = { MON: 0, TUE: 1, WED: 2, THU: 3, FRI: 4, SAT: 5, SUN: 6 };
                d.setDate(d.getDate() + map[day]);
                const dayTotal = hoursByDay[fmtDate(d)] || 0;
                const dayHas = rowsForDay.length > 0;
                if (!dayHas) {
                  return (
                    <tr key={day + '-empty'} className="border-t">
                      <td className="px-3 py-2 font-medium text-gray-700">{DAY_LABELS[day]}</td>
                      <td className="px-3 py-2 text-gray-500">{d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</td>
                      <td className="px-3 py-2 text-gray-400">—</td>
                      <td className="px-3 py-2 text-gray-400">—</td>
                      <td className="px-3 py-2 text-gray-400">0.0</td>
                      <td className="px-3 py-2" colSpan={2}>
                        {editable && (
                          <Button size="sm" variant="ghost" className="h-7 px-2 text-xs text-[#82154F]" onClick={() => addRowForDay(day)}>
                            <Plus className="h-3.5 w-3.5" /> Add row
                          </Button>
                        )}
                      </td>
                    </tr>
                  );
                }
                return rowsForDay.map((r, i) => {
                  const isFirst = i === 0;
                  const isLast = i === rowsForDay.length - 1;
                  const dayHours = Number(r.hours) || 0;
                  return (
                    <tr key={r.id} className={cn('border-t', dayTotal > 12 && 'bg-amber-50/60')}>
                      {isFirst && <td className="px-3 py-2 font-medium text-gray-700 align-top" rowSpan={rowsForDay.length}>{DAY_LABELS[day]}</td>}
                      {isFirst && <td className="px-3 py-2 text-gray-600 align-top" rowSpan={rowsForDay.length}>{d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</td>}
                      <td className="px-3 py-2">
                        <select disabled={!editable} value={r.projectId}
                          onChange={e => {
                            const p = projectOpts.find(x => x.id === e.target.value) || projectOpts[0];
                            updateRow(r.id, { projectId: p.id, projectName: p.name });
                          }}
                          className="h-9 w-full rounded-md border bg-white px-2 disabled:bg-gray-50">
                          {projectOpts.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                        </select>
                      </td>
                      <td className="px-3 py-2"><Input disabled={!editable} value={r.activity} onChange={e => updateRow(r.id, { activity: e.target.value })} placeholder="Describe activity" /></td>
                      <td className="px-3 py-2 w-28">
                        <Input disabled={!editable} type="number" min={0} max={24} step={0.5} value={r.hours}
                          className={cn('w-full', dayHours > 12 && editable && 'ring-2 ring-amber-300 border-amber-400')}
                          onChange={e => updateRow(r.id, { hours: Math.max(0, Math.min(24, Number(e.target.value) || 0)) })} />
                      </td>
                      <td className="px-3 py-2"><Input disabled={!editable} value={r.notes} onChange={e => updateRow(r.id, { notes: e.target.value })} placeholder="Optional notes" /></td>
                      <td className="px-3 py-2 w-16 text-right">
                        {editable && (
                          isLast ?
                            <div className="flex justify-end gap-1">
                              <Button size="sm" variant="ghost" className="h-7 w-7 p-0 text-[#82154F]" onClick={() => addRowForDay(day)} title="Add row for this day"><Plus className="h-3.5 w-3.5" /></Button>
                              {rowsForDay.length > 1 && (
                                <Button size="sm" variant="ghost" className="h-7 w-7 p-0 text-red-600" onClick={() => removeRow(r.id)} title="Remove row"><X className="h-3.5 w-3.5" /></Button>
                              )}
                            </div> :
                            rowsForDay.length > 1 ? (
                              <div className="flex justify-end">
                                <Button size="sm" variant="ghost" className="h-7 w-7 p-0 text-red-600" onClick={() => removeRow(r.id)} title="Remove row"><X className="h-3.5 w-3.5" /></Button>
                              </div>
                            ) : null
                        )}
                      </td>
                    </tr>
                  );
                });
              })}
              <tr className="border-t-2 border-[#82154F]/20 bg-[#F8FAFC] font-semibold">
                <td className="px-3 py-3" colSpan={4}>TOTAL</td>
                <td className="px-3 py-3 text-[#82154F] text-lg">{totalHours.toFixed(1)}h</td>
                <td className="px-3 py-3 text-xs text-gray-500" colSpan={2}>
                  {overtimeFlag && <span className="inline-flex items-center gap-1 text-amber-700"><AlertTriangle className="h-3.5 w-3.5" />Exceeds {config.standardHoursPerWeek}h — overtime flagged</span>}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="mt-4 flex flex-wrap gap-2 items-center justify-between">
          <div className="text-xs text-gray-500 max-w-md inline-flex items-start gap-1.5">
            <Info className="h-4 w-4 text-blue-500 shrink-0 mt-0.5" />
            Drafts auto-save every 30s and before unload. Approval chain: Employee → {existing?.supervisorName || 'Supervisor'} → HR Manager.
          </div>
          <div className="flex flex-wrap gap-2">
            {editable && <Button variant="outline" onClick={saveDraft}><Save className="h-4 w-4" /> Save Draft</Button>}
            {existing?.status === 'SUBMITTED' && config.allowRecall && (
              <Button variant="outline" onClick={recall}>Recall Submission</Button>
            )}
            {(existing?.status === 'SUBMITTED' && !config.allowRecall) && (
              <Button disabled>Submitted — Awaiting Approval</Button>
            )}
            {editable && (
              <Button className="bg-[#82154F] text-white hover:bg-[#6f1143]" onClick={submitForApproval}>
                <Send className="h-4 w-4" /> Submit for Approval
              </Button>
            )}
            {existing?.status === 'APPROVED' && <Badge variant="outline" className="text-green-700 border-green-300 bg-green-50"><CheckCircle className="h-3.5 w-3.5 mr-1" /> Approved</Badge>}
          </div>
        </div>
      </Panel>

      <Panel>
        <div className="mb-3 flex items-center justify-between">
          <h3 className="font-semibold flex items-center gap-2"><BarChart3 className="h-4 w-4 text-[#82154F]" /> Past Timesheets</h3>
        </div>
        <div className="overflow-x-auto rounded-lg border">
          <table className="w-full min-w-[640px] text-sm">
            <thead className="bg-[#F8FAFC]">
              <tr>{['Week', 'Total Hours', 'Regular', 'Overtime', 'Status', 'Actions'].map(h => <th key={h} className="px-3 py-2 text-left text-xs font-semibold text-gray-500">{h}</th>)}</tr>
            </thead>
            <tbody>
              {history.length === 0 && <tr><td colSpan={6} className="px-3 py-8 text-center text-gray-500">No past timesheets.</td></tr>}
              {history.map(ts => {
                const start = new Date(ts.weekStart);
                const end = addDays(start, 6);
                const canEdit = ts.status === 'REJECTED' || ts.status === 'DRAFT';
                return (
                  <tr key={ts.id} className="border-t">
                    <td className="px-3 py-2">{fmtRange(start, end)}</td>
                    <td className="px-3 py-2 font-semibold">{ts.totalHours.toFixed(1)}h</td>
                    <td className="px-3 py-2 text-gray-600">{ts.regularHours.toFixed(1)}h</td>
                    <td className="px-3 py-2 text-gray-600">{ts.overtimeHours.toFixed(1)}h</td>
                    <td className="px-3 py-2"><Badge className={cn('text-[11px]', getStatusBadge(ts.status))}>{getStatusLabel(ts.status)}</Badge></td>
                    <td className="px-3 py-2">
                      <div className="flex gap-1">
                        <Button size="sm" variant="ghost" className="h-7 px-2 text-xs" onClick={() => { setViewHistoryId(ts.id); setViewMode(true); }}>
                          <Eye className="h-3.5 w-3.5" /> View
                        </Button>
                        {canEdit && ts.weekStart === fmtDate(weekStart) && (
                          <Button size="sm" variant="ghost" className="h-7 px-2 text-xs text-[#82154F]" onClick={() => { setWeekStart(new Date(ts.weekStart)); }}>
                            <Pencil className="h-3.5 w-3.5" /> Edit
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Panel>

      {viewMode && viewHistoryId && (
        <TimesheetReadonlyDrawer timesheetId={viewHistoryId} onClose={() => { setViewHistoryId(null); setViewMode(false); }} />
      )}
    </ModulePage>
  );
}

export function TimesheetReadonlyDrawer({ timesheetId, onClose, canApprove = false, approverId, hrOverride = false, pendingDays = 0 }: {
  timesheetId: string;
  onClose: () => void;
  canApprove?: boolean;
  approverId?: string;
  hrOverride?: boolean;
  pendingDays?: number;
}) {
  const store = useTimesheetStore.getState();
  const ver = useTimesheetStore(s => s.version);
  const [rejectOpen, setRejectOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const ts = useMemo(() => store.getById(timesheetId), [ver, timesheetId]);
  if (!ts) return null;
  const start = new Date(ts.weekStart);
  const groups: Record<DayOfWeek, typeof ts.entries> = { MON: [], TUE: [], WED: [], THU: [], FRI: [], SAT: [], SUN: [] };
  for (const e of ts.entries) groups[e.dayOfWeek as DayOfWeek].push(e);
  const totalDayHours: Record<string, number> = {};
  for (const e of ts.entries) totalDayHours[e.date] = (totalDayHours[e.date] || 0) + Number(e.hours || 0);
  const approver = approverId;

  const approve = () => {
    if (!approver) { toast.error('Approver not identified'); return; }
    const res = store.approveTimesheet(ts.id, approver);
    if (!res.ok) { toast.error(res.message); return; }
    toast.success(res.message);
    onClose();
  };
  const reject = () => {
    if (!approver) { toast.error('Approver not identified'); return; }
    if (!rejectReason.trim()) { toast.error('Rejection reason required'); return; }
    const res = store.rejectTimesheet(ts.id, approver, rejectReason.trim());
    if (!res.ok) { toast.error(res.message); return; }
    toast.success(res.message);
    onClose();
  };

  return (
    <>
      <div className="fixed inset-0 z-40 bg-black/25" onClick={onClose} />
      <div className="fixed top-0 right-0 z-50 h-screen w-full max-w-2xl overflow-y-auto bg-white shadow-2xl border-l">
        <div className="sticky top-0 z-10 border-b bg-white px-6 py-4 flex items-start justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold flex items-center gap-2"><FileText className="h-5 w-5 text-[#82154F]" /> Timesheet Review</h2>
            <p className="text-sm text-gray-500 mt-0.5">{ts.employeeName} · Week {fmtRange(start, addDays(start, 6))}</p>
            {ts.supervisorName && <p className="text-xs text-gray-500 mt-0.5">Supervisor: {ts.supervisorName}</p>}
          </div>
          <div className="flex items-center gap-2">
            <Badge className={cn('text-[11px]', getStatusBadge(ts.status))}>{getStatusLabel(ts.status)}</Badge>
            <Button size="sm" variant="ghost" onClick={onClose} className="h-8 w-8 p-0"><X className="h-4 w-4" /></Button>
          </div>
        </div>

        <div className="p-6 space-y-6">
          {hrOverride && pendingDays >= 3 && (
            <div className="rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800 inline-flex items-center gap-1.5">
              <AlertTriangle className="h-3.5 w-3.5" /> Pending supervisor action for {pendingDays}+ days
            </div>
          )}

          <div className="grid grid-cols-4 gap-3">
            <StatCard label="Regular" value={`${ts.regularHours.toFixed(1)}h`} accent="text-gray-700" />
            <StatCard label="Overtime" value={`${ts.overtimeHours.toFixed(1)}h`} accent="text-amber-700" />
            <StatCard label="Leave" value={`${ts.leaveHours.toFixed(1)}h`} accent="text-blue-700" />
            <StatCard label="Total" value={`${ts.totalHours.toFixed(1)}h`} accent="text-[#82154F]" bold />
          </div>

          <div>
            <h3 className="text-sm font-semibold mb-2">Day-by-Day Breakdown</h3>
            <div className="overflow-x-auto rounded-lg border">
              <table className="w-full min-w-[600px] text-sm">
                <thead className="bg-[#F8FAFC]">
                  <tr>{['Day', 'Date', 'Project', 'Activity', 'Hours', 'OT'].map(h => <th key={h} className="px-3 py-2 text-left text-xs font-semibold text-gray-500">{h}</th>)}</tr>
                </thead>
                <tbody>
                  {DAY_ORDER.map(d => {
                    const list = groups[d];
                    if (!list.length) return null;
                    const date1 = list[0].date;
                    const dayTotal = totalDayHours[date1] || 0;
                    return list.map((e, i) => (
                      <tr key={e.id} className={cn('border-t', dayTotal > 12 && 'bg-amber-50/60')}>
                        {i === 0 && <td className="px-3 py-2 font-medium text-gray-700 align-top" rowSpan={list.length}>{DAY_LABELS[d]}</td>}
                        {i === 0 && <td className="px-3 py-2 align-top text-gray-600" rowSpan={list.length}>{new Date(date1).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</td>}
                        <td className="px-3 py-2">{e.projectName || '—'}</td>
                        <td className="px-3 py-2">{e.activity || '—'} {e.notes && <span className="text-xs text-gray-500 block">{e.notes}</span>}</td>
                        <td className="px-3 py-2">{e.hours.toFixed(1)}h</td>
                        <td className="px-3 py-2">{e.isOvertime ? <Badge className="text-[10px] bg-amber-100 text-amber-800">OT</Badge> : '—'}</td>
                      </tr>
                    ));
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {canApprove && ts.status === 'SUBMITTED' && (
            <div className="border rounded-lg p-4 space-y-3 bg-gray-50">
              <h3 className="text-sm font-semibold">{hrOverride ? 'HR Approval / Override' : 'Approval Action'}</h3>
              {rejectOpen ? (
                <>
                  <Field label="Comment (required for reject)">
                    <Textarea value={rejectReason} onChange={e => setRejectReason(e.target.value)} placeholder="Explain why this timesheet is being rejected..." rows={3} />
                  </Field>
                  <div className="flex gap-2">
                    <Button variant="outline" onClick={() => setRejectOpen(false)}>Cancel</Button>
                    <Button variant="destructive" onClick={reject}>Confirm Reject</Button>
                  </div>
                </>
              ) : (
                <div className="flex gap-2">
                  <Button className="bg-green-600 hover:bg-green-700 text-white" onClick={approve}><CheckCircle className="h-4 w-4" /> {hrOverride ? 'Override Approve' : 'Approve'}</Button>
                  <Button variant="destructive" onClick={() => setRejectOpen(true)}><XCircle className="h-4 w-4" /> Reject</Button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </>
  );
}

function StatCard({ label, value, accent, bold }: { label: string; value: string; accent: string; bold?: boolean }) {
  return (
    <div className="rounded-lg border bg-white p-3">
      <div className="text-xs text-gray-500">{label}</div>
      <div className={cn('mt-1 text-lg', accent, bold && 'font-bold')}>{value}</div>
    </div>
  );
}

export function MyLeavePage() {
  const user = useAuthStore((state) => state.user);
  const submitWorkflow = useWorkflowStore((state) => state.submitWorkflow);
  const leaveStoreVersion = useLeaveStore(s => s.version);
  const currentUserId = useLeaveStore(s => s.currentUserId);
  const store = useLeaveStore.getState();

  const [form, setForm] = useState({ type: 'Annual Leave', start: '', end: '', reason: '' });
  const myBalances = useMemo(() => store.getEmployeeLeaveBalances(currentUserId), [leaveStoreVersion, currentUserId]);
  const myLeaves = useMemo(() => store.getEmployeeLeaveRequests(currentUserId).slice(0, 6), [leaveStoreVersion, currentUserId]);

  const workingDays = form.start && form.end ? useLeaveStore.getState().workingDays(form.start, form.end) : 0;

  const submitLeave = () => {
    if (!form.start || !form.end || !form.reason) { toast.error('Please fill in dates and reason'); return; }
    const leaveTypeId = store.leaveTypes.find((lt) => lt.name === form.type)?.id;
    if (!leaveTypeId) { toast.error('Please select a valid leave type'); return; }
    const result = store.applyLeave({
      applyFor: 'SELF',
      leaveTypeId,
      from: form.start,
      to: form.end,
      partialDay: false,
      partialTime: 'AM',
      reason: form.reason,
      handoverNotes: '',
    });
    if (result.success) {
      toast.success(result.message);
      setForm({ type: 'Annual Leave', start: '', end: '', reason: '' });
    } else {
      toast.error(result.message);
    }
  };

  const statusBadge = (s: string) => cn('px-2 py-0.5 rounded-full text-[11px] font-semibold',
    s === 'Approved' ? 'bg-green-100 text-green-700' :
    s === 'Pending Approval' ? 'bg-amber-100 text-amber-700' :
    s === 'Scheduled' ? 'bg-blue-100 text-blue-700' :
    s === 'Taken' ? 'bg-gray-200 text-gray-700' :
    s === 'Rejected' ? 'bg-red-100 text-red-700' :
    'bg-gray-100 text-gray-500');

  return (
    <ModulePage title="My Leave" breadcrumbs={[{ label: 'My Work' }, { label: 'Leave' }]}>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Panel className="lg:col-span-2">
          <div className="mb-4 flex items-center gap-2"><Calendar className="h-5 w-5 text-[#82154F]" /><h2 className="font-semibold">Leave Request</h2></div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Field label="Leave Type">
              <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className="h-10 w-full rounded-md border px-3">
                {Object.keys(leaveTypesConfig).map((type) => <option key={type}>{type}</option>)}
              </select>
            </Field>
            <Field label="Duration (working days)">
              <div className="h-10 flex items-center gap-2 rounded-md border px-3 bg-[#82154F]/5">
                <span className="font-bold text-[#82154F] text-lg">{workingDays || '—'}</span>
                <span className="text-xs text-gray-500">days {workingDays ? '(excl. weekends + holidays)' : ''}</span>
              </div>
            </Field>
            <Field label="Start Date"><Input type="date" value={form.start} onChange={(e) => setForm({ ...form, start: e.target.value })} /></Field>
            <Field label="End Date"><Input type="date" value={form.end} onChange={(e) => setForm({ ...form, end: e.target.value })} /></Field>
            <Field label="Supporting Document (if medical)" className="md:col-span-2"><Input type="file" /></Field>
          </div>
          <div className="mt-4"><Field label="Reason / Comments"><Textarea value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} placeholder="Provide details for leave request..." /></Field></div>
          <div className="flex flex-wrap items-center justify-between mt-4 gap-3">
            <div className="flex items-start gap-2 text-xs text-gray-500 max-w-md">
              <Info className="h-4 w-4 mt-0.5 text-blue-500 shrink-0" />
              <p>Requests follow the approval chain: Supervisor → HR Manager. Approved leave is auto-deducted from your balance.</p>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => { submitWorkflow({ type: 'leave', submitter: user, title: `${form.type} Leave`, summary: `${form.start} to ${form.end}`, payload: form }); toast.info('Submitted to workflow tracker'); }}>
                Add to Workflow
              </Button>
              <Button className="bg-[#82154F] text-white" onClick={submitLeave}><Send className="h-4 w-4" /> Submit Leave Request</Button>
            </div>
          </div>
        </Panel>

        <div className="space-y-4">
          <Panel>
            <h3 className="font-semibold text-sm mb-3 flex items-center gap-2"><Calendar className="h-4 w-4" />Leave Balances — {new Date().getFullYear()}</h3>
            <div className="space-y-3">
              {myBalances.slice(0, 5).map(b => {
                const lt = store.getLeaveTypeById(b.leaveTypeId);
                const conf = (leaveTypesConfig as Record<string, { color: string }>)[lt?.name || ''] || { color: '#6366f1' };
                const pct = b.entitlement > 0 ? ((b.used + b.pending) / b.entitlement) * 100 : 0;
                return (
                  <div key={b.id}>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="font-medium text-gray-700">{lt?.name || 'Leave'}</span>
                      <span className="text-gray-500">{b.used}/{b.entitlement} used · <b className="text-gray-700">{b.remaining}</b> left</span>
                    </div>
                    <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                      <div className="h-full rounded-full" style={{ width: `${Math.min(100, pct)}%`, backgroundColor: conf.color }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </Panel>

          <Panel>
            <h3 className="font-semibold text-sm mb-3">Recent Requests</h3>
            <div className="space-y-2">
              {myLeaves.map(lr => (
                <div key={lr.id} className="rounded-lg border border-gray-100 p-2.5">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-semibold text-gray-800">{lr.leaveType}</span>
                    <span className={statusBadge(lr.status)}>{lr.status}</span>
                  </div>
                  <div className="text-xs text-gray-500">{lr.fromDate} → {lr.toDate} · {lr.days}d</div>
                </div>
              ))}
              {myLeaves.length === 0 && <p className="text-xs text-gray-400 italic">No recent leave requests</p>}
            </div>
          </Panel>
        </div>
      </div>
    </ModulePage>
  );
}

export function MyActivityReportsPage() {
  const user = useAuthStore((state) => state.user);
  const submitWorkflow = useWorkflowStore((state) => state.submitWorkflow);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  return (
    <ModulePage title="Activity Reports" breadcrumbs={[{ label: 'My Work' }, { label: 'Activity Reports' }]}>
      <Panel>
        <div className="mb-4 flex items-center gap-2"><FileText className="h-5 w-5 text-[#82154F]" /><h2 className="font-semibold">Submit Activity Report</h2></div>
        <div className="grid gap-4">
          <Field label="Activity Title"><Input value={title} onChange={(e) => setTitle(e.target.value)} /></Field>
          <Field label="Report Body"><Textarea value={body} onChange={(e) => setBody(e.target.value)} /></Field>
          <Field label="Activity Photos"><Input type="file" multiple /></Field>
        </div>
        <Button className="mt-4 bg-[#82154F] text-white" onClick={() => { submitWorkflow({ type: 'activity_report', submitter: user, title: title || 'Activity Report', summary: 'Activity report submitted', payload: { title, body } }); toast.success('Activity report submitted'); }}>Submit Report</Button>
      </Panel>
    </ModulePage>
  );
}

export function MyAttendancePage() {
  const user = useAuthStore((state) => state.user);
  const records = useAttendanceStore((state) => state.recordsForEmployee(user.id));
  return (
    <ModulePage title="My Attendance" breadcrumbs={[{ label: 'My Work' }, { label: 'Attendance' }]}>
      <div className="grid gap-4 lg:grid-cols-[320px_minmax(0,1fr)]">
        <Panel>
          <h2 className="mb-4 font-semibold">Personal QR Code</h2>
          <div className="flex justify-center rounded-xl bg-white p-4 ring-1 ring-gray-100">
            <QRCodeSVG value={qrPayloadForEmployee(user.employeeId)} size={180} level="H" />
          </div>
          <p className="mt-3 text-center text-sm text-gray-500">{user.employeeId}</p>
        </Panel>
        <Panel>
          <h2 className="mb-4 font-semibold">Attendance History</h2>
          <div className="w-full overflow-x-auto rounded-lg border">
            <table className="w-full min-w-[620px] text-sm">
              <thead className="bg-[#F8FAFC]"><tr>{['Date', 'Time In', 'Time Out', 'Status'].map((head) => <th key={head} className="px-3 py-2 text-left text-xs font-semibold text-gray-500">{head}</th>)}</tr></thead>
              <tbody>
                {records.map((record) => <tr key={record.id} className="border-t"><td className="px-3 py-2">{record.date}</td><td className="px-3 py-2">{record.signInTime ? new Date(record.signInTime).toLocaleTimeString() : '-'}</td><td className="px-3 py-2">{record.signOutTime ? new Date(record.signOutTime).toLocaleTimeString() : '-'}</td><td className="px-3 py-2">{record.status}</td></tr>)}
                {!records.length && <tr><td colSpan={4} className="px-3 py-8 text-center text-gray-500">No attendance records yet.</td></tr>}
              </tbody>
            </table>
          </div>
        </Panel>
      </div>
    </ModulePage>
  );
}
