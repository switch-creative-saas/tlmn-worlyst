import type { Employee, LeaveRequest, LeaveType } from '@/types';
import { employees } from './employees';

export interface PublicHoliday {
  id: string;
  name: string;
  date: string;
  type: 'FEDERAL' | 'STATE' | 'ORGANIZATION';
  recurring: boolean;
  year?: number;
}

export interface LeaveBalanceModel {
  id: string;
  employeeId: string;
  leaveTypeId: string;
  year: number;
  entitlement: number;
  used: number;
  pending: number;
  carriedOver: number;
  remaining: number;
}

export interface LeaveEntitlement {
  id: string;
  leaveTypeId: string;
  leaveTypeName: string;
  appliesTo: 'ALL_STAFF' | 'ROLE' | 'DEPARTMENT' | 'INDIVIDUAL';
  appliesToValue?: string;
  daysPerYear: number;
  allowCarryOver: boolean;
  maxCarryOver: number;
  effectiveFrom: string;
}

export interface LeavePeriod {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
  status: 'ACTIVE' | 'INACTIVE';
}

export interface AppNotification {
  id: string;
  employeeId: string;
  title: string;
  message: string;
  type: 'LEAVE' | 'GENERAL';
  read: boolean;
  createdAt: string;
}

export type ThematicArea = 'Leprosy & Skin NTD' | 'Mental Health' | 'Disability' | 'Research' | 'TB' | 'Safeguarding' | 'General Admin';

export interface ExtendedEmployee extends Employee {
  thematicArea: ThematicArea;
}

export const thematicAreas: ThematicArea[] = [
  'Leprosy & Skin NTD', 'Mental Health', 'Disability', 'Research', 'TB', 'Safeguarding', 'General Admin'
];

export const extendedEmployees: ExtendedEmployee[] = [
  { ...employees[0], thematicArea: 'General Admin' },
  { ...employees[1], thematicArea: 'General Admin' },
  { ...employees[2], thematicArea: 'Research' },
  { ...employees[3], thematicArea: 'Leprosy & Skin NTD' },
  { ...employees[4], thematicArea: 'General Admin' },
  { ...employees[5], thematicArea: 'General Admin' },
  { ...employees[6], thematicArea: 'TB' },
  { ...employees[7], thematicArea: 'Research' },
  { ...employees[8], thematicArea: 'General Admin' },
  { ...employees[9], thematicArea: 'Mental Health' },
  { ...employees[10], thematicArea: 'General Admin' },
  { ...employees[11], thematicArea: 'Disability' },
  { ...employees[12], thematicArea: 'Research' },
  { ...employees[13], thematicArea: 'General Admin' },
  { ...employees[14], thematicArea: 'Safeguarding' },
  { ...employees[15], thematicArea: 'Leprosy & Skin NTD' },
  { ...employees[16], thematicArea: 'Research' },
  { ...employees[17], thematicArea: 'TB' },
  { ...employees[18], thematicArea: 'Research' },
  { ...employees[19], thematicArea: 'Mental Health' },
  { ...employees[20], thematicArea: 'Disability' },
  { ...employees[21], thematicArea: 'Safeguarding' },
  { ...employees[22], thematicArea: 'Leprosy & Skin NTD' },
  { ...employees[23], thematicArea: 'General Admin' },
];

