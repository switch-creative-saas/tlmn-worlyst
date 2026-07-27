import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { LeaveRequest } from '@/types';
import {
  publicHolidays as initHolidays,
  leaveRequestsData as initRequests,
  tmnLeaveTypes as initTypes,
  leavePeriods as initPeriods,
  leaveEntitlements as initEntitlements,
  buildLeaveBalances,
  calculateWorkingDays,
  nigerianEmployees,
  departmentsList,
  locationsList,
  leaveTypesConfig,
  thematicAreas,
  initialNotifications,
} from '@/data/leave';
import type {
  PublicHoliday, LeaveBalanceModel, LeaveEntitlement, LeavePeriod,
  AppNotification, ExtendedEmployee
} from '@/data/leave';

type LeaveStatusFilter = LeaveRequest['status'] | 'All';

export interface LeaveFilterState {
  from: string;
  to: string;
  employeeName: string;
  subUnit: string;
  location: string;
  leaveType: string;
  statuses: LeaveStatusFilter[];
}

export interface LeaveAssignForm {
  employeeId: string;
  leaveTypeId: string;
  from: string;
  to: string;
  reason: string;
  status: 'APPROVED' | 'SCHEDULED' | 'PENDING';
  notify: boolean;
}

export interface LeaveApplyForm {
  applyFor: 'SELF' | 'OTHER';
  otherEmployeeId?: string;
  leaveTypeId: string;
  from: string;
  to: string;
  partialDay: boolean;
  partialTime: 'AM' | 'PM';
  reason: string;
  handoverNotes: string;
  supportingDocUrl?: string;
  coverResponsibility?: string;
}

export interface BulkAssignForm {
  employeeIds: string[];
  leaveTypeId: string;
  from: string;
  to: string;
  reason: string;
  status: 'APPROVED' | 'SCHEDULED';
  notify: boolean;
}

export const DEFAULT_FILTERS: LeaveFilterState = {
  from: '',
  to: '',
  employeeName: '',
  subUnit: '',
  location: '',
  leaveType: '',
  statuses: [],
};

interface LeaveStoreState {
  leaveRequests: LeaveRequest[];
  leaveTypes: typeof initTypes;
  publicHolidays: PublicHoliday[];
  leaveBalances: LeaveBalanceModel[];
  leavePeriods: LeavePeriod[];
  leaveEntitlements: LeaveEntitlement[];
  notifications: AppNotification[];
  employees: ExtendedEmployee[];
  departments: { id: string; name: string }[];
  locations: { id: string; name: string }[];
  thematicAreas: typeof thematicAreas;
  filters: LeaveFilterState;
  selectedRequestId: string | null;
  selectedEmployeeId: string | null;
  currentUserId: string;
  version: number;

  setFilters: (filters: Partial<LeaveFilterState>) => void;
  resetFilters: () => void;
  getFilteredRequests: () => LeaveRequest[];

  selectRequest: (id: string | null) => void;
  selectEmployee: (id: string | null) => void;

  assignLeave: (form: LeaveAssignForm) => { success: boolean; message: string };
  bulkAssignLeave: (form: BulkAssignForm) => { success: boolean; message: string; count: number };
  applyLeave: (form: LeaveApplyForm) => { success: boolean; message: string };

  approveRequest: (id: string, comment?: string) => { success: boolean; message: string };
  rejectRequest: (id: string, comment: string) => { success: boolean; message: string };
  cancelRequest: (id: string) => { success: boolean; message: string };

  getEmployeeLeaveRequests: (employeeId: string) => LeaveRequest[];
  getEmployeeLeaveBalances: (employeeId: string, year?: number) => LeaveBalanceModel[];
  getEmployeeSummary: (employeeId: string) => {
    totalEntitlement: number;
    used: number;
    remaining: number;
    pending: number;
  };
  getNotifications: (employeeId: string) => AppNotification[];
  markNotificationRead: (id: string) => void;

  addHoliday: (h: Omit<PublicHoliday, 'id'>) => void;
  updateHoliday: (id: string, updates: Partial<PublicHoliday>) => void;
  removeHoliday: (id: string) => void;

  addEntitlement: (e: Omit<LeaveEntitlement, 'id'>) => void;
  updateEntitlement: (id: string, updates: Partial<LeaveEntitlement>) => void;
  removeEntitlement: (id: string) => void;

