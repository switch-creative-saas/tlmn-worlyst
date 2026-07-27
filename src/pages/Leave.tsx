import { useEffect, useMemo, useState, useRef } from 'react';
import { HrPageShell } from '@/components/layout/HrPageShell';
import {
  Search, ChevronLeft, RotateCcw, X, Calendar, Check, XCircle,
  FileText, Users, Plus, Download, Filter, Settings, CalendarDays, Clock,
  AlertTriangle, CheckCircle2, ChevronRight, ChevronDown, Upload, Bell, Calendar as CalendarIcon,
  Trash2, Edit3, BarChart3, PieChart, Info,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useLeaveStore, DEFAULT_FILTERS } from '@/stores/useLeaveStore';
import type { LeaveRequest } from '@/types';
import { leaveTypesConfig } from '@/data/leave';

const STATUS_COLORS: Record<string, string> = {
  'Approved': 'bg-green-100 text-green-700',
  'Taken': 'bg-gray-200 text-gray-700',
  'Scheduled': 'bg-blue-100 text-blue-700',
  'Pending Approval': 'bg-amber-100 text-amber-700',
  'Rejected': 'bg-red-100 text-red-700',
  'Cancelled': 'bg-gray-100 text-gray-500 line-through',
};

const STATUS_OPTIONS = ['All', 'Pending Approval', 'Approved', 'Scheduled', 'Taken', 'Rejected', 'Cancelled'] as const;