export const nigerianEmployees = extendedEmployees.map((e, i) => {
  const locations = ['National Office - Abuja', 'Kano Field Office', 'Lagos Field Office', 'Port Harcourt Zonal Office', 'Enugu Field Office', 'Kaduna Field Office'];
  const jobsByThematic: Record<ThematicArea, string[]> = {
    'Leprosy & Skin NTD': ['Leprosy Program Officer', 'Skin NTD Specialist', 'Community Health Officer', 'Dermatology Nurse'],
    'Mental Health': ['Mental Health Program Lead', 'Psychiatric Nurse', 'Counselor', 'MHPSS Officer'],
    'Disability': ['Disability Inclusion Officer', 'Rehabilitation Specialist', 'Sign Language Interpreter', 'Assistive Tech Officer'],
    'Research': ['Research Coordinator', 'Data Officer', 'M&E Officer', 'Research Associate'],
    'TB': ['TB Program Manager', 'TB Case Finder', 'TB Treatment Supporter', 'Lab Technician'],
    'Safeguarding': ['Safeguarding Lead', 'Child Protection Officer', 'PSEA Coordinator', 'Safeguarding Officer'],
    'General Admin': ['HR Manager', 'Finance Officer', 'Admin Officer', 'Driver', 'Receptionist', 'Logistics Officer'],
  };
  const thematic = thematicAreas[i % thematicAreas.length];
  const jobs = jobsByThematic[thematic];
  const nigerianLastNames = ['Adeyemi', 'Musa', 'Eze', 'Okafor', 'Yusuf', 'Nwosu', 'Abdullahi', 'Chukwu', 'Bello', 'Afolabi', 'Okoro', 'Hassan', 'Ogunleye', 'Sani', 'Okonkwo', 'Muhammad', 'Okafor', 'Aminu', 'Obi', 'Ibrahim', 'Ejike', 'Abubakar', 'Odo', 'Umar'];
  const nigerianFirstNames = ['James', 'Faith', 'Emeka', 'Ngozi', 'Halima', 'Chidi', 'Aisha', 'Amaka', 'Ibrahim', 'Blessing', 'Samuel', 'Zainab', 'Tunde', 'Khadija', 'Ebuka', 'Fatima', 'Ifeoma', 'Suleiman', 'Chiamaka', 'Musa', 'Adaeze', 'Tanko', 'Chioma', 'Idris'];
  const subunitMap: Record<ThematicArea, string> = {
    'Leprosy & Skin NTD': 'Leprosy & Skin NTD Program',
    'Mental Health': 'Mental Health & MHPSS',
    'Disability': 'Disability Inclusion',
    'Research': 'Research & M&E',
    'TB': 'TB/HIV Program',
    'Safeguarding': 'Safeguarding & PSEA',
    'General Admin': i % 3 === 0 ? 'Human Resources' : i % 3 === 1 ? 'Finance & Admin' : 'Operations',
  };
  return {
    ...e,
    firstName: nigerianFirstNames[i],
    lastName: nigerianLastNames[i],
    email: `${nigerianFirstNames[i].toLowerCase()}.${nigerianLastNames[i].toLowerCase()}@tlmn.org.ng`,
    nationality: 'Nigerian',
    location: locations[i % locations.length],
    jobTitle: jobs[i % jobs.length],
    subUnit: subunitMap[thematic],
    thematicArea: thematic,
    mobile: `+234 80${Math.floor(10000000 + Math.random() * 89999999)}`,
  } as ExtendedEmployee;
});

nigerianEmployees[8] = { ...nigerianEmployees[8], firstName: 'Aaron', lastName: 'Hamilton', email: 'aaron.hamilton@tlmn.org.ng', jobTitle: 'HR Manager', subUnit: 'Human Resources', location: 'National Office - Abuja', thematicArea: 'General Admin' };