  addPeriod: (p: Omit<LeavePeriod, 'id'>) => void;
  setActivePeriod: (id: string) => void;
  removePeriod: (id: string) => void;

  workingDays: (from: string, to: string) => number;
  getLeaveTypeColor: (name: string) => string;

  getEmployeeById: (id: string) => ExtendedEmployee | undefined;
  getLeaveTypeById: (id: string) => typeof initTypes[number] | undefined;
  getLeaveBalance: (employeeId: string, leaveTypeId: string, year?: number) => LeaveBalanceModel | undefined;

  broadcastUpdate: () => void;
  subscribe: (callback: () => void) => () => void;
  addNotifyInternal: (employeeId: string, title: string, message: string) => void;
  updateBalancesInternal: () => void;
}

const currentUserId = nigerianEmployees.find(e => e.firstName === 'Aaron' && e.lastName === 'Hamilton')?.id || '9';
const initBalances = buildLeaveBalances();

const subscriptions = new Set<() => void>();

export const useLeaveStore = create<LeaveStoreState>()(
  persist(
    (set, get) => ({
      leaveRequests: initRequests,
      leaveTypes: initTypes,
      publicHolidays: initHolidays,
      leaveBalances: initBalances,
      leavePeriods: initPeriods,
      leaveEntitlements: initEntitlements,
      notifications: initialNotifications,
      employees: nigerianEmployees,
      departments: departmentsList,
      locations: locationsList,
      thematicAreas,
      filters: DEFAULT_FILTERS,
      selectedRequestId: null,
      selectedEmployeeId: null,
      currentUserId,
      version: 0,

      setFilters: (filters) => {
        set({ filters: { ...get().filters, ...filters } });
      },
      resetFilters: () => set({ filters: DEFAULT_FILTERS }),

      getFilteredRequests: () => {
        const { leaveRequests, filters, employees } = get();
        return leaveRequests.filter(req => {
          if (filters.from && req.fromDate < filters.from) return false;
          if (filters.to && req.toDate > filters.to) return false;
          if (filters.employeeName) {
            const emp = employees.find(e => e.id === req.employeeId);
            const full = emp ? `${emp.firstName} ${emp.lastName}`.toLowerCase() : req.employeeName.toLowerCase();
            if (!full.includes(filters.employeeName.toLowerCase())) return false;
          }
          if (filters.subUnit) {
            const emp = employees.find(e => e.id === req.employeeId);
            if (emp?.subUnit !== filters.subUnit) return false;
          }
          if (filters.location) {
            const emp = employees.find(e => e.id === req.employeeId);
            if (emp?.location !== filters.location) return false;
          }
          if (filters.leaveType && req.leaveType !== filters.leaveType) return false;
          if (filters.statuses.length > 0 && !filters.statuses.includes('All')) {
            if (!filters.statuses.includes(req.status)) return false;
          }
          return true;
        });
      },

      selectRequest: (id) => set({ selectedRequestId: id }),
      selectEmployee: (id) => set({ selectedEmployeeId: id }),

      assignLeave: (form) => {
        const { employees, leaveTypes, workingDays, addNotifyInternal, updateBalancesInternal } = get();
        const emp = employees.find(e => e.id === form.employeeId);
        const lt = leaveTypes.find(l => l.id === form.leaveTypeId);
        if (!emp || !lt) return { success: false, message: 'Employee or Leave Type not found' };
        const days = workingDays(form.from, form.to);
        if (days <= 0) return { success: false, message: 'Invalid date range' };

        const statusMap: Record<string, LeaveRequest['status']> = {
          APPROVED: 'Approved',
          SCHEDULED: 'Scheduled',
          PENDING: 'Pending Approval',
        };

        const newReq: LeaveRequest = {
          id: `lr${Date.now()}`,
          employeeId: emp.id,
          employeeName: `${emp.firstName} ${emp.lastName}`,
          leaveType: lt.name,
          fromDate: form.from,
          toDate: form.to,
          status: statusMap[form.status],
          comments: form.reason || 'Assigned by HR',
          days,
        };

        set(s => ({ leaveRequests: [newReq, ...s.leaveRequests] }));
        updateBalancesInternal();

        if (form.notify) {
          addNotifyInternal(emp.id, 'Leave Assigned',
            `HR has assigned you ${days} days of ${lt.name} from ${form.from} to ${form.to}.`);
        }
        get().broadcastUpdate();
        return { success: true, message: `Leave assigned to ${emp.firstName} ${emp.lastName}` };
      },

      bulkAssignLeave: (form) => {
        const { employees, leaveTypes, workingDays, addNotifyInternal, updateBalancesInternal } = get();
        const lt = leaveTypes.find(l => l.id === form.leaveTypeId);
        if (!lt) return { success: false, message: 'Leave Type not found', count: 0 };
        if (form.employeeIds.length === 0) return { success: false, message: 'No employees selected', count: 0 };

        const days = workingDays(form.from, form.to);
        if (days <= 0) return { success: false, message: 'Invalid date range', count: 0 };

        const statusMap: Record<string, LeaveRequest['status']> = {
          APPROVED: 'Approved',
          SCHEDULED: 'Scheduled',
        };

        const newReqs: LeaveRequest[] = [];
        form.employeeIds.forEach(eid => {
          const emp = employees.find(e => e.id === eid);
          if (!emp) return;
          newReqs.push({
            id: `lr${Date.now()}-${eid}`,
            employeeId: emp.id,
            employeeName: `${emp.firstName} ${emp.lastName}`,
            leaveType: lt.name,
            fromDate: form.from,
            toDate: form.to,
            status: statusMap[form.status],
            comments: form.reason || 'Bulk assigned by HR',
            days,
          });
          if (form.notify) {
            addNotifyInternal(emp.id, 'Leave Assigned (Bulk)',
              `HR has assigned you ${days} days of ${lt.name} from ${form.from} to ${form.to}.`);
          }
        });

        set(s => ({ leaveRequests: [...newReqs, ...s.leaveRequests] }));
        updateBalancesInternal();
        get().broadcastUpdate();
        return { success: true, message: `Leave assigned to ${newReqs.length} employees`, count: newReqs.length };
      },

      applyLeave: (form) => {
        const { employees, leaveTypes, currentUserId, workingDays, addNotifyInternal, updateBalancesInternal } = get();
        const applicantId = form.applyFor === 'SELF' ? currentUserId : form.otherEmployeeId;
        const emp = employees.find(e => e.id === applicantId);
        const lt = leaveTypes.find(l => l.id === form.leaveTypeId);
        if (!emp || !lt) return { success: false, message: 'Employee or Leave Type not found' };

        let days = workingDays(form.from, form.to);
        if (form.partialDay) days = Math.min(days, 1) * 0.5;
        if (days <= 0) return { success: false, message: 'Invalid date range' };

        const autoApproved = form.applyFor === 'OTHER';
        const status: LeaveRequest['status'] = autoApproved ? 'Approved' : 'Pending Approval';
        const newReq: LeaveRequest = {
          id: `lr${Date.now()}`,
          employeeId: emp.id,
          employeeName: `${emp.firstName} ${emp.lastName}`,
          leaveType: lt.name,
          fromDate: form.from,
          toDate: form.to,
          status,
          comments: form.reason + (form.handoverNotes ? ` | Handover: ${form.handoverNotes}` : '') + (form.coverResponsibility ? ` | Cover: ${form.coverResponsibility}` : ''),
          days,
        };
        set(s => ({ leaveRequests: [newReq, ...s.leaveRequests] }));
        updateBalancesInternal();

        if (autoApproved) {
          addNotifyInternal(emp.id, 'Leave Approved',
            `HR has applied on your behalf and approved ${days} days of ${lt.name} from ${form.from} to ${form.to}.`);
        } else {
          addNotifyInternal(emp.id, 'Leave Submitted',
            `Your ${days}-day ${lt.name} application (${form.from} to ${form.to}) has been submitted for approval.`);
        }
        get().broadcastUpdate();
        return { success: true, message: autoApproved ? `Leave applied and auto-approved for ${emp.firstName}` : `Leave application submitted` };
      },

      approveRequest: (id, comment) => {
        const { leaveRequests, addNotifyInternal, updateBalancesInternal } = get();
        const req = leaveRequests.find(r => r.id === id);
        if (!req) return { success: false, message: 'Request not found' };
        set(s => ({
          leaveRequests: s.leaveRequests.map(r =>
            r.id === id ? { ...r, status: 'Approved' as const, comments: comment ? `${r.comments || ''} | HR: ${comment}` : r.comments } : r
          )
        }));
        updateBalancesInternal();
        addNotifyInternal(req.employeeId, 'Leave Approved',
          `Your ${req.leaveType} (${req.fromDate} to ${req.toDate}) has been approved by HR. ${comment ? `Comment: ${comment}` : ''}`);
        get().broadcastUpdate();
        return { success: true, message: 'Leave request approved' };
      },

      rejectRequest: (id, comment) => {
        const { leaveRequests, addNotifyInternal, updateBalancesInternal } = get();
        const req = leaveRequests.find(r => r.id === id);
        if (!req) return { success: false, message: 'Request not found' };
        if (!comment) return { success: false, message: 'Comment is required for rejection' };
        set(s => ({
          leaveRequests: s.leaveRequests.map(r =>
            r.id === id ? { ...r, status: 'Rejected' as const, comments: `${r.comments || ''} | Rejection: ${comment}` } : r
          )
        }));
        updateBalancesInternal();
        addNotifyInternal(req.employeeId, 'Leave Rejected',
          `Your ${req.leaveType} (${req.fromDate} to ${req.toDate}) has been rejected. Reason: ${comment}`);
        get().broadcastUpdate();
        return { success: true, message: 'Leave request rejected' };
      },

      cancelRequest: (id) => {
        const { leaveRequests, addNotifyInternal, updateBalancesInternal } = get();
        const req = leaveRequests.find(r => r.id === id);
        if (!req) return { success: false, message: 'Request not found' };
        set(s => ({
          leaveRequests: s.leaveRequests.map(r =>
            r.id === id ? { ...r, status: 'Cancelled' as const } : r
          )
        }));
        updateBalancesInternal();
        addNotifyInternal(req.employeeId, 'Leave Cancelled',
          `Your ${req.leaveType} (${req.fromDate} to ${req.toDate}) has been cancelled.`);
        get().broadcastUpdate();
        return { success: true, message: 'Leave request cancelled' };
      },

      getEmployeeLeaveRequests: (employeeId) =>
        get().leaveRequests.filter(r => r.employeeId === employeeId).sort((a, b) => b.fromDate.localeCompare(a.fromDate)),

      getEmployeeLeaveBalances: (employeeId, year) => {
        const y = year || new Date().getFullYear();
        return get().leaveBalances.filter(b => b.employeeId === employeeId && b.year === y);
      },

      getEmployeeSummary: (employeeId) => {
        const bals = get().getEmployeeLeaveBalances(employeeId);
        const totalEntitlement = bals.reduce((s, b) => s + b.entitlement, 0);
        const used = bals.reduce((s, b) => s + b.used, 0);
        const pending = bals.reduce((s, b) => s + b.pending, 0);
        const remaining = Math.max(0, totalEntitlement - used - pending);
        return { totalEntitlement, used, remaining, pending };
      },

      getNotifications: (employeeId) =>
        get().notifications.filter(n => n.employeeId === employeeId).sort((a, b) => b.createdAt.localeCompare(a.createdAt)),

      markNotificationRead: (id) =>
        set(s => ({ notifications: s.notifications.map(n => n.id === id ? { ...n, read: true } : n) })),

      addHoliday: (h) =>
        set(s => ({ publicHolidays: [...s.publicHolidays, { ...h, id: `ph${Date.now()}` }] })),
      updateHoliday: (id, updates) =>
        set(s => ({ publicHolidays: s.publicHolidays.map(h => h.id === id ? { ...h, ...updates } : h) })),
      removeHoliday: (id) =>
        set(s => ({ publicHolidays: s.publicHolidays.filter(h => h.id !== id) })),

      addEntitlement: (e) =>
        set(s => ({ leaveEntitlements: [...s.leaveEntitlements, { ...e, id: `le${Date.now()}` }] })),
      updateEntitlement: (id, updates) =>
        set(s => ({ leaveEntitlements: s.leaveEntitlements.map(e => e.id === id ? { ...e, ...updates } : e) })),
      removeEntitlement: (id) =>
        set(s => ({ leaveEntitlements: s.leaveEntitlements.filter(e => e.id !== id) })),

      addPeriod: (p) =>
        set(s => ({ leavePeriods: [...s.leavePeriods, { ...p, id: `lp${Date.now()}` }] })),
      setActivePeriod: (id) =>
        set(s => ({ leavePeriods: s.leavePeriods.map(p => ({ ...p, status: p.id === id ? 'ACTIVE' : 'INACTIVE' as const })) })),
      removePeriod: (id) =>
        set(s => ({ leavePeriods: s.leavePeriods.filter(p => p.id !== id) })),

      workingDays: (from, to) => calculateWorkingDays(from, to, get().publicHolidays),
      getLeaveTypeColor: (name) =>
        (leaveTypesConfig as Record<string, { color: string }>)[name]?.color || '#6366f1',

      getEmployeeById: (id) => get().employees.find(e => e.id === id),
      getLeaveTypeById: (id) => get().leaveTypes.find(l => l.id === id),
      getLeaveBalance: (employeeId, leaveTypeId, year) => {
        const y = year || new Date().getFullYear();
        return get().leaveBalances.find(b => b.employeeId === employeeId && b.leaveTypeId === leaveTypeId && b.year === y);
      },

      broadcastUpdate: () => {
        set(s => ({ version: s.version + 1 }));
        subscriptions.forEach(cb => { try { cb(); } catch { /* noop */ } });
      },

      subscribe: (callback) => {
        subscriptions.add(callback);
        return () => subscriptions.delete(callback);
      },

      addNotifyInternal: (employeeId: string, title: string, message: string) => {
        set(s => ({
          notifications: [
            { id: `n${Date.now()}-${Math.random()}`, employeeId, title, message, type: 'LEAVE', read: false, createdAt: new Date().toISOString() },
            ...s.notifications
          ]
        }));
      },

      updateBalancesInternal: () => {
        const { leaveRequests, leaveTypes, employees } = get();
        const year = new Date().getFullYear();
        const newBalances: LeaveBalanceModel[] = [];
        employees.forEach(emp => {
          leaveTypes.forEach(lt => {
            const conf = (leaveTypesConfig as Record<string, { days: number }>)[lt.name] || { days: 10 };
            const empLeaves = leaveRequests.filter(lr => lr.employeeId === emp.id && lr.leaveType === lt.name);
            const used = empLeaves.filter(lr => lr.status === 'Taken' || lr.status === 'Approved').reduce((s, lr) => s + lr.days, 0);
            const pending = empLeaves.filter(lr => lr.status === 'Pending Approval' || lr.status === 'Scheduled').reduce((s, lr) => s + lr.days, 0);
            const entitlement = conf.days;
            const remaining = Math.max(0, entitlement - used - pending);
            newBalances.push({
              id: `lb-${emp.id}-${lt.id}-${year}`,
              employeeId: emp.id,
              leaveTypeId: lt.id,
              year,
              entitlement,
              used: Math.min(used, entitlement),
              pending: Math.min(pending, Math.max(0, entitlement - used)),
              carriedOver: 0,
              remaining,
            });
          });
        });
        set({ leaveBalances: newBalances });
      },
    }),
    {
      name: 'worklyst-leave-store',
      partialize: (state) => ({
        leaveRequests: state.leaveRequests,
        leaveBalances: state.leaveBalances,
        publicHolidays: state.publicHolidays,
        leavePeriods: state.leavePeriods,
        leaveEntitlements: state.leaveEntitlements,
        notifications: state.notifications,
        filters: state.filters,
      }),
      onRehydrateStorage: () => (state) => {
        if (state) {
          setTimeout(() => state.broadcastUpdate(), 0);
        }
      },
    }
  )
);

declare global {
  interface Window {
    __leaveEventChannel?: BroadcastChannel;
  }
}

if (typeof window !== 'undefined') {
  try {
    const channel = new BroadcastChannel('worklyst-leave-sync');
    window.__leaveEventChannel = channel;
    channel.onmessage = (ev) => {
      if (ev.data === 'leave:updated') {
        useLeaveStore.getState().broadcastUpdate();
      }
    };
    useLeaveStore.subscribe(() => {
      try { channel.postMessage('leave:updated'); } catch { /* noop */ }
    });
  } catch { /* noop */ }
}