function useToasts() {
  const [toasts, setToasts] = useState<{ id: string; type: 'success' | 'error' | 'info'; message: string }[]>([]);
  const show = (type: 'success' | 'error' | 'info', message: string) => {
    const id = Math.random().toString(36).slice(2);
    setToasts(t => [...t, { id, type, message }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 4000);
  };
  return { toasts, show, remove: (id: string) => setToasts(t => t.filter(x => x.id !== id)) };
}

function Toast({ toasts, onRemove }: { toasts: { id: string; type: string; message: string }[]; onRemove: (id: string) => void }) {
  return (
    <div className="fixed top-4 right-4 z-[200] space-y-2 w-80">
      {toasts.map(t => (
        <div key={t.id} onClick={() => onRemove(t.id)}
          className={cn('p-4 rounded-xl shadow-lg border-l-4 cursor-pointer',
            t.type === 'success' ? 'bg-white border-green-500' :
              t.type === 'error' ? 'bg-white border-red-500' : 'bg-white border-blue-500')}>
          <div className="flex items-center gap-2">
            {t.type === 'success' ? <CheckCircle2 className="w-5 h-5 text-green-600" /> :
              t.type === 'error' ? <XCircle className="w-5 h-5 text-red-600" /> : <Bell className="w-5 h-5 text-blue-600" />}
            <p className="text-sm text-gray-800 font-medium">{t.message}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

function StatusBadge({ status }: { status: LeaveRequest['status'] }) {
  return <span className={cn('px-2.5 py-0.5 rounded-full text-xs font-semibold', STATUS_COLORS[status] || 'bg-gray-100')}>{status}</span>;
}

function ProgressBar({ used, total, color = '#10b981', label }: { used: number; total: number; color?: string; label?: string }) {
  const pct = total > 0 ? Math.min(100, (used / total) * 100) : 0;
  return (
    <div>
      {label && <div className="flex justify-between items-baseline mb-1">
        <span className="text-xs font-semibold text-gray-700">{label}</span>
        <span className="text-xs text-gray-500">{used}/{total} days</span>
      </div>}
      <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
        <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, backgroundColor: color }} />
      </div>
    </div>
  );
}

/* ============ LEAVE LIST ============ */
function LeaveListTab({ onSelect, toast }: { onSelect: (r: LeaveRequest) => void; toast: (t: 'success' | 'error' | 'info', m: string) => void }) {
  const s = useLeaveStore();
  const [applied, setApplied] = useState(s.filters);
  const [searchInput, setSearchInput] = useState(s.filters.employeeName);
  const debRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    if (debRef.current) clearTimeout(debRef.current);
    debRef.current = setTimeout(() => s.setFilters({ employeeName: searchInput }), 300);
    return () => { if (debRef.current) clearTimeout(debRef.current); };
  }, [searchInput]);

  const filtered = useMemo(() => {
    void s.version;
    const prev = s.filters;
    (s as any).filters = applied;
    const r = s.getFilteredRequests();
    (s as any).filters = prev;
    return r;
  }, [applied, s.leaveRequests, s.version]);

  const toggleStatus = (st: typeof STATUS_OPTIONS[number]) => {
    const cur = applied.statuses;
    let next: typeof applied.statuses;
    if (st === 'All') next = cur.includes('All') ? [] : ['All'];
    else {
      const w = cur.filter(x => x !== 'All');
      next = w.includes(st) ? w.filter(x => x !== st) : [...w, st];
    }
    setApplied({ ...applied, statuses: next });
  };

  return (
    <div>
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6 mb-4">
        <h3 className="text-sm font-semibold text-gray-500 mb-4">Search & Filter Leave Records</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div><label className="block text-xs font-semibold text-gray-500 mb-1">From Date</label>
            <input type="date" value={applied.from} onChange={e => setApplied({ ...applied, from: e.target.value })}
              className="w-full h-10 px-3 border border-gray-200 rounded-lg text-sm" /></div>
          <div><label className="block text-xs font-semibold text-gray-500 mb-1">To Date</label>
            <input type="date" value={applied.to} onChange={e => setApplied({ ...applied, to: e.target.value })}
              className="w-full h-10 px-3 border border-gray-200 rounded-lg text-sm" /></div>
          <div><label className="block text-xs font-semibold text-gray-500 mb-1">Employee Name</label>
            <div className="relative"><Search className="w-4 h-4 absolute left-3 top-3 text-gray-400" />
              <input type="text" placeholder="Search first or last name..." value={searchInput}
                onChange={e => setSearchInput(e.target.value)}
                className="w-full h-10 pl-9 pr-3 border border-gray-200 rounded-lg text-sm" /></div></div>
          <div><label className="block text-xs font-semibold text-gray-500 mb-1">Sub Unit</label>
            <select value={applied.subUnit} onChange={e => setApplied({ ...applied, subUnit: e.target.value })}
              className="w-full h-10 px-3 border border-gray-200 rounded-lg text-sm bg-white">
              <option value="">All Departments</option>
              {s.departments.map(d => <option key={d.id} value={d.name}>{d.name}</option>)}
            </select></div>
          <div><label className="block text-xs font-semibold text-gray-500 mb-1">Location</label>
            <select value={applied.location} onChange={e => setApplied({ ...applied, location: e.target.value })}
              className="w-full h-10 px-3 border border-gray-200 rounded-lg text-sm bg-white">
              <option value="">All Locations</option>
              {s.locations.map(l => <option key={l.id} value={l.name}>{l.name}</option>)}
            </select></div>
          <div><label className="block text-xs font-semibold text-gray-500 mb-1">Leave Type</label>
            <select value={applied.leaveType} onChange={e => setApplied({ ...applied, leaveType: e.target.value })}
              className="w-full h-10 px-3 border border-gray-200 rounded-lg text-sm bg-white">
              <option value="">All Leave Types</option>
              {s.leaveTypes.map(lt => <option key={lt.id} value={lt.name}>{lt.name}</option>)}
            </select></div>
        </div>
        <div className="mt-4">
          <label className="block text-xs font-semibold text-gray-500 mb-2 flex items-center gap-1">
            <Filter className="w-3.5 h-3.5" /> Filter by Status
          </label>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            {STATUS_OPTIONS.map(st => (
              <label key={st} className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
                <input type="checkbox" checked={applied.statuses.includes(st)} onChange={() => toggleStatus(st)}
                  className="w-4 h-4 rounded text-[#82154F]" />
                <span className={cn(st === 'All' && 'font-semibold', st === 'Cancelled' && 'line-through text-gray-400')}>{st}</span>
              </label>
            ))}
          </div>
        </div>
        <div className="flex justify-end gap-3 mt-5">
          <button onClick={() => { s.resetFilters(); setApplied(DEFAULT_FILTERS); setSearchInput(''); }}
            className="h-10 px-6 border border-gray-200 hover:bg-gray-50 rounded-full text-sm font-semibold flex items-center gap-2">
            <RotateCcw className="w-4 h-4" /> RESET</button>
          <button onClick={() => toast('info', `Found ${filtered.length} leave records`)}
            className="h-10 px-6 bg-green-600 hover:bg-green-700 text-white rounded-full text-sm font-semibold flex items-center gap-2 shadow-sm">
            <Search className="w-4 h-4" /> SEARCH</button>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between bg-gray-50">
          <p className="text-sm text-gray-600 font-medium"><span className="text-gray-900 font-bold">{filtered.length}</span> leave records found</p>
          <div className="flex items-center gap-3 text-xs text-gray-500">
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-green-500" />{filtered.filter(r => r.status === 'Approved').length} Approved</span>
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-amber-500" />{filtered.filter(r => r.status === 'Pending Approval').length} Pending</span>
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-blue-500" />{filtered.filter(r => r.status === 'Scheduled').length} Scheduled</span>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50/60">
              <tr className="border-b border-gray-200">
                <th className="px-4 py-3 text-left text-xs font-bold text-gray-600">Employee</th>
                <th className="px-4 py-3 text-left text-xs font-bold text-gray-600">Leave Type</th>
                <th className="px-4 py-3 text-left text-xs font-bold text-gray-600">From</th>
                <th className="px-4 py-3 text-left text-xs font-bold text-gray-600">To</th>
                <th className="px-4 py-3 text-left text-xs font-bold text-gray-600">Days</th>
                <th className="px-4 py-3 text-left text-xs font-bold text-gray-600">Status</th>
                <th className="px-4 py-3 text-left text-xs font-bold text-gray-600">Comments</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.length === 0 && (
                <tr><td colSpan={7} className="px-4 py-16 text-center text-gray-400">
                  <CalendarDays className="w-12 h-12 mx-auto mb-2 opacity-40" />
                  <p className="text-sm">No leave records match your filters</p>
                </td></tr>
              )}
              {filtered.map(leave => {
                const emp = s.getEmployeeById(leave.employeeId);
                const conf = (leaveTypesConfig as Record<string, { color: string; icon: string }>)[leave.leaveType];
                return (
                  <tr key={leave.id} onClick={() => onSelect(leave)} className="hover:bg-[#82154F]/5 cursor-pointer">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#82154F] to-[#a71d65] text-white flex items-center justify-center text-xs font-bold">
                          {emp ? `${emp.firstName[0]}${emp.lastName[0]}` : leave.employeeName.slice(0, 2)}
                        </div>
                        <div><p className="text-sm font-semibold text-gray-800">{leave.employeeName}</p>
                          {emp && <p className="text-xs text-gray-500">{emp.jobTitle}</p>}</div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2"><span className="text-base">{conf?.icon || '📅'}</span>
                        <span className="text-sm font-medium text-gray-700">{leave.leaveType}</span></div>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">{leave.fromDate}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{leave.toDate}</td>
                    <td className="px-4 py-3 text-sm font-semibold text-gray-800">{leave.days}</td>
                    <td className="px-4 py-3"><StatusBadge status={leave.status} /></td>
                    <td className="px-4 py-3 text-sm text-gray-600 max-w-xs truncate" title={leave.comments}>{leave.comments || '-'}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

/* ============ DOSSIER DRAWER ============ */
function DossierDrawer({ open, onClose, req, toast }: { open: boolean; onClose: () => void; req: LeaveRequest | null; toast: (t: 'success' | 'error' | 'info', m: string) => void }) {
  const s = useLeaveStore();
  const [comment, setComment] = useState('');
  const emp = req ? s.getEmployeeById(req.employeeId) : undefined;
  const history = req ? s.getEmployeeLeaveRequests(req.employeeId) : [];
  const bals = req ? s.getEmployeeLeaveBalances(req.employeeId) : [];
  const doApprove = () => { if (!req) return; const r = s.approveRequest(req.id, comment || undefined); toast(r.success ? 'success' : 'error', r.message); if (r.success) setComment(''); };
  const doReject = () => { if (!req) return; if (!comment.trim()) return toast('error', 'Rejection comment required'); const r = s.rejectRequest(req.id, comment); toast(r.success ? 'success' : 'error', r.message); if (r.success) setComment(''); };
  return (
    <div className={cn('fixed inset-y-0 right-0 z-50 w-full max-w-2xl bg-white shadow-2xl border-l border-gray-100 transform transition-transform duration-300 flex flex-col overflow-hidden', open ? 'translate-x-0' : 'translate-x-full pointer-events-none')}>
      <div className="border-b border-gray-100 bg-gradient-to-r from-[#82154F] to-[#a71d65] text-white px-6 py-5">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur flex items-center justify-center text-2xl font-bold border-2 border-white/30">
              {emp ? `${emp.firstName[0]}${emp.lastName[0]}` : '??'}
            </div>
            <div><h3 className="text-lg font-bold">{req?.employeeName}</h3>
              <p className="text-sm text-white/80">{emp?.jobTitle || '-'}</p>
              <div className="flex flex-wrap gap-1.5 mt-2">
                {emp?.subUnit && <span className="px-2 py-0.5 bg-white/20 rounded-full text-xs">{emp.subUnit}</span>}
                {emp?.thematicArea && <span className="px-2 py-0.5 bg-white/20 rounded-full text-xs">{emp.thematicArea}</span>}
                {emp?.location && <span className="px-2 py-0.5 bg-white/20 rounded-full text-xs">{emp.location}</span>}
              </div></div>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-white/20"><X className="w-5 h-5" /></button>
        </div>
        <button className="mt-3 text-xs text-white/90 hover:text-white underline underline-offset-2">View Full Profile →</button>
      </div>
      <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-gray-50/40">
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
          <h4 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
            <CalendarIcon className="w-4 h-4 text-[#82154F]" /> Leave Balance — {new Date().getFullYear()}
          </h4>
          <div className="space-y-3">
            {bals.slice(0, 4).map(b => {
              const lt = s.leaveTypes.find(x => x.id === b.leaveTypeId);
              const conf = (leaveTypesConfig as Record<string, { color: string }>)[lt?.name || ''] || { color: '#6366f1' };
              return <ProgressBar key={b.id} label={lt?.name || 'Leave'} used={b.used + b.pending} total={b.entitlement} color={conf.color} />;
            })}
          </div>
        </div>
        {req && (
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
            <h4 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
              <FileText className="w-4 h-4 text-[#82154F]" /> This Leave Request
            </h4>
            <dl className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm">
              <div><dt className="text-xs text-gray-500 font-medium mb-0.5">Leave Type</dt><dd className="font-semibold text-gray-800">{req.leaveType}</dd></div>
              <div><dt className="text-xs text-gray-500 font-medium mb-0.5">Status</dt><dd><StatusBadge status={req.status} /></dd></div>
              <div><dt className="text-xs text-gray-500 font-medium mb-0.5">From</dt><dd className="text-gray-800">{req.fromDate}</dd></div>
              <div><dt className="text-xs text-gray-500 font-medium mb-0.5">To</dt><dd className="text-gray-800">{req.toDate}</dd></div>
              <div><dt className="text-xs text-gray-500 font-medium mb-0.5">Duration</dt><dd className="font-bold text-[#82154F]">{req.days} working days</dd></div>
              <div><dt className="text-xs text-gray-500 font-medium mb-0.5">Submitted</dt><dd className="text-gray-700">{req.fromDate}</dd></div>
              <div className="col-span-2"><dt className="text-xs text-gray-500 font-medium mb-0.5">Reason / Comments</dt><dd className="text-gray-700">{req.comments || '-'}</dd></div>
            </dl>
            {req.status === 'Pending Approval' && (
              <div className="mt-5 p-4 rounded-xl border-2 border-amber-200 bg-amber-50/60">
                <h5 className="text-sm font-bold text-amber-900 mb-3 flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4" /> HR Action Required
                </h5>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5">Comment (optional for approve, required for reject)</label>
                <textarea rows={2} value={comment} onChange={e => setComment(e.target.value)} placeholder="Add a comment..."
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm resize-none bg-white" />
                <div className="flex gap-3 mt-3">
                  <button onClick={doApprove} className="flex-1 h-10 bg-green-600 hover:bg-green-700 text-white rounded-lg text-sm font-bold flex items-center justify-center gap-2">
                    <Check className="w-4 h-4" /> Approve</button>
                  <button onClick={doReject} className="flex-1 h-10 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm font-bold flex items-center justify-center gap-2">
                    <XCircle className="w-4 h-4" /> Reject</button>
                </div>
              </div>
            )}
          </div>
        )}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
          <h4 className="font-bold text-gray-800 mb-3 flex items-center gap-2">
            <Clock className="w-4 h-4 text-[#82154F]" /> Leave History — {emp?.firstName}
            <span className="ml-auto text-xs font-normal text-gray-500">{history.length} records</span>
          </h4>
          <div className="space-y-2 max-h-72 overflow-y-auto">
            {history.length === 0 && <p className="text-sm text-gray-400 italic">No leave history found.</p>}
            {history.slice(0, 8).map(h => (
              <div key={h.id} className="flex items-center justify-between p-2.5 rounded-lg border border-gray-100 hover:bg-gray-50">
                <div><div className="text-sm font-semibold text-gray-700">{h.leaveType}</div>
                  <div className="text-xs text-gray-500">{h.fromDate} → {h.toDate} · {h.days}d</div></div>
                <StatusBadge status={h.status} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============ ASSIGN LEAVE ============ */
function AssignLeaveTab({ toast }: { toast: (t: 'success' | 'error' | 'info', m: string) => void }) {
  const s = useLeaveStore();
  const [f, setF] = useState({ employeeId: '', leaveTypeId: '', from: '', to: '', reason: '', status: 'APPROVED' as 'APPROVED' | 'SCHEDULED' | 'PENDING', notify: true });
  const dur = s.workingDays(f.from, f.to);
  const submit = () => {
    if (!f.employeeId) return toast('error', 'Select employee');
    if (!f.leaveTypeId) return toast('error', 'Select leave type');
    if (!f.from || !f.to || dur <= 0) return toast('error', 'Invalid date range');
    const r = s.assignLeave(f);
    toast(r.success ? 'success' : 'error', r.message);
    if (r.success) setF({ employeeId: '', leaveTypeId: '', from: '', to: '', reason: '', status: 'APPROVED', notify: true });
  };
  return (
    <div className="w-full">
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-8">
        <div className="mb-6"><h3 className="text-xl font-bold text-gray-800 flex items-center gap-2">
          <Plus className="w-5 h-5 text-[#82154F]" /> Assign Leave</h3>
          <p className="text-sm text-gray-500 mt-1">Manually grant leave to a specific employee</p></div>
        <div className="space-y-5">
          <div><label className="block text-sm font-bold text-[#82154F] mb-1.5">Employee *</label>
            <select value={f.employeeId} onChange={e => setF({ ...f, employeeId: e.target.value })}
              className="w-full h-11 px-3 border border-gray-200 rounded-lg text-sm bg-white">
              <option value="">-- Search and select employee --</option>
              {s.employees.map(e => <option key={e.id} value={e.id}>{e.firstName} {e.lastName} — {e.jobTitle} ({e.location})</option>)}
            </select></div>
          <div><label className="block text-sm font-bold text-[#82154F] mb-1.5">Leave Type *</label>
            <select value={f.leaveTypeId} onChange={e => setF({ ...f, leaveTypeId: e.target.value })}
              className="w-full h-11 px-3 border border-gray-200 rounded-lg text-sm bg-white">
              <option value="">-- Select leave type --</option>
              {s.leaveTypes.map(lt => { const c = (leaveTypesConfig as Record<string, { days: number; icon: string }>)[lt.name]; return <option key={lt.id} value={lt.id}>{c?.icon} {lt.name} ({c?.days} days/year)</option>; })}
            </select></div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="block text-sm font-bold text-[#82154F] mb-1.5">From Date *</label>
              <input type="date" value={f.from} onChange={e => setF({ ...f, from: e.target.value })} className="w-full h-11 px-3 border border-gray-200 rounded-lg text-sm" /></div>
            <div><label className="block text-sm font-bold text-[#82154F] mb-1.5">To Date *</label>
              <input type="date" value={f.to} onChange={e => setF({ ...f, to: e.target.value })} className="w-full h-11 px-3 border border-gray-200 rounded-lg text-sm" /></div>
          </div>
          <div className="bg-gradient-to-r from-[#82154F]/10 to-purple-100 rounded-xl p-4 flex items-center justify-between border border-[#82154F]/15">
            <div><p className="text-xs font-semibold text-gray-600 uppercase tracking-wide mb-0.5">Calculated Duration</p>
              <p className="text-2xl font-extrabold text-[#82154F]">{dur} <span className="text-sm font-semibold text-gray-600">working days</span></p>
              <p className="text-xs text-gray-500 mt-0.5">Weekends + public holidays excluded</p></div>
            <CalendarDays className="w-12 h-12 text-[#82154F]/30" />
          </div>
          <div><label className="block text-sm font-bold text-gray-700 mb-1.5">Reason / Notes</label>
            <textarea rows={3} value={f.reason} onChange={e => setF({ ...f, reason: e.target.value })}
              placeholder="Optional: reason for assigning this leave..." className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm resize-none" /></div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div><label className="block text-sm font-bold text-gray-700 mb-1.5">Status</label>
              <select value={f.status} onChange={e => setF({ ...f, status: e.target.value as any })} className="w-full h-11 px-3 border border-gray-200 rounded-lg text-sm bg-white">
                <option value="APPROVED">✅ Approved (HR directly approves)</option>
                <option value="SCHEDULED">📅 Scheduled (upcoming)</option>
                <option value="PENDING">⏳ Pending Approval (normal flow)</option>
              </select></div>
            <label className="flex items-end">
              <label className="flex items-center gap-3 p-3 rounded-xl border border-gray-200 cursor-pointer hover:bg-gray-50 w-full">
                <input type="checkbox" checked={f.notify} onChange={e => setF({ ...f, notify: e.target.checked })} className="w-5 h-5 rounded text-[#82154F]" />
                <div><span className="text-sm font-bold text-gray-800">Notify Employee</span><p className="text-xs text-gray-500">Send in-app notification</p></div>
                <span className="ml-auto text-lg">{f.notify ? '🔔' : '🔕'}</span>
              </label>
            </label>
          </div>
          <button onClick={submit} className="w-full h-12 bg-gradient-to-r from-[#82154F] to-[#a71d65] hover:opacity-95 text-white rounded-xl text-sm font-bold shadow-lg shadow-[#82154F]/20 flex items-center justify-center gap-2">
            <Plus className="w-5 h-5" /> Assign Leave</button>
        </div>
      </div>
    </div>
  );
}

/* ============ BULK ASSIGN ============ */
function BulkAssignTab({ toast }: { toast: (t: 'success' | 'error' | 'info', m: string) => void }) {
  const s = useLeaveStore();
  const [dep, setDep] = useState(''); const [loc, setLoc] = useState(''); const [th, setTh] = useState('');
  const [q, setQ] = useState(''); const [sel, setSel] = useState<Set<string>>(new Set());
  const [prog, setProg] = useState<{ active: boolean; cur: number; tot: number } | null>(null);
  const [f, setF] = useState({ leaveTypeId: '', from: '', to: '', reason: '', status: 'APPROVED' as 'APPROVED' | 'SCHEDULED', notify: true });
  const list = useMemo(() => s.employees.filter(e => (!dep || e.subUnit === dep) && (!loc || e.location === loc) && (!th || e.thematicArea === th) &&
    (!q || `${e.firstName} ${e.lastName}`.toLowerCase().includes(q.toLowerCase()))), [s.employees, dep, loc, th, q, s.version]);
  const all = list.length > 0 && list.every(e => sel.has(e.id));
  const toggleAll = () => { const x = new Set(sel); if (all) list.forEach(e => x.delete(e.id)); else list.forEach(e => x.add(e.id)); setSel(x); };
  const toggle = (id: string) => { const x = new Set(sel); if (x.has(id)) x.delete(id); else x.add(id); setSel(x); };
  const dur = s.workingDays(f.from, f.to);
  const submit = async () => {
    const ids = Array.from(sel);
    if (ids.length === 0) return toast('error', 'Select at least one employee');
    if (!f.leaveTypeId || !f.from || !f.to || dur <= 0) return toast('error', 'Invalid form');
    setProg({ active: true, cur: 0, tot: ids.length });
    for (let i = 0; i < ids.length; i++) { await new Promise(r => setTimeout(r, 30)); setProg({ active: true, cur: i + 1, tot: ids.length }); }
    const r = s.bulkAssignLeave({ ...f, employeeIds: ids });
    toast(r.success ? 'success' : 'error', r.message);
    if (r.success) { setSel(new Set()); setF({ leaveTypeId: '', from: '', to: '', reason: '', status: 'APPROVED', notify: true }); }
    setTimeout(() => setProg(null), 1500);
  };
  return (
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
      <div className="lg:col-span-3 bg-white rounded-xl border border-gray-100 shadow-sm p-6">
        <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
          <Users className="w-5 h-5 text-[#82154F]" /> Select Employees
          <span className="ml-auto text-sm font-normal text-gray-500">{sel.size} selected</span></h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4">
          <select value={dep} onChange={e => setDep(e.target.value)} className="h-10 px-2.5 border border-gray-200 rounded-lg text-xs bg-white">
            <option value="">All Departments</option>{s.departments.map(d => <option key={d.id} value={d.name}>{d.name}</option>)}
          </select>
          <select value={loc} onChange={e => setLoc(e.target.value)} className="h-10 px-2.5 border border-gray-200 rounded-lg text-xs bg-white">
            <option value="">All Locations</option>{s.locations.map(l => <option key={l.id} value={l.name}>{l.name}</option>)}
          </select>
          <select value={th} onChange={e => setTh(e.target.value)} className="h-10 px-2.5 border border-gray-200 rounded-lg text-xs bg-white">
            <option value="">All Thematic Areas</option>{s.thematicAreas.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>
        <div className="relative mb-3"><Search className="w-4 h-4 absolute left-3 top-3 text-gray-400" />
          <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search..." className="w-full h-10 pl-9 pr-3 border border-gray-200 rounded-lg text-sm" /></div>
        <label className="flex items-center gap-2 p-2.5 bg-gray-50 rounded-lg cursor-pointer border border-gray-200 mb-2">
          <input type="checkbox" checked={all} onChange={toggleAll} className="w-4 h-4 text-[#82154F]" />
          <span className="text-sm font-bold text-gray-800">Select All ({list.length})</span>
        </label>
        <div className="max-h-[500px] overflow-y-auto space-y-1.5 pr-1 border border-gray-100 rounded-xl p-2">
          {list.length === 0 && <p className="text-center text-sm text-gray-400 py-8">No employees match filters</p>}
          {list.map(e => (
            <label key={e.id} onClick={() => toggle(e.id)}
              className={cn('flex items-center gap-3 p-3 rounded-xl border cursor-pointer',
                sel.has(e.id) ? 'border-[#82154F]/40 bg-[#82154F]/5' : 'border-gray-100 hover:bg-gray-50')}>
              <input type="checkbox" checked={sel.has(e.id)} readOnly className="w-4 h-4 text-[#82154F]" />
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#82154F] to-[#a71d65] text-white flex items-center justify-center text-xs font-bold flex-shrink-0">
                {e.firstName[0]}{e.lastName[0]}</div>
              <div className="min-w-0 flex-1">
                <div className="text-sm font-semibold text-gray-800 truncate">{e.firstName} {e.lastName}</div>
                <div className="text-xs text-gray-500 truncate">{e.jobTitle} · {e.subUnit}</div></div>
            </label>
          ))}
        </div>
      </div>
      <div className="lg:col-span-2 space-y-6">
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
          <h3 className="text-lg font-bold text-gray-800 mb-4"><Plus className="w-5 h-5 text-[#82154F] inline mr-2" />Bulk Assign</h3>
          <div className="space-y-4">
            <div><label className="block text-xs font-bold text-[#82154F] mb-1.5">Leave Type *</label>
              <select value={f.leaveTypeId} onChange={e => setF({ ...f, leaveTypeId: e.target.value })} className="w-full h-11 px-3 border border-gray-200 rounded-lg text-sm bg-white">
                <option value="">-- Select --</option>{s.leaveTypes.map(lt => <option key={lt.id} value={lt.id}>{lt.name}</option>)}
              </select></div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="block text-xs font-bold text-[#82154F] mb-1.5">From *</label>
                <input type="date" value={f.from} onChange={e => setF({ ...f, from: e.target.value })} className="w-full h-11 px-3 border border-gray-200 rounded-lg text-sm" /></div>
              <div><label className="block text-xs font-bold text-[#82154F] mb-1.5">To *</label>
                <input type="date" value={f.to} onChange={e => setF({ ...f, to: e.target.value })} className="w-full h-11 px-3 border border-gray-200 rounded-lg text-sm" /></div>
            </div>
            <div className="bg-gradient-to-br from-[#82154F]/10 to-pink-100 rounded-xl p-3 text-center">
              <p className="text-xs text-gray-600 font-semibold uppercase mb-0.5">Duration</p>
              <p className="text-2xl font-extrabold text-[#82154F]">{dur} <span className="text-sm font-semibold">days</span></p>
            </div>
            <div><label className="block text-xs font-bold text-gray-700 mb-1.5">Reason</label>
              <textarea rows={2} value={f.reason} onChange={e => setF({ ...f, reason: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm resize-none" /></div>
            <div className="grid grid-cols-2 gap-3">
              <select value={f.status} onChange={e => setF({ ...f, status: e.target.value as any })} className="h-10 px-2.5 border border-gray-200 rounded-lg text-xs bg-white">
                <option value="APPROVED">✅ Approved</option><option value="SCHEDULED">📅 Scheduled</option>
              </select>
              <label className="flex items-center justify-center gap-2 p-2 rounded-lg border border-gray-200 cursor-pointer h-10">
                <input type="checkbox" checked={f.notify} onChange={e => setF({ ...f, notify: e.target.checked })} className="w-4 h-4 text-[#82154F]" />
                <span className="text-xs font-semibold text-gray-700">Notify All</span></label>
            </div>
            <button onClick={submit} disabled={prog?.active}
              className="w-full h-12 bg-gradient-to-r from-[#82154F] to-[#a71d65] hover:opacity-95 disabled:opacity-60 text-white rounded-xl text-sm font-bold shadow-lg shadow-[#82154F]/20 flex items-center justify-center gap-2">
              {prog?.active ? (<><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Assigning {prog.cur}/{prog.tot}</>)
                : (<><Plus className="w-5 h-5" />Bulk Assign ({sel.size})</>)}
            </button>
            {prog && !prog.active && <div className="flex items-center justify-center gap-2 p-3 rounded-xl bg-green-50 border border-green-200 text-green-800 text-sm font-bold">
              <CheckCircle2 className="w-5 h-5" /> Done — {prog.tot} employees</div>}
          </div>
        </div>
        <div className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-xl border border-amber-200 p-4">
          <h4 className="font-bold text-amber-900 text-sm mb-2">💡 Best Practice</h4>
          <ul className="text-xs text-amber-800 space-y-1 list-disc list-inside">
            <li>Use for nationwide public holidays</li><li>End-of-year shutdown period</li><li>Training for specific department</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

/* ============ APPLY LEAVE ============ */
function ApplyLeaveTab({ toast }: { toast: (t: 'success' | 'error' | 'info', m: string) => void }) {
  const s = useLeaveStore();
  const me = s.getEmployeeById(s.currentUserId)!;
  const [f, setF] = useState({
    applyFor: 'SELF' as 'SELF' | 'OTHER', otherEmployeeId: '', leaveTypeId: '', from: '', to: '',
    partialDay: false, partialTime: 'AM' as 'AM' | 'PM', reason: '', handoverNotes: '',
    coverResponsibility: '', supportingDocUrl: '',
  });
  const onFile = (e: React.ChangeEvent<HTMLInputElement>) => { const g = e.target.files?.[0]; if (g) setF({ ...f, supportingDocUrl: g.name }); };
  const dur = s.workingDays(f.from, f.to);
  const effDur = f.partialDay ? 0.5 : dur;
  const submit = () => {
    if (!f.leaveTypeId) return toast('error', 'Select leave type');
    if (!f.from || !f.to || dur <= 0) return toast('error', 'Invalid dates');
    if (!f.reason.trim()) return toast('error', 'Provide reason');
    const r = s.applyLeave({ ...f, otherEmployeeId: f.applyFor === 'OTHER' ? f.otherEmployeeId : undefined });
    toast(r.success ? 'success' : 'error', r.message);
    if (r.success) setF({ applyFor: 'SELF', otherEmployeeId: '', leaveTypeId: '', from: '', to: '', partialDay: false, partialTime: 'AM', reason: '', handoverNotes: '', coverResponsibility: '', supportingDocUrl: '' });
  };
  return (
    <div className="w-full h-fit min-h-0 space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {s.getEmployeeLeaveBalances(me.id).slice(0, 4).map(b => {
          const lt = s.getLeaveTypeById(b.leaveTypeId);
          const conf = (leaveTypesConfig as Record<string, { color: string; icon: string }>)[lt?.name || ''];
          const rem = Math.max(0, b.entitlement - b.used - b.pending);
          return (
            <div key={b.id} className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between mb-2">
                <span className="text-2xl">{conf?.icon || '📅'}</span>
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: conf?.color }} /></div>
              <p className="text-xs font-bold text-gray-500 uppercase tracking-wide">{lt?.name}</p>
              <p className="text-xl font-extrabold text-gray-800 mt-0.5">{rem}<span className="text-xs text-gray-400 font-normal">/{b.entitlement}</span></p>
              <p className="text-[10px] text-gray-400 mt-0.5">days remaining</p>
            </div>
          );
        })}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <div className="lg:col-span-2 bg-white rounded-xl border border-gray-100 shadow-sm p-5 md:p-6">
          <h3 className="text-xl font-bold text-gray-800 mb-1 flex items-center gap-2">
            <CalendarIcon className="w-5 h-5 text-[#82154F]" /> Apply for Leave</h3>
          <p className="text-sm text-gray-500 mb-6">Applying as: <span className="font-bold text-gray-800">{me.firstName} {me.lastName}</span> — {me.jobTitle}</p>
          <div className="space-y-5">
          <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
            <label className="block text-xs font-bold text-gray-600 uppercase tracking-wide mb-2.5">Applying for</label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {(['SELF', 'OTHER'] as const).map(v => (
                <label key={v} onClick={() => setF({ ...f, applyFor: v })}
                  className={cn('flex items-center gap-3 p-4 rounded-xl border-2 cursor-pointer',
                    f.applyFor === v ? 'border-[#82154F] bg-[#82154F]/5' : 'border-gray-200 hover:bg-white')}>
                  <input type="radio" checked={f.applyFor === v} readOnly className="w-4 h-4 text-[#82154F]" />
                  <div><p className="text-sm font-bold text-gray-800">{v === 'SELF' ? 'Myself' : 'Another Employee'}</p>
                    <p className="text-xs text-gray-500">{v === 'SELF' ? `${me.firstName} ${me.lastName}` : 'HR applies on behalf (auto-approved)'}</p></div>
                </label>
              ))}
            </div>
          </div>
          {f.applyFor === 'OTHER' && (
            <div>
              <label className="block text-sm font-bold text-[#82154F] mb-1.5">Employee to apply for *</label>
              <select value={f.otherEmployeeId} onChange={e => setF({ ...f, otherEmployeeId: e.target.value })}
                className="w-full h-11 px-3 border border-gray-200 rounded-lg bg-white text-sm">
                <option value="">-- Select employee --</option>
                {s.employees.filter(e => e.id !== me.id).map(e => <option key={e.id} value={e.id}>{e.firstName} {e.lastName} — {e.jobTitle}</option>)}
              </select>
              <div className="mt-2 flex items-center gap-2 p-2 rounded-lg bg-blue-50 border border-blue-200 text-xs text-blue-800">
                <CheckCircle2 className="w-4 h-4 flex-shrink-0" /> HR application on behalf = auto-approved status
              </div>
            </div>
          )}
          <div>
            <label className="block text-sm font-bold text-[#82154F] mb-1.5">Leave Type *</label>
            <select value={f.leaveTypeId} onChange={e => setF({ ...f, leaveTypeId: e.target.value })}
              className="w-full h-11 px-3 border border-gray-200 rounded-lg bg-white text-sm">
              <option value="">-- Select leave type --</option>
              {s.leaveTypes.map(lt => {
                const b = s.getLeaveBalance(f.applyFor === 'OTHER' ? (f.otherEmployeeId || me.id) : me.id, lt.id);
                const c = (leaveTypesConfig as Record<string, { days: number; icon: string }>)[lt.name];
                return <option key={lt.id} value={lt.id}>{c?.icon} {lt.name} ({b?.remaining ?? c?.days ?? 0} days left)</option>;
              })}
            </select></div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="block text-sm font-bold text-[#82154F] mb-1.5">From Date *</label>
              <input type="date" value={f.from} onChange={e => setF({ ...f, from: e.target.value })} className="w-full h-11 px-3 border border-gray-200 rounded-lg text-sm" /></div>
            <div><label className="block text-sm font-bold text-[#82154F] mb-1.5">To Date *</label>
              <input type="date" value={f.to} onChange={e => setF({ ...f, to: e.target.value })} className="w-full h-11 px-3 border border-gray-200 rounded-lg text-sm" /></div>
          </div>
          <div className="flex items-center justify-between p-4 bg-gradient-to-r from-green-50 to-blue-50 rounded-xl border border-green-100">
            <div>
              <p className="text-xs font-semibold text-gray-600 uppercase mb-0.5">Calculated Duration</p>
              <p className="text-2xl font-extrabold text-gray-800">
                {effDur} <span className="text-sm font-semibold text-gray-600">working days</span>
                {f.partialDay && <span className="ml-2 text-xs font-bold text-blue-700 bg-blue-100 px-2 py-0.5 rounded-full">{f.partialTime}</span>}
              </p></div>
            <CalendarDays className="w-12 h-12 text-green-600/30" />
          </div>
          <label className="flex items-center justify-between p-4 rounded-xl border border-gray-200 cursor-pointer hover:bg-gray-50">
            <div className="flex items-center gap-3">
              <div className="relative w-11 h-6 rounded-full" style={{ backgroundColor: f.partialDay ? '#10b981' : '#d1d5db' }}>
                <div className={cn('absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform', f.partialDay && 'translate-x-5')} /></div>
              <div><p className="text-sm font-bold text-gray-800">Partial Day</p><p className="text-xs text-gray-500">Half-day AM or PM</p></div>
            </div>
            <input type="checkbox" className="sr-only" checked={f.partialDay} onChange={e => setF({ ...f, partialDay: e.target.checked })} />
          </label>
          {f.partialDay && (
            <div className="grid grid-cols-2 gap-3 pl-4">
              {(['AM', 'PM'] as const).map(t => (
                <label key={t} onClick={() => setF({ ...f, partialTime: t })}
                  className={cn('flex items-center justify-center gap-2 p-3 rounded-xl border-2 cursor-pointer font-bold',
                    f.partialTime === t ? 'border-green-500 bg-green-50 text-green-800' : 'border-gray-200 text-gray-500 hover:bg-gray-50')}>
                  <input type="radio" checked={f.partialTime === t} readOnly className="sr-only" />
                  <Clock className="w-4 h-4" /> {t} — {t === 'AM' ? 'Morning' : 'Afternoon'}</label>
              ))}
            </div>
          )}
          <div><label className="block text-sm font-bold text-gray-700 mb-1.5">Reason *</label>
            <textarea rows={3} value={f.reason} onChange={e => setF({ ...f, reason: e.target.value })} placeholder="Why are you applying for leave?"
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm resize-none" /></div>
          <div><label className="block text-sm font-bold text-gray-700 mb-1.5">Handover Notes</label>
            <textarea rows={2} value={f.handoverNotes} onChange={e => setF({ ...f, handoverNotes: e.target.value })} placeholder="Key tasks, projects, pending items..."
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm resize-none" /></div>
          <div><label className="block text-sm font-bold text-gray-700 mb-1.5">Who will cover your responsibilities?</label>
            <input type="text" value={f.coverResponsibility} onChange={e => setF({ ...f, coverResponsibility: e.target.value })}
              placeholder="Colleague / team covering while away" className="w-full h-10 px-3 border border-gray-200 rounded-lg text-sm" /></div>
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-1.5">Supporting Document <span className="text-xs font-normal text-gray-400">(Sick/Maternity/Study)</span></label>
            <label className="flex items-center gap-4 p-4 rounded-xl border-2 border-dashed border-gray-200 cursor-pointer hover:border-[#82154F]/40 hover:bg-[#82154F]/5">
              <Upload className="w-8 h-8 text-gray-400" />
              <div className="flex-1">
                {f.supportingDocUrl ? (<><p className="text-sm font-bold text-gray-800">{f.supportingDocUrl}</p><p className="text-xs text-green-600">File selected ✓</p></>)
                  : (<><p className="text-sm font-semibold text-gray-700">Click to upload or drag & drop</p><p className="text-xs text-gray-500">PDF, JPG, PNG — max 10MB</p></>)}
              </div>
              <input type="file" className="sr-only" onChange={onFile} />
            </label>
          </div>
          <button onClick={submit} className="w-full h-12 bg-gradient-to-r from-[#82154F] to-[#a71d65] hover:opacity-95 text-white rounded-xl text-sm font-bold shadow-lg shadow-[#82154F]/20 flex items-center justify-center gap-2">
            <CheckCircle2 className="w-5 h-5" /> Submit Application</button>
          {f.applyFor === 'SELF' && (
            <div className="mt-3 flex items-center gap-2 p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800">
              <AlertTriangle className="w-4 h-4 flex-shrink-0" />
              Flow: <b>Employee → Supervisor → HR Manager</b>
            </div>
          )}
        </div>
        </div>
        <div className="space-y-4">
          <div className="bg-gradient-to-br from-[#82154F]/5 to-[#a71d65]/5 rounded-xl border border-[#82154F]/15 p-5">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center shadow-sm">
                <CalendarDays className="w-5 h-5 text-[#82154F]" />
              </div>
              <div>
                <h4 className="font-bold text-sm text-gray-800">Approval Timeline</h4>
                <p className="text-[11px] text-gray-500">Understand your leave flow</p>
              </div>
            </div>
            <div className="space-y-2.5 text-xs">
              {f.applyFor === 'SELF' ? (
                <>
                  <div className="flex items-start gap-2">
                    <div className="w-5 h-5 rounded-full bg-green-500 flex items-center justify-center text-white font-bold text-[10px] mt-0.5 shrink-0">1</div>
                    <div><p className="font-semibold text-gray-800">You submit request</p><p className="text-gray-500">Form is saved, supervisor notified</p></div>
                  </div>
                  <div className="flex items-start gap-2">
                    <div className="w-5 h-5 rounded-full bg-blue-500 flex items-center justify-center text-white font-bold text-[10px] mt-0.5 shrink-0">2</div>
                    <div><p className="font-semibold text-gray-800">Supervisor reviews</p><p className="text-gray-500">Reviews coverage, team calendar</p></div>
                  </div>
                  <div className="flex items-start gap-2">
                    <div className="w-5 h-5 rounded-full bg-[#82154F] flex items-center justify-center text-white font-bold text-[10px] mt-0.5 shrink-0">3</div>
                    <div><p className="font-semibold text-gray-800">HR Manager approves</p><p className="text-gray-500">Final review, balance deducted</p></div>
                  </div>
                </>
              ) : (
                <div className="flex items-start gap-2">
                  <div className="w-5 h-5 rounded-full bg-[#10b981] flex items-center justify-center text-white font-bold text-[10px] mt-0.5 shrink-0">✓</div>
                  <div><p className="font-semibold text-gray-800">Directly approved</p><p className="text-gray-500">HR applications = auto-approved</p></div>
                </div>
              )}
            </div>
          </div>
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
            <h4 className="font-bold text-sm text-gray-800 mb-3 flex items-center gap-2">
              <Info className="w-4 h-4 text-blue-600" /> Tips for submitting
            </h4>
            <ul className="space-y-2 text-xs text-gray-600">
              <li className="flex items-start gap-2"><span className="text-[#82154F]">•</span>Apply at least <b>48 hours</b> before your first day of leave</li>
              <li className="flex items-start gap-2"><span className="text-[#82154F]">•</span>Medical leave of ≥3 days requires a doctor's note</li>
              <li className="flex items-start gap-2"><span className="text-[#82154F]">•</span>Enter detailed handover notes for a smoother absence</li>
              <li className="flex items-start gap-2"><span className="text-[#82154F]">•</span>Maternity/Paternity applies after 6 months of employment</li>
            </ul>
          </div>
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
            <h4 className="font-bold text-sm text-gray-800 mb-3">My Recent Applications</h4>
            <div className="space-y-2">
              {s.getEmployeeLeaveRequests(me.id).slice(0, 4).map(r => (
                <div key={r.id} className="rounded-lg border border-gray-100 p-2.5 hover:bg-gray-50 transition-colors">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-semibold text-gray-800">{r.leaveType}</span>
                    <span className={cn(
                      'px-2 py-0.5 rounded-full text-[10px] font-bold',
                      r.status === 'Approved' ? 'bg-green-100 text-green-700' :
                      r.status === 'Pending Approval' ? 'bg-amber-100 text-amber-700' :
                      r.status === 'Scheduled' ? 'bg-blue-100 text-blue-700' :
                      r.status === 'Taken' ? 'bg-gray-200 text-gray-700' :
                      r.status === 'Rejected' ? 'bg-red-100 text-red-700' :
                      'bg-gray-100 text-gray-500'
                    )}>{r.status}</span>
                  </div>
                  <p className="text-[11px] text-gray-500">{r.fromDate} → {r.toDate} · {r.days} days</p>
                </div>
              ))}
              {s.getEmployeeLeaveRequests(me.id).length === 0 && <p className="text-[11px] text-gray-400 italic">No applications yet</p>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============ MY LEAVE USAGE ============ */
function MyUsageTab() {
  const s = useLeaveStore();
  const me = s.getEmployeeById(s.currentUserId)!;
  const summ = s.getEmployeeSummary(me.id);
  const bals = s.getEmployeeLeaveBalances(me.id);
  const hist = s.getEmployeeLeaveRequests(me.id);
  const [page, setPage] = useState(0);
  const ps = 10;
  const [vd, setVd] = useState(new Date());
  const cy = vd.getFullYear(); const cm = vd.getMonth();
  const evs = useMemo(() => {
    const m: Record<string, { type: string; status: string }[]> = {};
    hist.forEach(h => { const a = new Date(h.fromDate); const b = new Date(h.toDate); const c = new Date(a); while (c <= b) { (m[c.toISOString().split('T')[0]] ||= []).push({ type: h.leaveType, status: h.status }); c.setDate(c.getDate() + 1); } });
    return m;
  }, [hist, s.version]);
  const today = new Date().toISOString().split('T')[0];
  const fd = new Date(cy, cm, 1); const ld = new Date(cy, cm + 1, 0);
  const sw = fd.getDay(); const cells: (Date | null)[] = [];
  for (let i = 0; i < sw; i++) cells.push(null);
  for (let d = 1; d <= ld.getDate(); d++) cells.push(new Date(cy, cm, d));
  while (cells.length % 7 !== 0) cells.push(null);
  const paged = hist.slice(page * ps, (page + 1) * ps);
  const tp = Math.ceil(hist.length / ps);
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { l: 'Total Entitlement', v: summ.totalEntitlement, c: 'from-blue-500 to-blue-600', i: '📋' },
          { l: 'Already Used', v: summ.used, c: 'from-amber-500 to-orange-500', i: '✅' },
          { l: 'Remaining', v: summ.remaining, c: 'from-green-500 to-emerald-600', i: '🌿' },
          { l: 'Pending Approval', v: summ.pending, c: 'from-[#82154F] to-[#a71d65]', i: '⏳' },
        ].map(x => (
          <div key={x.l} className={`bg-gradient-to-br ${x.c} text-white rounded-2xl p-5 shadow-lg`}>
            <div className="flex items-center justify-between mb-3"><span className="text-2xl">{x.i}</span><span className="text-[10px] uppercase opacity-90 font-bold">days</span></div>
            <p className="text-xs opacity-90 font-semibold">{x.l}</p><p className="text-3xl font-extrabold mt-1">{x.v}</p>
          </div>
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        <div className="lg:col-span-2 bg-white rounded-xl border border-gray-100 shadow-sm p-6">
          <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-[#82154F]" /> Leave Balance by Type</h3>
          <div className="space-y-4">
            {bals.map(b => {
              const lt = s.getLeaveTypeById(b.leaveTypeId);
              const conf = (leaveTypesConfig as Record<string, { color: string; icon: string }>)[lt?.name || ''];
              const t = b.entitlement; const u = b.used + b.pending; const r = Math.max(0, t - u);
              return (
                <div key={b.id}>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="flex items-center gap-2 text-sm font-bold text-gray-800"><span>{conf?.icon}</span> {lt?.name} ({t}d)</span></div>
                  <div className="flex items-center gap-2 text-xs text-gray-500 mb-1.5">
                    <span className="font-semibold text-amber-700">{b.used} used</span><span>·</span>
                    <span className="font-semibold text-green-700">{r} remaining</span>
                    {b.pending > 0 && <><span>·</span><span className="font-semibold text-purple-700">{b.pending} pending</span></>}
                  </div>
                  <div className="w-full h-3 bg-gray-100 rounded-full overflow-hidden flex">
                    <div className="h-full" style={{ width: `${t > 0 ? (b.used / t) * 100 : 0}%`, backgroundColor: conf?.color, opacity: 0.9 }} />
                    <div className="h-full" style={{ width: `${t > 0 ? (b.pending / t) * 100 : 0}%`, backgroundColor: conf?.color, opacity: 0.5 }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        <div className="lg:col-span-3 bg-white rounded-xl border border-gray-100 shadow-sm p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-gray-800 flex items-center gap-2">
              <CalendarDays className="w-4 h-4 text-[#82154F]" /> My Leave Calendar</h3>
            <div className="flex items-center gap-1">
              <button onClick={() => setVd(new Date(cy, cm - 1, 1))} className="w-8 h-8 rounded-lg hover:bg-gray-100 flex items-center justify-center"><ChevronLeft className="w-4 h-4 rotate-180" /></button>
              <span className="text-sm font-bold text-gray-800 min-w-[140px] text-center">{new Date(cy, cm).toLocaleString('en-US', { month: 'long', year: 'numeric' })}</span>
              <button onClick={() => setVd(new Date(cy, cm + 1, 1))} className="w-8 h-8 rounded-lg hover:bg-gray-100 flex items-center justify-center"><ChevronRight className="w-4 h-4" /></button>
            </div>
          </div>
          <div className="grid grid-cols-7 gap-1 mb-2">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
              <div key={d} className="text-center text-[10px] font-bold text-gray-400 uppercase py-1.5">{d}</div>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-1">
            {cells.map((d, i) => {
              if (!d) return <div key={i} />;
              const k = d.toISOString().split('T')[0];
              const ev = evs[k]; const isT = k === today;
              const conf = ev?.[0] ? (leaveTypesConfig as Record<string, { color: string }>)[ev[0].type] : null;
              const sched = ev?.[0]?.status === 'Scheduled';
              return (
                <div key={i} className={cn('aspect-square rounded-lg p-1 relative flex flex-col',
                  isT ? 'ring-2 ring-[#82154F] bg-[#82154F]/5' : 'hover:bg-gray-50',
                  (d.getDay() === 0 || d.getDay() === 6) && 'bg-gray-50/80')}>
                  <span className={cn('text-[11px] font-bold w-5 h-5 rounded-full flex items-center justify-center',
                    isT ? 'bg-[#82154F] text-white' : (d.getDay() === 0 || d.getDay() === 6) ? 'text-gray-400' : 'text-gray-700')}>{d.getDate()}</span>
                  {ev && (
                    <div className={cn('mt-auto rounded text-[8px] px-1 py-0.5 font-bold text-white truncate', sched && 'opacity-60')}
                      style={{ backgroundColor: conf?.color || '#6366f1' }} title={ev.map(x => x.type).join(', ')}>
                      {ev[0].type.split(' ')[0]}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          <div className="flex flex-wrap gap-4 mt-4 pt-3 border-t border-gray-100">
            {Object.entries(leaveTypesConfig).slice(0, 5).map(([n, c]) => (
              <div key={n} className="flex items-center gap-1.5 text-[11px]">
                <span className="w-2.5 h-2.5 rounded" style={{ backgroundColor: c.color }} /><span className="text-gray-600">{n}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
          <h3 className="font-bold text-gray-800 flex items-center gap-2">
            <FileText className="w-4 h-4 text-[#82154F]" /> My Leave History
            <span className="text-sm font-normal text-gray-500">({hist.length} records)</span></h3>
          <button className="text-xs font-bold text-[#82154F] hover:underline flex items-center gap-1">
            <Download className="w-3.5 h-3.5" /> Export CSV</button>
        </div>
        <table className="w-full">
          <thead className="bg-gray-50/60">
            <tr className="border-b border-gray-200">
              <th className="px-5 py-3 text-left text-xs font-bold text-gray-600">Leave Type</th>
              <th className="px-5 py-3 text-left text-xs font-bold text-gray-600">From</th>
              <th className="px-5 py-3 text-left text-xs font-bold text-gray-600">To</th>
              <th className="px-5 py-3 text-left text-xs font-bold text-gray-600">Duration</th>
              <th className="px-5 py-3 text-left text-xs font-bold text-gray-600">Status</th>
              <th className="px-5 py-3 text-left text-xs font-bold text-gray-600">Comments</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {paged.length === 0 && <tr><td colSpan={6} className="text-center py-12 text-gray-400 text-sm">
              <CalendarIcon className="w-10 h-10 mx-auto mb-2 opacity-30" />No leave history yet!</td></tr>}
            {paged.map(h => (
              <tr key={h.id} className="hover:bg-gray-50/60">
                <td className="px-5 py-3"><div className="flex items-center gap-2">
                  <span>{(leaveTypesConfig as Record<string, { icon: string }>)[h.leaveType]?.icon || '📅'}</span>
                  <span className="text-sm font-semibold text-gray-800">{h.leaveType}</span></div></td>
                <td className="px-5 py-3 text-sm text-gray-600">{h.fromDate}</td>
                <td className="px-5 py-3 text-sm text-gray-600">{h.toDate}</td>
                <td className="px-5 py-3 text-sm font-bold text-gray-800">{h.days} days</td>
                <td className="px-5 py-3"><StatusBadge status={h.status} /></td>
                <td className="px-5 py-3 text-sm text-gray-600 max-w-xs truncate" title={h.comments}>{h.comments || '-'}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {tp > 1 && (
          <div className="flex items-center justify-between px-5 py-3 border-t border-gray-100">
            <p className="text-xs text-gray-500">Page {page + 1} of {tp}</p>
            <div className="flex items-center gap-1">
              <button onClick={() => setPage(Math.max(0, page - 1))} disabled={page === 0} className="px-3 h-8 rounded-lg border border-gray-200 text-xs disabled:opacity-40 hover:bg-gray-50">Prev</button>
              {Array.from({ length: tp }).map((_, i) => (
                <button key={i} onClick={() => setPage(i)} className={cn('w-8 h-8 rounded-lg text-xs font-bold', i === page ? 'bg-[#82154F] text-white' : 'hover:bg-gray-50 text-gray-700')}>{i + 1}</button>
              ))}
              <button onClick={() => setPage(Math.min(tp - 1, page + 1))} disabled={page >= tp - 1} className="px-3 h-8 rounded-lg border border-gray-200 text-xs disabled:opacity-40 hover:bg-gray-50">Next</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* ============ ENTITLEMENTS ============ */
function EntitlementsTab({ toast }: { toast: (t: 'success' | 'error' | 'info', m: string) => void }) {
  const s = useLeaveStore();
  const [open, setOpen] = useState(false);
  const [f, setF] = useState({ leaveTypeId: '', appliesTo: 'ALL_STAFF' as any, appliesToValue: '', daysPerYear: 20, allowCarryOver: false, maxCarryOver: 0, effectiveFrom: new Date().toISOString().split('T')[0] });
  const save = () => { if (!f.leaveTypeId) return toast('error', 'Select leave type'); const lt = s.getLeaveTypeById(f.leaveTypeId); s.addEntitlement({ ...f, leaveTypeName: lt?.name || '' }); setOpen(false); toast('success', 'Entitlement added'); };
  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
      <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
        <h3 className="font-bold text-gray-800 flex items-center gap-2"><Settings className="w-4 h-4 text-[#82154F]" /> Leave Entitlements</h3>
        <button onClick={() => setOpen(true)} className="h-9 px-4 bg-[#82154F] hover:bg-[#6F1143] text-white rounded-lg text-xs font-bold flex items-center gap-1.5">
          <Plus className="w-4 h-4" /> Add Entitlement</button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50/60"><tr className="border-b border-gray-200">
            <th className="px-5 py-3 text-left text-xs font-bold text-gray-600">Leave Type</th>
            <th className="px-5 py-3 text-left text-xs font-bold text-gray-600">Applies To</th>
            <th className="px-5 py-3 text-left text-xs font-bold text-gray-600">Days / Year</th>
            <th className="px-5 py-3 text-left text-xs font-bold text-gray-600">Carry Over</th>
            <th className="px-5 py-3 text-left text-xs font-bold text-gray-600">Max Carry Over</th>
            <th className="px-5 py-3 text-left text-xs font-bold text-gray-600">Effective</th>
            <th className="px-5 py-3 text-right text-xs font-bold text-gray-600">Actions</th>
          </tr></thead>
          <tbody className="divide-y divide-gray-100">
            {s.leaveEntitlements.map(e => (
              <tr key={e.id} className="hover:bg-gray-50/60">
                <td className="px-5 py-3 text-sm font-bold text-gray-800">
                  <span className="mr-1.5">{(leaveTypesConfig as Record<string, { icon: string }>)[e.leaveTypeName]?.icon || '📅'}</span>{e.leaveTypeName}</td>
                <td className="px-5 py-3"><span className="px-2 py-1 rounded-md text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-100">
                  {e.appliesTo.replace('_', ' ')}{e.appliesToValue && ` · ${e.appliesToValue}`}</span></td>
                <td className="px-5 py-3 text-sm font-extrabold text-[#82154F]">{e.daysPerYear}</td>
                <td className="px-5 py-3">{e.allowCarryOver ? <span className="text-xs font-bold text-green-700 bg-green-50 px-2 py-1 rounded-md">✓ Allowed</span> : <span className="text-xs font-bold text-gray-400 bg-gray-100 px-2 py-1 rounded-md">✗ No</span>}</td>
                <td className="px-5 py-3 text-sm font-semibold text-gray-700">{e.allowCarryOver ? `${e.maxCarryOver} days` : '-'}</td>
                <td className="px-5 py-3 text-sm text-gray-600">{e.effectiveFrom}</td>
                <td className="px-5 py-3 text-right">
                  <div className="inline-flex gap-1">
                    <button className="w-8 h-8 rounded-lg hover:bg-blue-50 text-blue-600 flex items-center justify-center"><Edit3 className="w-3.5 h-3.5" /></button>
                    <button onClick={() => { s.removeEntitlement(e.id); toast('info', 'Entitlement removed'); }} className="w-8 h-8 rounded-lg hover:bg-red-50 text-red-600 flex items-center justify-center"><Trash2 className="w-3.5 h-3.5" /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {open && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 bg-gradient-to-r from-[#82154F] to-[#a71d65] text-white flex items-center justify-between">
              <h4 className="font-bold flex items-center gap-2"><Plus className="w-4 h-4" /> Add Leave Entitlement</h4>
              <button onClick={() => setOpen(false)} className="p-1 rounded-lg hover:bg-white/20"><X className="w-5 h-5" /></button>
            </div>
            <div className="p-6 space-y-4">
              <div><label className="block text-xs font-bold text-gray-700 mb-1">Leave Type</label>
                <select value={f.leaveTypeId} onChange={e => setF({ ...f, leaveTypeId: e.target.value })} className="w-full h-10 px-3 border border-gray-200 rounded-lg text-sm bg-white">
                  <option value="">-- Select --</option>{s.leaveTypes.map(lt => <option key={lt.id} value={lt.id}>{lt.name}</option>)}
                </select></div>
              <div><label className="block text-xs font-bold text-gray-700 mb-1">Applies To</label>
                <select value={f.appliesTo} onChange={e => setF({ ...f, appliesTo: e.target.value })} className="w-full h-10 px-3 border border-gray-200 rounded-lg text-sm bg-white">
                  <option value="ALL_STAFF">All Staff</option><option value="ROLE">Specific Role</option>
                  <option value="DEPARTMENT">Specific Department</option><option value="INDIVIDUAL">Individual Employee</option>
                </select></div>
              {f.appliesTo !== 'ALL_STAFF' && <div><label className="block text-xs font-bold text-gray-700 mb-1">Target</label>
                <input type="text" value={f.appliesToValue} onChange={e => setF({ ...f, appliesToValue: e.target.value })} className="w-full h-10 px-3 border border-gray-200 rounded-lg text-sm" /></div>}
              <div><label className="block text-xs font-bold text-gray-700 mb-1">Days Per Year</label>
                <input type="number" value={f.daysPerYear} onChange={e => setF({ ...f, daysPerYear: +e.target.value })} className="w-full h-10 px-3 border border-gray-200 rounded-lg text-sm" /></div>
              <label className="flex items-center justify-between p-3 rounded-lg border border-gray-200 cursor-pointer">
                <span className="text-sm font-bold text-gray-700">Allow Carry Over</span>
                <div className="relative w-11 h-6 rounded-full" style={{ backgroundColor: f.allowCarryOver ? '#10b981' : '#d1d5db' }}>
                  <div className={cn('absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform', f.allowCarryOver && 'translate-x-5')} /></div>
                <input type="checkbox" className="sr-only" checked={f.allowCarryOver} onChange={e => setF({ ...f, allowCarryOver: e.target.checked })} />
              </label>
              {f.allowCarryOver && <div><label className="block text-xs font-bold text-gray-700 mb-1">Max Carry Over Days</label>
                <input type="number" value={f.maxCarryOver} onChange={e => setF({ ...f, maxCarryOver: +e.target.value })} className="w-full h-10 px-3 border border-gray-200 rounded-lg text-sm" /></div>}
              <div><label className="block text-xs font-bold text-gray-700 mb-1">Effective From</label>
                <input type="date" value={f.effectiveFrom} onChange={e => setF({ ...f, effectiveFrom: e.target.value })} className="w-full h-10 px-3 border border-gray-200 rounded-lg text-sm" /></div>
              <div className="flex gap-2 pt-2">
                <button onClick={() => setOpen(false)} className="flex-1 h-10 rounded-lg border border-gray-200 text-sm font-bold hover:bg-gray-50">Cancel</button>
                <button onClick={save} className="flex-1 h-10 rounded-lg bg-[#82154F] hover:bg-[#6F1143] text-white text-sm font-bold">Save</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ============ PERIODS ============ */
function PeriodsTab({ toast }: { toast: (t: 'success' | 'error' | 'info', m: string) => void }) {
  const s = useLeaveStore();
  const [open, setOpen] = useState(false);
  const [f, setF] = useState({ name: '', startDate: '', endDate: '' });
  const save = () => { if (!f.name || !f.startDate || !f.endDate) return toast('error', 'Fill all fields'); s.addPeriod({ ...f, status: 'INACTIVE' }); setOpen(false); setF({ name: '', startDate: '', endDate: '' }); toast('success', 'Period added'); };
  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
      <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
        <h3 className="font-bold text-gray-800 flex items-center gap-2"><Calendar className="w-4 h-4 text-[#82154F]" /> Leave Periods</h3>
        <button onClick={() => setOpen(true)} className="h-9 px-4 bg-[#82154F] hover:bg-[#6F1143] text-white rounded-lg text-xs font-bold flex items-center gap-1.5">
          <Plus className="w-4 h-4" /> Add Period</button>
      </div>
      <table className="w-full">
        <thead className="bg-gray-50/60"><tr className="border-b border-gray-200">
          <th className="px-5 py-3 text-left text-xs font-bold text-gray-600">Period Name</th>
          <th className="px-5 py-3 text-left text-xs font-bold text-gray-600">Start Date</th>
          <th className="px-5 py-3 text-left text-xs font-bold text-gray-600">End Date</th>
          <th className="px-5 py-3 text-left text-xs font-bold text-gray-600">Status</th>
          <th className="px-5 py-3 text-right text-xs font-bold text-gray-600">Actions</th>
        </tr></thead>
        <tbody className="divide-y divide-gray-100">
          {s.leavePeriods.map(p => (
            <tr key={p.id} className="hover:bg-gray-50/60">
              <td className="px-5 py-3 text-sm font-bold text-gray-800">{p.name}</td>
              <td className="px-5 py-3 text-sm text-gray-600">{p.startDate}</td>
              <td className="px-5 py-3 text-sm text-gray-600">{p.endDate}</td>
              <td className="px-5 py-3"><span className={cn('px-2.5 py-1 rounded-full text-xs font-bold', p.status === 'ACTIVE' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500')}>
                {p.status === 'ACTIVE' ? '🟢 Active' : '⚪ Inactive'}</span></td>
              <td className="px-5 py-3 text-right space-x-1">
                {p.status !== 'ACTIVE' && <button onClick={() => { s.setActivePeriod(p.id); toast('success', `${p.name} is now active`); }} className="px-3 h-8 bg-green-600 hover:bg-green-700 text-white rounded-lg text-xs font-bold">Set Active</button>}
                <button onClick={() => { s.removePeriod(p.id); toast('info', 'Period removed'); }} className="w-8 h-8 rounded-lg hover:bg-red-50 text-red-600 inline-flex items-center justify-center align-middle">
                  <Trash2 className="w-3.5 h-3.5" /></button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {open && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 bg-gradient-to-r from-[#82154F] to-[#a71d65] text-white flex items-center justify-between">
              <h4 className="font-bold flex items-center gap-2"><Plus className="w-4 h-4" /> Add Leave Period</h4>
              <button onClick={() => setOpen(false)} className="p-1 rounded-lg hover:bg-white/20"><X className="w-5 h-5" /></button>
            </div>
            <div className="p-6 space-y-4">
              <div><label className="block text-xs font-bold text-gray-700 mb-1">Period Name</label>
                <input type="text" value={f.name} onChange={e => setF({ ...f, name: e.target.value })} placeholder="e.g. 2026 Leave Year" className="w-full h-10 px-3 border border-gray-200 rounded-lg text-sm" /></div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="block text-xs font-bold text-gray-700 mb-1">Start Date</label>
                  <input type="date" value={f.startDate} onChange={e => setF({ ...f, startDate: e.target.value })} className="w-full h-10 px-3 border border-gray-200 rounded-lg text-sm" /></div>
                <div><label className="block text-xs font-bold text-gray-700 mb-1">End Date</label>
                  <input type="date" value={f.endDate} onChange={e => setF({ ...f, endDate: e.target.value })} className="w-full h-10 px-3 border border-gray-200 rounded-lg text-sm" /></div>
              </div>
              <div className="flex gap-2 pt-2">
                <button onClick={() => setOpen(false)} className="flex-1 h-10 rounded-lg border border-gray-200 text-sm font-bold hover:bg-gray-50">Cancel</button>
                <button onClick={save} className="flex-1 h-10 rounded-lg bg-[#82154F] text-white text-sm font-bold hover:bg-[#6F1143]">Save</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ============ HOLIDAYS ============ */
function HolidaysTab({ toast }: { toast: (t: 'success' | 'error' | 'info', m: string) => void }) {
  const s = useLeaveStore();
  const [open, setOpen] = useState(false);
  const [f, setF] = useState({ name: '', date: '', type: 'FEDERAL' as 'FEDERAL' | 'STATE' | 'ORGANIZATION', recurring: true });
  const save = () => { if (!f.name || !f.date) return toast('error', 'Fill all fields'); s.addHoliday(f); setOpen(false); setF({ name: '', date: '', type: 'FEDERAL', recurring: true }); toast('success', 'Holiday added — excluded from working days'); };
  const tc: Record<string, string> = { FEDERAL: 'bg-blue-100 text-blue-700', STATE: 'bg-purple-100 text-purple-700', ORGANIZATION: 'bg-[#82154F]/10 text-[#82154F]' };
  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
      <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
        <div><h3 className="font-bold text-gray-800 flex items-center gap-2"><CalendarIcon className="w-4 h-4 text-[#82154F]" /> Public Holidays</h3>
          <p className="text-xs text-gray-500 mt-0.5">Excluded from leave duration calculations</p></div>
        <button onClick={() => setOpen(true)} className="h-9 px-4 bg-[#82154F] hover:bg-[#6F1143] text-white rounded-lg text-xs font-bold flex items-center gap-1.5">
          <Plus className="w-4 h-4" /> Add Holiday</button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50/60"><tr className="border-b border-gray-200">
            <th className="px-5 py-3 text-left text-xs font-bold text-gray-600">Holiday Name</th>
            <th className="px-5 py-3 text-left text-xs font-bold text-gray-600">Date</th>
            <th className="px-5 py-3 text-left text-xs font-bold text-gray-600">Type</th>
            <th className="px-5 py-3 text-left text-xs font-bold text-gray-600">Recurring</th>
            <th className="px-5 py-3 text-right text-xs font-bold text-gray-600">Actions</th>
          </tr></thead>
          <tbody className="divide-y divide-gray-100">
            {s.publicHolidays.map(h => (
              <tr key={h.id} className="hover:bg-gray-50/60">
                <td className="px-5 py-3 text-sm font-semibold text-gray-800">🎉 {h.name}</td>
                <td className="px-5 py-3 text-sm text-gray-600">{h.date}</td>
                <td className="px-5 py-3"><span className={cn('px-2.5 py-1 rounded-md text-xs font-bold uppercase tracking-wide', tc[h.type])}>{h.type}</span></td>
                <td className="px-5 py-3">{h.recurring ? <span className="text-xs font-bold text-green-700 bg-green-50 px-2 py-1 rounded-md">🔄 Every Year</span> : <span className="text-xs font-bold text-gray-500 bg-gray-100 px-2 py-1 rounded-md">📌 {h.year || 'One-off'}</span>}</td>
                <td className="px-5 py-3 text-right space-x-1">
                  <button className="w-8 h-8 rounded-lg hover:bg-blue-50 text-blue-600 inline-flex items-center justify-center"><Edit3 className="w-3.5 h-3.5" /></button>
                  <button onClick={() => { s.removeHoliday(h.id); toast('info', 'Holiday removed'); }} className="w-8 h-8 rounded-lg hover:bg-red-50 text-red-600 inline-flex items-center justify-center"><Trash2 className="w-3.5 h-3.5" /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {open && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 bg-gradient-to-r from-[#82154F] to-[#a71d65] text-white flex items-center justify-between">
              <h4 className="font-bold flex items-center gap-2"><Plus className="w-4 h-4" /> Add Public Holiday</h4>
              <button onClick={() => setOpen(false)} className="p-1 rounded-lg hover:bg-white/20"><X className="w-5 h-5" /></button>
            </div>
            <div className="p-6 space-y-4">
              <div><label className="block text-xs font-bold text-gray-700 mb-1">Holiday Name</label>
                <input type="text" value={f.name} onChange={e => setF({ ...f, name: e.target.value })} placeholder="e.g. Democracy Day" className="w-full h-10 px-3 border border-gray-200 rounded-lg text-sm" /></div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="block text-xs font-bold text-gray-700 mb-1">Date</label>
                  <input type="date" value={f.date} onChange={e => setF({ ...f, date: e.target.value })} className="w-full h-10 px-3 border border-gray-200 rounded-lg text-sm" /></div>
                <div><label className="block text-xs font-bold text-gray-700 mb-1">Type</label>
                  <select value={f.type} onChange={e => setF({ ...f, type: e.target.value as any })} className="w-full h-10 px-3 border border-gray-200 rounded-lg text-sm bg-white">
                    <option value="FEDERAL">Federal</option><option value="STATE">State</option><option value="ORGANIZATION">Organization</option>
                  </select></div>
              </div>
              <label className="flex items-center justify-between p-3 rounded-lg border border-gray-200 cursor-pointer">
                <span className="text-sm font-bold text-gray-700">Recurring (every year)</span>
                <div className="relative w-11 h-6 rounded-full" style={{ backgroundColor: f.recurring ? '#10b981' : '#d1d5db' }}>
                  <div className={cn('absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform', f.recurring && 'translate-x-5')} /></div>
                <input type="checkbox" className="sr-only" checked={f.recurring} onChange={e => setF({ ...f, recurring: e.target.checked })} />
              </label>
              <div className="flex gap-2 pt-2">
                <button onClick={() => setOpen(false)} className="flex-1 h-10 rounded-lg border border-gray-200 text-sm font-bold hover:bg-gray-50">Cancel</button>
                <button onClick={save} className="flex-1 h-10 rounded-lg bg-[#82154F] text-white text-sm font-bold hover:bg-[#6F1143]">Save</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ============ REPORTS ============ */
function ReportsTab() {
  const s = useLeaveStore();
  const [range, setRange] = useState({ from: '2025-01-01', to: '2025-12-31' });
  const [rpt, setRpt] = useState(1);
  const byEmp = useMemo(() => s.employees.slice(0, 15).map(e => {
    const b = s.getEmployeeLeaveBalances(e.id);
    const t = b.reduce((x, y) => x + y.entitlement, 0);
    const u = b.reduce((x, y) => x + y.used, 0);
    const p = b.reduce((x, y) => x + y.pending, 0);
    const r = Math.max(0, t - u - p);
    const util = t > 0 ? Math.round((u / t) * 100) : 0;
    return { e, t, u, p, r, util };
  }).sort((a, b) => b.u - a.u), [s.leaveBalances, s.version]);
  const byType = useMemo(() => {
    const m: Record<string, { days: number; count: number; color: string }> = {};
    s.leaveRequests.filter(r => (r.status === 'Approved' || r.status === 'Taken') && r.fromDate >= range.from && r.fromDate <= range.to)
      .forEach(r => { const c = (leaveTypesConfig as Record<string, { color: string }>)[r.leaveType]; if (!m[r.leaveType]) m[r.leaveType] = { days: 0, count: 0, color: c?.color || '#6366f1' }; m[r.leaveType].days += r.days; m[r.leaveType].count++; });
    return Object.entries(m).map(([k, v]) => ({ name: k, ...v }));
  }, [s.leaveRequests, range, s.version]);
  const md = Math.max(1, ...byType.map(x => x.days));
  const abs = byEmp.filter(x => x.util > 30);
  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 flex flex-wrap items-center justify-between gap-4">
        <h3 className="font-bold text-gray-800 flex items-center gap-2"><BarChart3 className="w-5 h-5 text-[#82154F]" /> Leave Management Reports</h3>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 bg-gray-50 rounded-lg p-1 border border-gray-100">
            <input type="date" value={range.from} onChange={e => setRange({ ...range, from: e.target.value })} className="h-8 px-2 text-xs border border-transparent bg-transparent" />
            <span className="text-xs text-gray-400">→</span>
            <input type="date" value={range.to} onChange={e => setRange({ ...range, to: e.target.value })} className="h-8 px-2 text-xs border border-transparent bg-transparent" />
          </div>
          <button className="h-9 px-4 bg-[#82154F] hover:bg-[#6F1143] text-white rounded-lg text-xs font-bold flex items-center gap-1.5"><Download className="w-3.5 h-3.5" /> Export CSV</button>
          <button className="h-9 px-4 border border-gray-200 rounded-lg text-xs font-bold flex items-center gap-1.5 hover:bg-gray-50"><FileText className="w-3.5 h-3.5" /> Export PDF</button>
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        {[1, 2, 3, 4].map(n => (
          <button key={n} onClick={() => setRpt(n)} className={cn('h-9 px-4 rounded-lg text-xs font-bold transition-all',
            rpt === n ? 'bg-[#82154F] text-white shadow-md shadow-[#82154F]/20' : 'bg-white border border-gray-200 text-gray-700 hover:bg-gray-50')}>
            {n === 1 && '📊 Leave Summary by Employee'}{n === 2 && '📈 Leave by Type'}
            {n === 3 && '📅 Org Leave Calendar'}{n === 4 && '⚠️ Absenteeism Report'}
          </button>
        ))}
      </div>
      {rpt === 1 && (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100"><h4 className="font-bold text-gray-800">Report 1 — Leave Summary by Employee</h4>
            <p className="text-xs text-gray-500">Utilization % = Used ÷ Total Entitlement</p></div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50/60"><tr className="border-b border-gray-200">
                <th className="px-5 py-3 text-left text-xs font-bold text-gray-600">Employee</th>
                <th className="px-5 py-3 text-left text-xs font-bold text-gray-600">Total</th>
                <th className="px-5 py-3 text-left text-xs font-bold text-gray-600">Used</th>
                <th className="px-5 py-3 text-left text-xs font-bold text-gray-600">Remaining</th>
                <th className="px-5 py-3 text-left text-xs font-bold text-gray-600">Pending</th>
                <th className="px-5 py-3 text-left text-xs font-bold text-gray-600">% Utilization</th>
              </tr></thead>
              <tbody className="divide-y divide-gray-100">
                {byEmp.map(({ e, t, u, p, r, util }) => (
                  <tr key={e.id} className="hover:bg-gray-50/60">
                    <td className="px-5 py-3"><div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#82154F] to-[#a71d65] text-white flex items-center justify-center text-[11px] font-bold">{e.firstName[0]}{e.lastName[0]}</div>
                      <div><p className="text-sm font-semibold text-gray-800">{e.firstName} {e.lastName}</p><p className="text-[11px] text-gray-500">{e.jobTitle}</p></div>
                    </div></td>
                    <td className="px-5 py-3 text-sm font-bold text-gray-800">{t}</td>
                    <td className="px-5 py-3 text-sm font-bold text-amber-600">{u}</td>
                    <td className="px-5 py-3 text-sm font-bold text-green-600">{r}</td>
                    <td className="px-5 py-3 text-sm font-bold text-purple-600">{p}</td>
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-2 min-w-[140px]">
                        <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                          <div className={cn('h-full rounded-full', util > 75 ? 'bg-red-500' : util > 50 ? 'bg-amber-500' : 'bg-green-500')} style={{ width: `${Math.min(100, util)}%` }} />
                        </div>
                        <span className={cn('text-xs font-bold w-10 text-right', util > 75 ? 'text-red-600' : util > 50 ? 'text-amber-600' : 'text-green-600')}>{util}%</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
      {rpt === 2 && (
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          <div className="lg:col-span-2 bg-white rounded-xl border border-gray-100 shadow-sm p-6">
            <h4 className="font-bold text-gray-800 mb-4 flex items-center gap-2"><PieChart className="w-4 h-4 text-[#82154F]" /> Leave by Type Distribution</h4>
            <div className="space-y-2">
              {byType.map(t => { const pct = Math.round((t.days / md) * 100); return (
                <div key={t.name}><div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-bold text-gray-700">{t.name}</span>
                  <span className="text-xs font-extrabold" style={{ color: t.color }}>{t.days}d ({t.count})</span></div>
                  <div className="w-full h-3 bg-gray-100 rounded-full overflow-hidden">
                    <div className="h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: t.color }} /></div>
                </div>
              ); })}
              {byType.length === 0 && <p className="text-center text-gray-400 text-sm py-8">No data in date range</p>}
            </div>
          </div>
          <div className="lg:col-span-3 bg-white rounded-xl border border-gray-100 shadow-sm p-6">
            <h4 className="font-bold text-gray-800 mb-4">Leave by Type — Table</h4>
            <table className="w-full">
              <thead className="bg-gray-50/60"><tr className="border-b border-gray-200">
                <th className="px-5 py-3 text-left text-xs font-bold text-gray-600">Leave Type</th>
                <th className="px-5 py-3 text-left text-xs font-bold text-gray-600">Total Days</th>
                <th className="px-5 py-3 text-left text-xs font-bold text-gray-600"># Requests</th>
                <th className="px-5 py-3 text-left text-xs font-bold text-gray-600">Avg Duration</th>
              </tr></thead>
              <tbody className="divide-y divide-gray-100">
                {byType.map(t => (
                  <tr key={t.name} className="hover:bg-gray-50/60">
                    <td className="px-5 py-3"><span className="font-bold text-sm flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: t.color }} /> {t.name}</span></td>
                    <td className="px-5 py-3 font-extrabold text-[#82154F]">{t.days} days</td>
                    <td className="px-5 py-3 text-sm font-semibold text-gray-700">{t.count}</td>
                    <td className="px-5 py-3 text-sm font-semibold text-gray-600">{t.count > 0 ? (t.days / t.count).toFixed(1) : 0} days</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
      {rpt === 3 && <OrgCalendarView />}
      {rpt === 4 && (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100 bg-gradient-to-r from-red-50 to-amber-50 flex items-center justify-between">
            <div><h4 className="font-bold text-red-800 flex items-center gap-2"><AlertTriangle className="w-4 h-4" /> Report 4 — Absenteeism Report</h4>
              <p className="text-xs text-red-600/80">Employees with {'>'}30% utilization or excess sick leave</p></div>
            <span className="px-3 py-1 rounded-full bg-red-600 text-white text-xs font-bold">{abs.length} flagged</span>
          </div>
          <table className="w-full">
            <thead className="bg-gray-50/60"><tr className="border-b border-gray-200">
              <th className="px-5 py-3 text-left text-xs font-bold text-gray-600">Employee</th>
              <th className="px-5 py-3 text-left text-xs font-bold text-gray-600">Overall Utilization</th>
              <th className="px-5 py-3 text-left text-xs font-bold text-gray-600">Risk</th>
            </tr></thead>
            <tbody className="divide-y divide-gray-100">
              {abs.length === 0 && <tr><td colSpan={3} className="text-center py-12 text-gray-400 text-sm">👏 No absenteeism flags</td></tr>}
              {abs.map(({ e, util }) => {
                const risk = util > 60 ? { l: 'HIGH', c: 'bg-red-100 text-red-700', i: '🔴' } : util > 40 ? { l: 'MEDIUM', c: 'bg-amber-100 text-amber-700', i: '🟠' } : { l: 'LOW', c: 'bg-blue-100 text-blue-700', i: '🔵' };
                return (
                  <tr key={e.id} className="bg-red-50/30 hover:bg-red-50/60">
                    <td className="px-5 py-3"><div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-red-100 text-red-700 flex items-center justify-center text-[11px] font-bold">{e.firstName[0]}{e.lastName[0]}</div>
                      <div><p className="text-sm font-semibold text-gray-800">{e.firstName} {e.lastName}</p><p className="text-[11px] text-gray-500">{e.subUnit}</p></div>
                    </div></td>
                    <td className="px-5 py-3"><div className="flex items-center gap-2">
                      <div className="w-24 h-2 bg-gray-100 rounded-full overflow-hidden"><div className="h-full bg-red-500 rounded-full" style={{ width: `${util}%` }} /></div>
                      <span className="text-xs font-bold text-red-600">{util}%</span></div></td>
                    <td className="px-5 py-3"><span className={cn('px-2.5 py-1 rounded-full text-xs font-bold flex items-center gap-1 inline-flex', risk.c)}>{risk.i} {risk.l}</span></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function OrgCalendarView() {
  const s = useLeaveStore();
  const [vd, setVd] = useState(new Date());
  const [dep, setDep] = useState(''); const [th, setTh] = useState('');
  const cy = vd.getFullYear(); const cm = vd.getMonth();
  const fd = new Date(cy, cm, 1); const ld = new Date(cy, cm + 1, 0);
  const sw = fd.getDay(); const cells: (Date | null)[] = [];
  for (let i = 0; i < sw; i++) cells.push(null);
  for (let d = 1; d <= ld.getDate(); d++) cells.push(new Date(cy, cm, d));
  while (cells.length % 7 !== 0) cells.push(null);
  const today = new Date().toISOString().split('T')[0];
  const dm = useMemo(() => {
    const m: Record<string, LeaveRequest[]> = {};
    s.leaveRequests.filter(r => r && r.status !== 'Cancelled' && r.status !== 'Rejected').forEach(h => {
      const emp = s.getEmployeeById(h.employeeId);
      if (dep && emp?.subUnit !== dep) return; if (th && emp?.thematicArea !== th) return;
      const a = new Date(h.fromDate); const b = new Date(h.toDate); const c = new Date(a);
      while (c <= b) { (m[c.toISOString().split('T')[0]] ||= []).push(h); c.setDate(c.getDate() + 1); }
    });
    return m;
  }, [s.leaveRequests, dep, th, s.version]);
  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <h4 className="font-bold text-gray-800 flex items-center gap-2"><CalendarDays className="w-4 h-4 text-[#82154F]" /> Org-wide Leave Calendar</h4>
        <div className="flex flex-wrap items-center gap-2">
          <select value={dep} onChange={e => setDep(e.target.value)} className="h-8 px-2.5 border border-gray-200 rounded-lg text-xs bg-white">
            <option value="">All Depts</option>{s.departments.map(d => <option key={d.id} value={d.name}>{d.name}</option>)}
          </select>
          <select value={th} onChange={e => setTh(e.target.value)} className="h-8 px-2.5 border border-gray-200 rounded-lg text-xs bg-white">
            <option value="">All Thematic</option>{s.thematicAreas.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
          <div className="flex items-center gap-1">
            <button onClick={() => setVd(new Date(cy, cm - 1, 1))} className="w-8 h-8 rounded-lg hover:bg-gray-100 flex items-center justify-center"><ChevronLeft className="w-4 h-4 rotate-180" /></button>
            <span className="text-sm font-bold text-gray-800 min-w-[130px] text-center">{new Date(cy, cm).toLocaleString('en-US', { month: 'long', year: 'numeric' })}</span>
            <button onClick={() => setVd(new Date(cy, cm + 1, 1))} className="w-8 h-8 rounded-lg hover:bg-gray-100 flex items-center justify-center"><ChevronRight className="w-4 h-4" /></button>
          </div>
        </div>
      </div>
      <div className="grid grid-cols-7 gap-1 mb-1">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => <div key={d} className="text-center text-[10px] font-bold text-gray-400 uppercase py-1.5">{d}</div>)}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {cells.map((d, i) => {
          if (!d) return <div key={i} />;
          const k = d.toISOString().split('T')[0];
          const ev = dm[k]; const isT = k === today;
          const uniq = new Set(ev?.map(e => e.employeeId));
          return (
            <div key={i} className={cn('min-h-[90px] rounded-lg p-1.5 relative flex flex-col border',
              isT ? 'ring-2 ring-[#82154F] border-[#82154F]/20 bg-[#82154F]/3' : 'border-gray-100 hover:bg-gray-50',
              (d.getDay() === 0 || d.getDay() === 6) && 'bg-gray-50/80')}>
              <span className={cn('text-[11px] font-bold w-5 h-5 rounded-full flex items-center justify-center',
                isT ? 'bg-[#82154F] text-white' : (d.getDay() === 0 || d.getDay() === 6) ? 'text-gray-400' : 'text-gray-700')}>{d.getDate()}</span>
              <div className="mt-1 space-y-0.5 overflow-hidden">
                {(ev || []).slice(0, 3).map(e => {
                  const conf = (leaveTypesConfig as Record<string, { color: string }>)[e.leaveType];
                  const emp = s.getEmployeeById(e.employeeId);
                  return (
                    <div key={e.id} className="truncate rounded text-[9px] px-1 font-bold text-white"
                      style={{ backgroundColor: conf?.color || '#6366f1' }} title={`${e.employeeName} — ${e.leaveType}`}>
                      {emp?.firstName.slice(0, 1)}{emp?.lastName.slice(0, 1)} {e.leaveType.split(' ')[0]}
                    </div>
                  );
                })}
                {ev && ev.length > 3 && <div className="text-[9px] font-bold text-gray-500">+{ev.length - 3} more ({uniq.size} people)</div>}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ============ MAIN PAGE ============ */
export function Leave() {
  const tabs = ['Leave List', 'Assign Leave', 'Bulk Assign', 'Apply', 'My Leave Usage'];
  const more: Record<string, string> = { Entitlements: 'Entitlements', Periods: 'Periods', Holidays: 'Holidays', Reports: 'Reports' };
  const [activeTab, setActiveTab] = useState('Leave List');
  const [moreOpen, setMoreOpen] = useState(false);
  const [dossierReq, setDossierReq] = useState<LeaveRequest | null>(null);
  const { toasts, show, remove } = useToasts();
  const ver = useLeaveStore(s => s.version); void ver;
  const allTabs = [...tabs, ...Object.keys(more)];
  const isMoreTab = !tabs.includes(activeTab);
  return (
    <>
      <HrPageShell title="Leave" breadcrumbs={[{ label: 'Leave' }]}>
        <div className="min-h-0">
          <div className="bg-glass/40 border-b border-border/40 backdrop-blur-sm px-4">
            <div className="flex items-center gap-1 overflow-x-auto">
              {tabs.map(tab => (
                <button key={tab} onClick={() => setActiveTab(tab)}
                  className={cn('px-4 py-2.5 text-sm font-medium whitespace-nowrap', activeTab === tab && !isMoreTab ? 'text-brand-primary border-b-2 border-brand-primary' : 'text-gray-600 hover:text-gray-800')}>
                  {tab}</button>
              ))}
              <div className="relative group" onMouseEnter={() => setMoreOpen(true)} onMouseLeave={() => setMoreOpen(false)}>
                <button className="px-4 py-2.5 text-sm font-medium flex items-center gap-1 whitespace-nowrap">
                  {isMoreTab ? activeTab : 'More'} <ChevronDown className={cn('w-3 h-3 transition-transform', moreOpen && 'rotate-180')} /></button>
                <div className={cn('absolute top-full right-0 w-52 bg-white rounded-lg shadow-lg border border-gray-100 transition-all z-20',
                  moreOpen ? 'opacity-100 visible' : 'opacity-0 invisible')}>
                  {Object.entries(more).map(([k, v]) => (
                    <button key={k} onClick={() => { setActiveTab(v); setMoreOpen(false); }}
                      className={cn('w-full text-left px-4 py-2.5 text-sm hover:bg-gray-50 flex items-center justify-between',
                        activeTab === v && 'bg-[#82154F]/5 text-[#82154F] font-semibold')}>
                      {k} {activeTab === v && <Check className="w-3.5 h-3.5" />}
                    </button>
                  ))}
                </div>
              </div>
              {isMoreTab && (
                <div className="ml-auto flex items-center gap-2 px-2">
                  {allTabs.map(t => tabs.includes(t) ? null : (
                    <button key={t} onClick={() => setActiveTab(t)}
                      className={cn('px-2.5 py-1 text-[11px] rounded-full font-bold',
                        activeTab === t ? 'bg-[#82154F] text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200')}>{t}</button>
                  ))}
                </div>
              )}
            </div>
          </div>
          <div className="p-6 min-h-0">
            {activeTab === 'Leave List' && <LeaveListTab onSelect={r => { setDossierReq(r); useLeaveStore.getState().selectRequest(r.id); }} toast={show} />}
            {activeTab === 'Assign Leave' && <AssignLeaveTab toast={show} />}
            {activeTab === 'Bulk Assign' && <BulkAssignTab toast={show} />}
            {activeTab === 'Apply' && <ApplyLeaveTab toast={show} />}
            {activeTab === 'My Leave Usage' && <MyUsageTab />}
            {activeTab === 'Entitlements' && <EntitlementsTab toast={show} />}
            {activeTab === 'Periods' && <PeriodsTab toast={show} />}
            {activeTab === 'Holidays' && <HolidaysTab toast={show} />}
            {activeTab === 'Reports' && <ReportsTab />}
          </div>
        </div>
      </HrPageShell>
      <DossierDrawer open={!!dossierReq} onClose={() => { setDossierReq(null); useLeaveStore.getState().selectRequest(null); }} req={dossierReq} toast={show} />
      <Toast toasts={toasts} onRemove={remove} />
      {dossierReq && <div className={cn('fixed inset-0 z-40 transition-opacity bg-black/20')} onClick={() => { setDossierReq(null); useLeaveStore.getState().selectRequest(null); }} />}
    </>
  );
}