export const publicHolidays: PublicHoliday[] = [
  { id: 'ph1', name: "New Year's Day", date: '2025-01-01', type: 'FEDERAL', recurring: true },
  { id: 'ph2', name: 'Democracy Day', date: '2025-06-12', type: 'FEDERAL', recurring: true },
  { id: 'ph3', name: 'Eid el-Fitr (estimated)', date: '2025-03-31', type: 'FEDERAL', recurring: false, year: 2025 },
  { id: 'ph4', name: 'Eid el-Kabir (estimated)', date: '2025-06-06', type: 'FEDERAL', recurring: false, year: 2025 },
  { id: 'ph5', name: 'Independence Day', date: '2025-10-01', type: 'FEDERAL', recurring: true },
  { id: 'ph6', name: 'Christmas Day', date: '2025-12-25', type: 'FEDERAL', recurring: true },
  { id: 'ph7', name: 'Boxing Day', date: '2025-12-26', type: 'FEDERAL', recurring: true },
  { id: 'ph8', name: 'Good Friday', date: '2025-04-18', type: 'FEDERAL', recurring: false, year: 2025 },
  { id: 'ph9', name: 'Easter Monday', date: '2025-04-21', type: 'FEDERAL', recurring: false, year: 2025 },
  { id: 'ph10', name: 'Mawlid (estimated)', date: '2025-09-27', type: 'FEDERAL', recurring: false, year: 2025 },
  { id: 'ph11', name: 'Workers Day', date: '2025-05-01', type: 'FEDERAL', recurring: true },
  { id: 'ph12', name: 'Youth Day', date: '2025-05-29', type: 'FEDERAL', recurring: true },
  { id: 'ph13', name: "TLMN Founders Day", date: '2025-02-14', type: 'ORGANIZATION', recurring: true },
  { id: 'ph14', name: 'Year-End Closure (Half Day)', date: '2025-12-31', type: 'ORGANIZATION', recurring: true },
  { id: 'ph15', name: "New Year's Day", date: '2026-01-01', type: 'FEDERAL', recurring: true, year: 2026 },
  { id: 'ph16', name: 'Democracy Day', date: '2026-06-12', type: 'FEDERAL', recurring: true, year: 2026 },
  { id: 'ph17', name: 'Eid el-Fitr (estimated)', date: '2026-03-20', type: 'FEDERAL', recurring: false, year: 2026 },
  { id: 'ph18', name: 'Independence Day', date: '2026-10-01', type: 'FEDERAL', recurring: true, year: 2026 },
  { id: 'ph19', name: 'Christmas Day', date: '2026-12-25', type: 'FEDERAL', recurring: true, year: 2026 },
  { id: 'ph20', name: 'Boxing Day', date: '2026-12-26', type: 'FEDERAL', recurring: true, year: 2026 },
];

export const tmnLeaveTypes: LeaveType[] = [
  { id: 'lt1', name: 'Annual Leave', country: 'Nigeria', durationUnit: 'Days', includedInBradford: false, situational: false, nominateEmployee: false, shortTermEntitlement: false },
  { id: 'lt2', name: 'Sick Leave', country: 'Nigeria', durationUnit: 'Days', includedInBradford: true, situational: false, nominateEmployee: false, shortTermEntitlement: false },
  { id: 'lt3', name: 'Emergency Leave', country: 'Nigeria', durationUnit: 'Days', includedInBradford: false, situational: true, nominateEmployee: false, shortTermEntitlement: false },
  { id: 'lt4', name: 'Maternity Leave', country: 'Nigeria', durationUnit: 'Days', includedInBradford: false, situational: false, nominateEmployee: true, shortTermEntitlement: false },
  { id: 'lt5', name: 'Paternity Leave', country: 'Nigeria', durationUnit: 'Days', includedInBradford: false, situational: false, nominateEmployee: true, shortTermEntitlement: false },
  { id: 'lt6', name: 'Compassionate Leave', country: 'Nigeria', durationUnit: 'Days', includedInBradford: false, situational: true, nominateEmployee: false, shortTermEntitlement: false },
  { id: 'lt7', name: 'Study Leave', country: 'Nigeria', durationUnit: 'Days', includedInBradford: false, situational: true, nominateEmployee: true, shortTermEntitlement: false },
  { id: 'lt8', name: 'Official Duty / Field Trip', country: 'Nigeria', durationUnit: 'Days', includedInBradford: false, situational: false, nominateEmployee: false, shortTermEntitlement: false },
];

export const leaveTypesConfig = {
  'Annual Leave': { days: 20, color: '#10b981', icon: '🌴', requiresDoc: false },
  'Sick Leave': { days: 10, color: '#6366f1', icon: '🤒', requiresDoc: true },
  'Emergency Leave': { days: 3, color: '#ef4444', icon: '🚨', requiresDoc: false },
  'Maternity Leave': { days: 90, color: '#ec4899', icon: '🤱', requiresDoc: true },
  'Paternity Leave': { days: 14, color: '#3b82f6', icon: '👨‍👩‍👧', requiresDoc: false },
  'Compassionate Leave': { days: 5, color: '#8b5cf6', icon: '💐', requiresDoc: false },
  'Study Leave': { days: 20, color: '#f59e0b', icon: '📚', requiresDoc: true },
  'Official Duty / Field Trip': { days: 30, color: '#14b8a6', icon: '✈️', requiresDoc: false },
};

export function calculateWorkingDays(fromStr: string, toStr: string, holidays: PublicHoliday[] = publicHolidays): number {
  const from = new Date(fromStr);
  const to = new Date(toStr);
  if (isNaN(from.getTime()) || isNaN(to.getTime()) || from > to) return 0;
  let count = 0;
  const current = new Date(from);
  const holidayDates = holidays.map(h => new Date(h.date).toDateString());
  while (current <= to) {
    const day = current.getDay();
    const isWeekend = day === 0 || day === 6;
    const isHoliday = holidayDates.includes(current.toDateString());
    if (!isWeekend && !isHoliday) count++;
    current.setDate(current.getDate() + 1);
  }
  return count;
}

const baseLeaveReasons = [
  'Annual family visit to home state',
  'Medical check-up and rest',
  'Community sensitization field trip',
  'Leprosy screening campaign outreach',
  'TB contact investigation',
  'MHPSS community workshop',
  'Research data collection',
  'Training workshop attendance',
  'Child school admission',
  'Wedding ceremony',
  'Personal development program',
  'Compassionate - family bereavement',
  'Annual vacation',
  'Medical appointment',
  'Safeguarding field mission',
];

export const leaveRequestsData: LeaveRequest[] = (() => {
  const result: LeaveRequest[] = [];
  const statuses: LeaveRequest['status'][] = ['Approved', 'Pending Approval', 'Scheduled', 'Taken', 'Rejected', 'Pending Approval', 'Approved', 'Scheduled'];
  const startOfYear = new Date('2025-01-01');

  for (let i = 0; i < 36; i++) {
    const emp = nigerianEmployees[i % nigerianEmployees.length];
    const lt = tmnLeaveTypes[i % tmnLeaveTypes.length];
    const startOffset = Math.floor(Math.random() * 200);
    const from = new Date(startOfYear);
    from.setDate(from.getDate() + startOffset);
    const days = lt.name === 'Maternity Leave' ? 84 : lt.name === 'Paternity Leave' ? 10 : lt.name === 'Sick Leave' ? Math.floor(Math.random() * 5) + 1 : Math.floor(Math.random() * 8) + 1;
    const to = new Date(from);
    to.setDate(to.getDate() + days + Math.floor(days / 3));
    const workingDays = calculateWorkingDays(from.toISOString().split('T')[0], to.toISOString().split('T')[0]);
    const status = statuses[i % statuses.length];
    result.push({
      id: `lr${i + 1}`,
      employeeId: emp.id,
      employeeName: `${emp.firstName} ${emp.lastName}`,
      leaveType: lt.name,
      fromDate: from.toISOString().split('T')[0],
      toDate: to.toISOString().split('T')[0],
      status,
      comments: baseLeaveReasons[i % baseLeaveReasons.length],
      days: workingDays,
    });
  }
  return result;
})();

export function buildLeaveBalances(): LeaveBalanceModel[] {
  const balances: LeaveBalanceModel[] = [];
  const year = new Date().getFullYear();
  nigerianEmployees.forEach(emp => {
    tmnLeaveTypes.forEach(lt => {
      const conf = leaveTypesConfig[lt.name as keyof typeof leaveTypesConfig] || { days: 10 };
      const empLeaves = leaveRequestsData.filter(lr => lr.employeeId === emp.id && lr.leaveType === lt.name);
      const used = empLeaves.filter(lr => lr.status === 'Taken' || lr.status === 'Approved').reduce((s, lr) => s + lr.days, 0);
      const pending = empLeaves.filter(lr => lr.status === 'Pending Approval' || lr.status === 'Scheduled').reduce((s, lr) => s + lr.days, 0);
      const entitlement = conf.days;
      const remaining = Math.max(0, entitlement - used - pending);
      balances.push({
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
  return balances;
}

export const leavePeriods: LeavePeriod[] = [
  { id: 'lp1', name: '2025 Leave Year', startDate: '2025-01-01', endDate: '2025-12-31', status: 'ACTIVE' },
  { id: 'lp2', name: '2026 Leave Year', startDate: '2026-01-01', endDate: '2026-12-31', status: 'INACTIVE' },
  { id: 'lp3', name: '2024 Leave Year', startDate: '2024-01-01', endDate: '2024-12-31', status: 'INACTIVE' },
];

export const leaveEntitlements: LeaveEntitlement[] = [
  { id: 'le1', leaveTypeId: 'lt1', leaveTypeName: 'Annual Leave', appliesTo: 'ALL_STAFF', daysPerYear: 20, allowCarryOver: true, maxCarryOver: 5, effectiveFrom: '2025-01-01' },
  { id: 'le2', leaveTypeId: 'lt2', leaveTypeName: 'Sick Leave', appliesTo: 'ALL_STAFF', daysPerYear: 10, allowCarryOver: false, maxCarryOver: 0, effectiveFrom: '2025-01-01' },
  { id: 'le3', leaveTypeId: 'lt3', leaveTypeName: 'Emergency Leave', appliesTo: 'ALL_STAFF', daysPerYear: 3, allowCarryOver: false, maxCarryOver: 0, effectiveFrom: '2025-01-01' },
  { id: 'le4', leaveTypeId: 'lt4', leaveTypeName: 'Maternity Leave', appliesTo: 'ROLE', appliesToValue: 'Female Staff', daysPerYear: 90, allowCarryOver: false, maxCarryOver: 0, effectiveFrom: '2025-01-01' },
  { id: 'le5', leaveTypeId: 'lt5', leaveTypeName: 'Paternity Leave', appliesTo: 'ROLE', appliesToValue: 'Male Staff', daysPerYear: 14, allowCarryOver: false, maxCarryOver: 0, effectiveFrom: '2025-01-01' },
  { id: 'le6', leaveTypeId: 'lt6', leaveTypeName: 'Compassionate Leave', appliesTo: 'ALL_STAFF', daysPerYear: 5, allowCarryOver: false, maxCarryOver: 0, effectiveFrom: '2025-01-01' },
  { id: 'le7', leaveTypeId: 'lt7', leaveTypeName: 'Study Leave', appliesTo: 'ALL_STAFF', daysPerYear: 20, allowCarryOver: true, maxCarryOver: 10, effectiveFrom: '2025-01-01' },
  { id: 'le8', leaveTypeId: 'lt8', leaveTypeName: 'Official Duty / Field Trip', appliesTo: 'ALL_STAFF', daysPerYear: 30, allowCarryOver: true, maxCarryOver: 15, effectiveFrom: '2025-01-01' },
];

export const initialNotifications: AppNotification[] = [];

export const departmentsList = [...new Set(nigerianEmployees.map(e => e.subUnit))].map((d, i) => ({ id: `dep${i + 1}`, name: d }));
export const locationsList = [...new Set(nigerianEmployees.map(e => e.location))].map((l, i) => ({ id: `loc${i + 1}`, name: l }));

export { employees, currentUser } from './employees';
