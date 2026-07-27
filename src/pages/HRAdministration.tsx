import { useEffect, useMemo, useState } from 'react';
import { HrPageShell } from '@/components/layout/HrPageShell';
import { users as seedUsers, jobTitles, payGrades } from '@/data/common';
import { useBrandingStore } from '@/stores/useBrandingStore';
import { LOCAL_AUTH_ACCOUNTS_KEY, type DemoUser, type UserRole } from '@/stores/useAuthStore';
import { useSafeguardingStore } from '@/stores/useSafeguardingStore';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { Copy, Eye, Mail, Pencil, Plus, Save, Search, Trash2, UserPlus } from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import type { User } from '@/types';

type PermissionAction = 'view' | 'create' | 'edit' | 'delete' | 'approve';
type PermissionMatrix = Record<string, Record<PermissionAction, boolean>>;

interface StaffUser extends User {
  email: string;
  phone: string;
  designation: string;
  station: string;
  dateOfEmployment: string;
  profilePhoto?: string;
  thematics: string[];
  thematicProjects: Record<string, string[]>;
  departmentHead: boolean;
  department?: string;
  forcePasswordChange: boolean;
  temporaryPassword?: string;
  isSafeguardingLead?: boolean;
  // Intern-specific fields
  supervisorId?: string;
  supervisorName?: string;
  internshipStart?: string;
  internshipEnd?: string;
  internshipType?: string;
  departmentUnit?: string;
  isIntern?: boolean;
}

interface RoleDefinition {
  id: string;
  name: string;
  category: 'PROGRAM' | 'FINANCE' | 'AUDIT' | 'HR' | 'ADMIN' | 'SUPPORT_STAFF' | 'INTERN' | 'LEADERSHIP' | 'OTHER';
  description: string;
  permissions: PermissionMatrix;
  isApprovalRole: boolean;
  canSuperviseInterns: boolean;
  system?: boolean;
}

interface EmploymentStatus {
  id: string;
  name: string;
  description: string;
}

interface JobCategory {
  id: string;
  name: string;
  description: string;
}

interface SalaryComponent {
  id: string;
  name: string;
  type: 'Fixed' | 'Variable' | 'Allowance' | 'Deduction';
  description: string;
  defaultAmount?: number;
  defaultPercentage?: number;
}

interface Location {
  id: string;
  name: string;
  type: 'HQ' | 'State Office' | 'Field Office' | 'Project Office';
  address: string;
  city: string;
  state: string;
  country: string;
  phone: string;
  email?: string;
  managerId?: string;
}

interface CostCenter {
  id: string;
  name: string;
  code: string;
  budget: number;
  actualSpend: number;
  department: string;
}

interface Announcement {
  id: string;
  title: string;
  content: string;
  visibility: 'HR' | 'All Staff';
  createdAt: string;
  createdBy: string;
}

interface HRConfiguration {
  leaveTypes: Array<{
    name: string;
    days: number;
    carryOver: boolean;
    maxCarryOver?: number;
    requiresMedical: boolean;
  }>;
  timesheet: {
    submissionDeadline: string;
    approvalRequired: boolean;
    overtimeTracking: boolean;
  };
  notifications: Record<string, boolean>;
  system: {
    dateFormat: string;
    currency: string;
    timezone: string;
    financialYearStart: string;
    ndApprovalThreshold: number;
  };
}

interface StaffForm {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  designation: string;
  station: string;
  dateOfEmployment: string;
  profilePhoto: string;
  roles: string[];
  thematicProjects: Record<string, string[]>;
  departmentHead: boolean;
  department: string;
  isSafeguardingLead: boolean;
  // Intern-specific fields
  supervisorId: string;
  internshipStart: string;
  internshipEnd: string;
  internshipType: string;
  departmentUnit: string;
}

const DEFAULT_EMPLOYMENT_STATUSES: EmploymentStatus[] = [
  { id: 'es-1', name: 'Full-Time Permanent', description: 'Permanent full-time position' },
  { id: 'es-2', name: 'Full-Time Contract', description: 'Fixed-term full-time contract' },
  { id: 'es-3', name: 'Part-Time', description: 'Part-time position' },
  { id: 'es-4', name: 'SIWES Intern', description: 'Student Industrial Work Experience Scheme' },
  { id: 'es-5', name: 'Volunteer Intern', description: 'Volunteer internship' },
  { id: 'es-6', name: 'Casual / Daily', description: 'Daily paid casual work' },
  { id: 'es-7', name: 'Secondment', description: 'Staff on secondment' },
  { id: 'es-8', name: 'On Probation', description: 'Probationary period' },
];

const DEFAULT_JOB_CATEGORIES: JobCategory[] = [
  { id: 'jc-1', name: 'Programs', description: 'Program-related roles' },
  { id: 'jc-2', name: 'Finance', description: 'Finance-related roles' },
  { id: 'jc-3', name: 'Audit', description: 'Audit-related roles' },
  { id: 'jc-4', name: 'Human Resources', description: 'HR-related roles' },
  { id: 'jc-5', name: 'Communications', description: 'Communications-related roles' },
  { id: 'jc-6', name: 'Administration', description: 'Admin-related roles' },
  { id: 'jc-7', name: 'Operations', description: 'Operations-related roles' },
  { id: 'jc-8', name: 'Technical Support', description: 'Technical support roles' },
  { id: 'jc-9', name: 'Internship', description: 'Internship roles' },
];

const DEFAULT_SALARY_COMPONENTS: SalaryComponent[] = [
  { id: 'sc-1', name: 'Basic Salary', type: 'Fixed', description: 'Base salary' },
  { id: 'sc-2', name: 'Housing Allowance', type: 'Allowance', description: 'Housing allowance' },
  { id: 'sc-3', name: 'Transport Allowance', type: 'Allowance', description: 'Transport allowance' },
  { id: 'sc-4', name: 'Medical Allowance', type: 'Allowance', description: 'Medical allowance' },
  { id: 'sc-5', name: 'Project Allowance', type: 'Variable', description: 'Project-based allowance' },
  { id: 'sc-6', name: 'Field Allowance', type: 'Variable', description: 'Field work allowance' },
  { id: 'sc-7', name: 'PAYE Tax', type: 'Deduction', description: 'Pay As You Earn tax' },
  { id: 'sc-8', name: 'Pension', type: 'Deduction', description: 'Pension contribution' },
  { id: 'sc-9', name: 'NHF', type: 'Deduction', description: 'National Housing Fund' },
];

const DEFAULT_COST_CENTERS: CostCenter[] = [
  { id: 'cc-1', name: 'Leprosy Programs', code: 'CC-001', budget: 5000000, actualSpend: 3500000, department: 'Programs' },
  { id: 'cc-2', name: 'NTD Programs', code: 'CC-002', budget: 3000000, actualSpend: 2200000, department: 'Programs' },
  { id: 'cc-3', name: 'Disability Programs', code: 'CC-003', budget: 2000000, actualSpend: 1500000, department: 'Programs' },
  { id: 'cc-4', name: 'Administration', code: 'CC-004', budget: 1500000, actualSpend: 1000000, department: 'Administration' },
  { id: 'cc-5', name: 'HR & Capacity', code: 'CC-005', budget: 1000000, actualSpend: 700000, department: 'Human Resources' },
  { id: 'cc-6', name: 'Communications', code: 'CC-006', budget: 500000, actualSpend: 300000, department: 'Communications' },
];

const STORAGE_EMPLOYMENT_STATUSES = 'tlmn_hr_admin_employment_statuses';
const STORAGE_JOB_CATEGORIES = 'tlmn_hr_admin_job_categories';
const STORAGE_SALARY_COMPONENTS = 'tlmn_hr_admin_salary_components';
const STORAGE_LOCATIONS = 'tlmn_hr_admin_locations';
const STORAGE_COST_CENTERS = 'tlmn_hr_admin_cost_centers';
const STORAGE_ANNOUNCEMENTS = 'tlmn_hr_admin_announcements';
const STORAGE_CONFIGURATION = 'tlmn_hr_admin_configuration';

const STORAGE_USERS = 'tlmn_hr_admin_staff_users';
const STORAGE_ROLES = 'tlmn_hr_admin_roles';
const STORAGE_OUTBOX = 'tlmn_hr_admin_email_outbox';

const SYSTEM_ROLES = [
  'Employee (ESS)',
  'Supervisor',
  'Program Officer',
  'Program Lead',
  'Audit Officer',
  'Finance Officer',
  'HR Officer',
  'HR Manager',
  'Receptionist',
  'Communications Officer',
  'National Director',
  'Admin / Global Admin',
  'Driver',
  'Cleaner / Janitor',
  'Intern',
  'Safeguarding Lead',
];

const PERMISSION_MODULES = [
  'Dashboard',
  'Employee Management',
  'HR Administration',
  'Attendance',
  'Leave',
  'Timesheets',
  'Requests',
  'Activity Reports',
  'Logframe',
  'Recruitment',
  'Onboarding',
  'Training',
  'Documents',
  'Finance',
  'Audit',
  'Announcements',
  'Goals/OKRs',
  'Safeguarding',
  'Settings',
  'Branding',
];

const PERMISSION_ACTIONS: PermissionAction[] = ['view', 'create', 'edit', 'delete', 'approve'];

const TLMN_THEMATICS = [
  {
    name: 'Leprosy',
    projects: ['Inclusion Project', 'Community Outreach Project', 'Self-Care Groups'],
  },
  {
    name: 'NTDs (Neglected Tropical Diseases)',
    projects: ['NTD Case Finding', 'Community Drug Administration', 'Morbidity Management'],
  },
  {
    name: 'Disabilities',
    projects: ['Inclusive Livelihoods', 'Assistive Devices Access', 'Disability Rights Advocacy'],
  },
  {
    name: 'Dermatology',
    projects: ['Skin Health Outreach', 'Referral Strengthening', 'Dermatology Training'],
  },
  {
    name: 'Mental Health',
    projects: ['Community Mental Health Project', 'Wellness Initiative', 'Psychosocial Support'],
  },
  {
    name: 'Gender',
    projects: ['Gender Inclusion Project', 'Women Empowerment Circles', 'Safeguarding Champions'],
  },
  {
    name: 'Research',
    projects: ['Operational Research Desk', 'Impact Evidence Project', 'Learning Agenda'],
  },
  {
    name: 'Stigma',
    projects: ['Anti-Stigma Campaign', 'Community Dialogue Project', 'Champions of Inclusion'],
  },
  {
    name: 'Tuberculosis',
    projects: ['TB Contact Tracing', 'Integrated Case Management', 'Community TB Awareness'],
  },
  {
    name: 'Communications',
    projects: ['Impact Storytelling', 'Digital Communications', 'Donor Visibility'],
  },
];

const DEPARTMENTS = [
  'Programs',
  'Finance',
  'Audit',
  'Human Resources',
  'Communications',
  'Administration',
  'Monitoring & Evaluation',
  'National Director Office',
  'Procurement',
  'Logistics',
  'ICT',
];

const emptyPermissions = (): PermissionMatrix =>
  Object.fromEntries(
    PERMISSION_MODULES.map((module) => [
      module,
      Object.fromEntries(PERMISSION_ACTIONS.map((action) => [action, false])) as Record<
        PermissionAction,
        boolean
      >,
    ])
  );

const grant = (modules: string[], actions: PermissionAction[]) => {
  const permissions = emptyPermissions();
  modules.forEach((module) => {
    actions.forEach((action) => {
      permissions[module][action] = true;
    });
  });
  return permissions;
};

const mergePermissions = (
  base: PermissionMatrix,
  modules: string[],
  actions: PermissionAction[]
) => {
  const next = structuredClone(base) as PermissionMatrix;
  modules.forEach((module) => {
    actions.forEach((action) => {
      next[module][action] = true;
    });
  });
  return next;
};

const allAccess = () => grant(PERMISSION_MODULES, PERMISSION_ACTIONS);

const defaultRoles = (): RoleDefinition[] => {
  const employee = mergePermissions(
    grant(PERMISSION_MODULES, ['view']),
    ['Timesheets', 'Leave', 'Requests', 'Reports'],
    ['create']
  );
  const supervisor = mergePermissions(employee, ['Timesheets', 'Leave'], ['approve']);
  const programOfficer = mergePermissions(employee, ['Requests', 'Reports'], ['create']);
  const programLead = mergePermissions(programOfficer, ['Requests', 'Reports'], ['approve']);

  return [
    {
      id: 'role-ess',
      name: 'Employee (ESS)',
      category: 'OTHER',
      description: 'Self-service staff role with basic view access and personal submissions.',
      permissions: employee,
      isApprovalRole: false,
      canSuperviseInterns: false,
      system: true,
    },
    {
      id: 'role-supervisor',
      name: 'Supervisor',
      category: 'OTHER',
      description: 'Employee role plus approvals for timesheets and leave.',
      permissions: supervisor,
      isApprovalRole: true,
      canSuperviseInterns: true,
      system: true,
    },
    {
      id: 'role-program-officer',
      name: 'Program Officer',
      category: 'PROGRAM',
      description: 'Program staff role for creating requests and reports.',
      permissions: programOfficer,
      isApprovalRole: false,
      canSuperviseInterns: false,
      system: true,
    },
    {
      id: 'role-program-lead',
      name: 'Program Lead',
      category: 'PROGRAM',
      description: 'Program leadership role for request and report approvals.',
      permissions: programLead,
      isApprovalRole: true,
      canSuperviseInterns: true,
      system: true,
    },
    {
      id: 'role-audit',
      name: 'Audit Officer',
      category: 'AUDIT',
      description: 'Full access to audit reviews, findings, and compliance workflows.',
      permissions: mergePermissions(employee, ['Audit'], PERMISSION_ACTIONS),
      isApprovalRole: true,
      canSuperviseInterns: false,
      system: true,
    },
    {
      id: 'role-finance',
      name: 'Finance Officer',
      category: 'FINANCE',
      description: 'Full access to finance workflows, budgets, and payment processing.',
      permissions: mergePermissions(employee, ['Finance'], PERMISSION_ACTIONS),
      isApprovalRole: true,
      canSuperviseInterns: false,
      system: true,
    },
    {
      id: 'role-hr-officer',
      name: 'HR Officer',
      category: 'HR',
      description: 'Operational HR access for staff records and onboarding support.',
      permissions: mergePermissions(employee, ['HR Admin', 'Recruitment', 'Onboarding'], ['view', 'create', 'edit']),
      isApprovalRole: false,
      canSuperviseInterns: true,
      system: true,
    },
    {
      id: 'role-hr-manager',
      name: 'HR Manager',
      category: 'HR',
      description: 'Full HR administration access.',
      permissions: mergePermissions(employee, ['HR Admin'], PERMISSION_ACTIONS),
      isApprovalRole: true,
      canSuperviseInterns: true,
      system: true,
    },
    {
      id: 'role-national-director',
      name: 'National Director',
      category: 'LEADERSHIP',
      description: 'Full platform access for executive oversight and final approvals.',
      permissions: allAccess(),
      isApprovalRole: true,
      canSuperviseInterns: true,
      system: true,
    },
    {
      id: 'role-admin',
      name: 'Admin / Global Admin',
      category: 'ADMIN',
      description: 'Super access for global system administration.',
      permissions: allAccess(),
      isApprovalRole: true,
      canSuperviseInterns: true,
      system: true,
    },
    {
      id: 'role-driver',
      name: 'Driver',
      category: 'SUPPORT_STAFF',
      description: 'Transport staff with basic self-service access.',
      permissions: mergePermissions(
        grant(['Dashboard', 'Attendance', 'Documents'], ['view']),
        ['Timesheets', 'Leave', 'Requests'],
        ['view', 'create']
      ),
      isApprovalRole: false,
      canSuperviseInterns: false,
      system: false,
    },
    {
      id: 'role-cleaner',
      name: 'Cleaner / Janitor',
      category: 'SUPPORT_STAFF',
      description: 'Facility staff with basic attendance and leave access.',
      permissions: mergePermissions(
        grant(['Dashboard', 'Attendance'], ['view']),
        ['Timesheets', 'Leave'],
        ['view', 'create']
      ),
      isApprovalRole: false,
      canSuperviseInterns: false,
      system: false,
    },
    {
      id: 'role-intern',
      name: 'Intern',
      category: 'INTERN',
      description: 'Temporary intern with supervised access to requests and reports.',
      permissions: mergePermissions(
        grant(['Dashboard', 'Attendance', 'Documents'], ['view']),
        ['Timesheets', 'Leave', 'Requests', 'Reports'],
        ['view', 'create']
      ),
      isApprovalRole: false,
      canSuperviseInterns: false,
      system: false,
    },
    {
      id: 'role-receptionist',
      name: 'Receptionist',
      category: 'SUPPORT_STAFF',
      description: 'Front desk staff with attendance view and visitor management.',
      permissions: mergePermissions(
        grant(['Dashboard', 'Attendance', 'Documents'], ['view']),
        ['Timesheets', 'Leave', 'Requests'],
        ['view', 'create']
      ),
      isApprovalRole: false,
      canSuperviseInterns: false,
      system: false,
    },
    {
      id: 'role-communications-officer',
      name: 'Communications Officer',
      category: 'ADMIN',
      description: 'Manages announcements, news, documents, and org communications.',
      permissions: mergePermissions(
        employee,
        ['Announcements', 'Documents', 'Goals'],
        PERMISSION_ACTIONS
      ),
      isApprovalRole: false,
      canSuperviseInterns: false,
      system: false,
    },
    {
      id: 'role-safeguarding-lead',
      name: 'Safeguarding Lead',
      category: 'PROGRAM',
      description: 'Receives and manages safeguarding reports.',
      permissions: mergePermissions(
        employee,
        ['Safeguarding'],
        PERMISSION_ACTIONS
      ),
      isApprovalRole: false,
      canSuperviseInterns: false,
      system: false,
    },
  ];
};

const defaultStaffForm = (): StaffForm => ({
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  designation: '',
  station: '',
  dateOfEmployment: '',
  profilePhoto: '',
  roles: ['Employee (ESS)'],
  thematicProjects: {},
  departmentHead: false,
  department: 'Programs',
  isSafeguardingLead: false,
  // Intern-specific fields
  supervisorId: '',
  internshipStart: '',
  internshipEnd: '',
  internshipType: 'SIWES',
  departmentUnit: '',
});

const staffFromSeed = (user: User): StaffUser => ({
  ...user,
  email: `${user.username}@tlmn.org`,
  phone: '',
  designation: user.userRoles.includes('Admin') ? 'System Administrator' : 'Staff',
  station: 'Abuja',
  dateOfEmployment: '',
  thematics: user.region ? [user.region] : [],
  thematicProjects: {},
  departmentHead: false,
  forcePasswordChange: false,
  isSafeguardingLead: false,
  // Intern-specific fields
  isIntern: user.userRoles.includes('Intern'),
  supervisorId: undefined,
  supervisorName: undefined,
  internshipStart: undefined,
  internshipEnd: undefined,
  internshipType: undefined,
  departmentUnit: undefined,
});

const generatePassword = () => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789';
  return Array.from({ length: 8 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
};

const usernameFromName = (firstName: string, lastName: string) =>
  `${firstName}.${lastName}`.toLowerCase().replace(/[^a-z0-9._-]/g, '').replace(/\.+/g, '.');

const selectedThematics = (thematicProjects: Record<string, string[]>) =>
  Object.entries(thematicProjects)
    .filter(([, projects]) => projects.length > 0)
    .map(([thematic]) => thematic);

const loadJson = <T,>(key: string, fallback: T): T => {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
};

export function HRAdministration() {
  const appName = useBrandingStore((s) => s.config.branding.appName);
  const [activeTab, setActiveTab] = useState('Users');
  const [jobSubTab, setJobSubTab] = useState('Manage Job Titles');
  const [orgSubTab, setOrgSubTab] = useState('General Information');
  const [search, setSearch] = useState('');
  
  // Fix: Clear invalid localStorage data and use defaults
  const [staffUsers, setStaffUsers] = useState<StaffUser[]>(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_USERS);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          return parsed;
        }
      }
    } catch (e) {
      // Ignore invalid data
    }
    return seedUsers.map(staffFromSeed);
  });
  const [roles, setRoles] = useState<RoleDefinition[]>(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_ROLES);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          return parsed;
        }
      }
    } catch (e) {
      // Ignore invalid data
    }
    return defaultRoles();
  });
  const [employmentStatuses] = useState<EmploymentStatus[]>(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_EMPLOYMENT_STATUSES);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          return parsed;
        }
      }
    } catch (e) {
      // Ignore invalid data
    }
    return DEFAULT_EMPLOYMENT_STATUSES;
  });
  const [jobCategories] = useState<JobCategory[]>(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_JOB_CATEGORIES);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          return parsed;
        }
      }
    } catch (e) {
      // Ignore invalid data
    }
    return DEFAULT_JOB_CATEGORIES;
  });
  const [salaryComponents] = useState<SalaryComponent[]>(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_SALARY_COMPONENTS);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          return parsed;
        }
      }
    } catch (e) {
      // Ignore invalid data
    }
    return DEFAULT_SALARY_COMPONENTS;
  });
  const [locations] = useState<Location[]>(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_LOCATIONS);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          return parsed;
        }
      }
    } catch (e) {
      // Ignore invalid data
    }
    return [
      { id: 'loc-1', name: 'National Office', type: 'HQ', address: '', city: 'Abuja', state: 'FCT', country: 'Nigeria', phone: '+234 801 234 5678' },
      { id: 'loc-2', name: 'Kano Field Office', type: 'Field Office', address: '', city: 'Kano', state: 'Kano', country: 'Nigeria', phone: '+234 802 345 6789' },
    ];
  });
  const [costCenters] = useState<CostCenter[]>(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_COST_CENTERS);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          return parsed;
        }
      }
    } catch (e) {
      // Ignore invalid data
    }
    return DEFAULT_COST_CENTERS;
  });
  const [announcements, setAnnouncements] = useState<Announcement[]>(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_ANNOUNCEMENTS);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          return parsed;
        }
      }
    } catch (e) {
      // Ignore invalid data
    }
    return [];
  });
  const [configuration, setConfiguration] = useState<HRConfiguration>(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_CONFIGURATION);
      if (raw) {
        return JSON.parse(raw);
      }
    } catch (e) {
      // Ignore invalid data
    }
    return {
      leaveTypes: [
        { name: 'Annual', days: 21, carryOver: true, maxCarryOver: 10, requiresMedical: false },
        { name: 'Sick', days: 14, carryOver: false, requiresMedical: true },
        { name: 'Maternity', days: 90, carryOver: false, requiresMedical: false },
        { name: 'Paternity', days: 14, carryOver: false, requiresMedical: false },
        { name: 'Emergency', days: 7, carryOver: false, requiresMedical: false },
        { name: 'Study', days: 30, carryOver: false, requiresMedical: false },
        { name: 'Unpaid', days: 0, carryOver: false, requiresMedical: false },
      ],
      timesheet: {
        submissionDeadline: 'Every Friday',
        approvalRequired: true,
        overtimeTracking: false,
      },
      notifications: {
        newRequestSubmitted: true,
        requestApproved: true,
        requestRejected: true,
        leaveApproved: true,
        attendanceAlert: true,
        newAnnouncement: true,
      },
      system: {
        dateFormat: 'DD/MM/YYYY',
        currency: 'NGN',
        timezone: 'Africa/Lagos',
        financialYearStart: 'January',
        ndApprovalThreshold: 500000,
      },
    };
  });
  const [staffDrawerOpen, setStaffDrawerOpen] = useState(false);
  const safeguardingLeadId = useSafeguardingStore((state) => state.safeguardingLeadId);
  const setSafeguardingLead = useSafeguardingStore((state) => state.setLead);
  const [staffStep, setStaffStep] = useState(1);
  const [staffForm, setStaffForm] = useState<StaffForm>(() => defaultStaffForm());
  const [expandedThematics, setExpandedThematics] = useState<Record<string, boolean>>({
    Leprosy: true,
  });
  const [createdCredential, setCreatedCredential] = useState<{
    username: string;
    password: string;
    email: string;
  } | null>(null);
  const [roleModalOpen, setRoleModalOpen] = useState(false);
  const [editingRoleId, setEditingRoleId] = useState<string | null>(null);
  const [deleteRoleModalOpen, setDeleteRoleModalOpen] = useState(false);
  const [roleToDelete, setRoleToDelete] = useState<RoleDefinition | null>(null);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');
  const [roleForm, setRoleForm] = useState<RoleDefinition>({
    id: '',
    name: '',
    category: 'OTHER',
    description: '',
    permissions: emptyPermissions(),
    isApprovalRole: false,
    canSuperviseInterns: false,
  });
  const [jobModalOpen, setJobModalOpen] = useState(false);
  const [editingJobId, setEditingJobId] = useState<string | null>(null);
  const [jobForm, setJobForm] = useState<any>({
    id: '',
    title: '',
    description: '',
    payGrade: '',
    specification: '',
    jobDescription: '',
    requiredQualifications: '',
    keyResponsibilities: '',
  });
  const [payGradeModalOpen, setPayGradeModalOpen] = useState(false);
  const [editingPayGradeId, setEditingPayGradeId] = useState<string | null>(null);
  const [payGradeForm, setPayGradeForm] = useState<any>({
    id: '',
    name: '',
    level: '',
    currency: 'NGN',
    minSalary: '',
    maxSalary: '',
  });
  const [employmentStatusModalOpen, setEmploymentStatusModalOpen] = useState(false);
  const [editingEmploymentStatusId, setEditingEmploymentStatusId] = useState<string | null>(null);
  const [employmentStatusForm, setEmploymentStatusForm] = useState<any>({
    id: '',
    name: '',
    description: '',
  });
  const [jobCategoryModalOpen, setJobCategoryModalOpen] = useState(false);
  const [editingJobCategoryId, setEditingJobCategoryId] = useState<string | null>(null);
  const [jobCategoryForm, setJobCategoryForm] = useState<any>({
    id: '',
    name: '',
    description: '',
  });
  const [salaryComponentModalOpen, setSalaryComponentModalOpen] = useState(false);
  const [editingSalaryComponentId, setEditingSalaryComponentId] = useState<string | null>(null);
  const [salaryComponentForm, setSalaryComponentForm] = useState<any>({
    id: '',
    name: '',
    type: 'Fixed',
    description: '',
    defaultAmount: '',
    defaultPercentage: '',
  });
  const [locationModalOpen, setLocationModalOpen] = useState(false);
  const [editingLocationId, setEditingLocationId] = useState<string | null>(null);
  const [locationForm, setLocationForm] = useState<any>({
    id: '',
    name: '',
    type: 'Field Office',
    address: '',
    city: '',
    state: '',
    country: 'Nigeria',
    phone: '',
    email: '',
    managerId: '',
  });
  const [costCenterModalOpen, setCostCenterModalOpen] = useState(false);
  const [editingCostCenterId, setEditingCostCenterId] = useState<string | null>(null);
  const [costCenterForm, setCostCenterForm] = useState<any>({
    id: '',
    name: '',
    code: '',
    budget: '',
    department: '',
  });
  const [announcementModalOpen, setAnnouncementModalOpen] = useState(false);
  const [editingAnnouncementId, setEditingAnnouncementId] = useState<string | null>(null);
  const [announcementForm, setAnnouncementForm] = useState<any>({
    id: '',
    title: '',
    content: '',
    visibility: 'All Staff',
  });

  const tabs = ['Users', 'Manage User Roles', 'Job', 'Organization', 'Announcements', 'Configuration'];
  const jobSubTabs = [
    'Manage Salary Components',
    'Manage Job Titles',
    'Manage Pay Grades',
    'Manage Employment Status',
    'Manage Job Categories',
  ];
  const orgSubTabs = ['General Information', 'Locations', 'Structure', 'Cost Centers'];

  useEffect(() => {
    window.localStorage.setItem(STORAGE_USERS, JSON.stringify(staffUsers));
  }, [staffUsers]);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_ROLES, JSON.stringify(roles));
  }, [roles]);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_EMPLOYMENT_STATUSES, JSON.stringify(employmentStatuses));
  }, [employmentStatuses]);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_JOB_CATEGORIES, JSON.stringify(jobCategories));
  }, [jobCategories]);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_SALARY_COMPONENTS, JSON.stringify(salaryComponents));
  }, [salaryComponents]);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_LOCATIONS, JSON.stringify(locations));
  }, [locations]);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_COST_CENTERS, JSON.stringify(costCenters));
  }, [costCenters]);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_ANNOUNCEMENTS, JSON.stringify(announcements));
  }, [announcements]);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_CONFIGURATION, JSON.stringify(configuration));
  }, [configuration]);

  const filteredUsers = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return staffUsers;
    return staffUsers.filter((user) =>
      [user.username, user.employeeName, user.email, user.userRoles.join(' '), user.region]
        .join(' ')
        .toLowerCase()
        .includes(query)
    );
  }, [search, staffUsers]);

  const assignedUserCount = (roleName: string) =>
    staffUsers.filter((user) => user.userRoles.includes(roleName)).length;

  const updateStaffForm = (partial: Partial<StaffForm>) => {
    setStaffForm((current) => ({ ...current, ...partial }));
  };

  const toggleStaffRole = (roleName: string) => {
    setStaffForm((current) => {
      const roles = current.roles.includes(roleName)
        ? current.roles.filter((role) => role !== roleName)
        : [...current.roles, roleName];
      return { ...current, roles: roles.length ? roles : ['Employee (ESS)'] };
    });
  };

  const toggleThematicProject = (thematic: string, project: string) => {
    setStaffForm((current) => {
      const currentProjects = current.thematicProjects[thematic] ?? [];
      const nextProjects = currentProjects.includes(project)
        ? currentProjects.filter((item) => item !== project)
        : [...currentProjects, project];
      return {
        ...current,
        thematicProjects: {
          ...current.thematicProjects,
          [thematic]: nextProjects,
        },
      };
    });
  };

  const openAddStaff = () => {
    setStaffForm(defaultStaffForm());
    setStaffStep(1);
    setCreatedCredential(null);
    setStaffDrawerOpen(true);
  };

  const createStaff = () => {
    const password = generatePassword();
    const username = usernameFromName(staffForm.firstName, staffForm.lastName);
    const thematics = selectedThematics(staffForm.thematicProjects);
    const isIntern = staffForm.roles.includes('Intern');
    const currentLead = [...staffUsers, ...loadJson<Array<DemoUser & { password: string }>>(LOCAL_AUTH_ACCOUNTS_KEY, [])]
      .find((user) => user.id === safeguardingLeadId || ('isSafeguardingLead' in user && user.isSafeguardingLead));
    if (staffForm.isSafeguardingLead && currentLead) {
      const ok = window.confirm(`This will replace ${'employeeName' in currentLead ? currentLead.employeeName : currentLead.name} as Safeguarding Lead. Continue?`);
      if (!ok) return;
    }
    const supervisor = staffUsers.find(u => u.id === staffForm.supervisorId);
    const newStaff: StaffUser = {
      id: `staff-${Date.now()}`,
      username,
      userRoles: staffForm.roles,
      employeeName: `${staffForm.firstName} ${staffForm.lastName}`.trim(),
      status: 'Enabled',
      region: staffForm.departmentHead ? `${staffForm.department} Head` : thematics.join(', '),
      email: staffForm.email,
      phone: staffForm.phone,
      designation: staffForm.designation,
      station: staffForm.station,
      dateOfEmployment: staffForm.dateOfEmployment,
      profilePhoto: staffForm.profilePhoto,
      thematics,
      thematicProjects: staffForm.thematicProjects,
      departmentHead: staffForm.departmentHead,
      department: staffForm.department,
      forcePasswordChange: true,
      temporaryPassword: password,
      isSafeguardingLead: staffForm.isSafeguardingLead,
      // Intern fields
      isIntern,
      supervisorId: staffForm.supervisorId,
      supervisorName: supervisor?.employeeName,
      internshipStart: staffForm.internshipStart,
      internshipEnd: staffForm.internshipEnd,
      internshipType: staffForm.internshipType,
      departmentUnit: staffForm.departmentUnit,
    };

    const outbox = loadJson<Array<Record<string, string>>>(STORAGE_OUTBOX, []);
    window.localStorage.setItem(
      STORAGE_OUTBOX,
      JSON.stringify([
        ...outbox,
        {
          to: staffForm.email,
          subject: 'Your TLMN DOHRMP account credentials',
          body: `Login: ${window.location.origin}/login\nUsername: ${username}\nTemporary password: ${password}`,
          createdAt: new Date().toISOString(),
        },
      ])
    );

    const authAccounts = loadJson<Array<DemoUser & { password: string }>>(LOCAL_AUTH_ACCOUNTS_KEY, []);
    const authUser: DemoUser & { password: string } = {
      id: newStaff.id,
      employeeId: newStaff.id.toUpperCase(),
      name: newStaff.employeeName,
      username,
      email: staffForm.email,
      role: (staffForm.roles[0] || 'Employee (ESS)') as UserRole,
      department: staffForm.department || 'Programs',
      thematic: thematics,
      thematics,
      assignedProjects: Object.values(staffForm.thematicProjects).flat(),
      designation: staffForm.designation,
      station: staffForm.station,
      supervisor: supervisor?.employeeName || '',
      supervisorId: staffForm.supervisorId,
      avatar: staffForm.profilePhoto || `https://i.pravatar.cc/150?u=${username}`,
      mustChangePassword: true,
      isFirstLogin: true,
      status: 'Active',
      isSafeguardingLead: staffForm.isSafeguardingLead,
      // Intern-specific fields
      isIntern: isIntern,
      internshipStart: staffForm.internshipStart,
      internshipEnd: staffForm.internshipEnd,
      internshipType: staffForm.internshipType as 'SIWES' | 'Academic' | 'Volunteer' | 'Contract',
      internDepartment: staffForm.departmentUnit,
      internStatus: isIntern ? 'Active' : undefined,
      password,
    };
    const nextAuthAccounts = [authUser, ...authAccounts.filter((account) => account.username !== username)].map((account) => ({
      ...account,
      isSafeguardingLead: staffForm.isSafeguardingLead ? account.username === username : account.isSafeguardingLead,
    }));
    window.localStorage.setItem(
      LOCAL_AUTH_ACCOUNTS_KEY,
      JSON.stringify(nextAuthAccounts)
    );
    if (staffForm.isSafeguardingLead) {
      setSafeguardingLead(authUser.id);
      setStaffUsers((current) => current.map((user) => ({ ...user, isSafeguardingLead: false })));
    }

    setStaffUsers((current) => [newStaff, ...current]);
    setCreatedCredential({ username, password, email: staffForm.email });
    toast.success('Staff account created and email queued');
  };

  const openAddRole = () => {
    setEditingRoleId(null);
    setRoleForm({
      id: '',
      name: '',
      category: 'OTHER',
      description: '',
      permissions: emptyPermissions(),
      isApprovalRole: false,
      canSuperviseInterns: false,
    });
    setRoleModalOpen(true);
  };

  const openEditRole = (role: RoleDefinition) => {
    setEditingRoleId(role.id);
    setRoleForm(structuredClone(role) as RoleDefinition);
    setRoleModalOpen(true);
  };

  const saveRole = () => {
    if (!roleForm.name.trim()) {
      toast.error('Role name is required');
      return;
    }
    if (editingRoleId) {
      setRoles((current) =>
        current.map((role) => (role.id === editingRoleId ? { ...roleForm, id: editingRoleId } : role))
      );
      toast.success('Role updated');
    } else {
      setRoles((current) => [
        ...current,
        { ...roleForm, id: `role-${Date.now()}`, name: roleForm.name.trim() },
      ]);
      toast.success('Role created');
    }
    setRoleModalOpen(false);
  };

  const openDeleteRoleModal = (role: RoleDefinition) => {
    if (role.system) {
      toast.error('Cannot delete a system role');
      return;
    }
    setRoleToDelete(role);
    setDeleteConfirmText('');
    setDeleteRoleModalOpen(true);
  };

  const confirmDeleteRole = () => {
    if (!roleToDelete || deleteConfirmText !== 'DELETE') return;
    
    // Reassign users to Employee (ESS)
    setStaffUsers((current) =>
      current.map((user) => ({
        ...user,
        userRoles: user.userRoles.includes(roleToDelete.name)
          ? ['Employee (ESS)']
          : user.userRoles,
      }))
    );
    setRoles((current) => current.filter((item) => item.id !== roleToDelete.id));
    setDeleteRoleModalOpen(false);
    setRoleToDelete(null);
    setDeleteConfirmText('');
    toast.success('Role deleted');
  };

  const togglePermission = (module: string, action: PermissionAction) => {
    setRoleForm((current) => ({
      ...current,
      permissions: {
        ...current.permissions,
        [module]: {
          ...current.permissions[module],
          [action]: !current.permissions[module][action],
        },
      },
    }));
  };

  const renderStep = () => {
    if (createdCredential) {
      return (
        <div className="space-y-4">
          <div className="rounded-xl border border-[#247833]/20 bg-[#247833]/5 p-4">
            <h3 className="font-semibold text-[#247833]">Staff account created</h3>
            <p className="mt-1 text-sm text-gray-600">
              Credentials were generated, password change is required on first login, and an email was queued.
            </p>
          </div>
          <div className="grid gap-3 rounded-xl border border-gray-200 bg-white p-4 text-sm">
            <div>
              <p className="text-gray-500">Email</p>
              <p className="font-medium">{createdCredential.email}</p>
            </div>
            <div>
              <p className="text-gray-500">Username</p>
              <p className="font-medium">{createdCredential.username}</p>
            </div>
            <div>
              <p className="text-gray-500">Temporary Password</p>
              <div className="mt-1 flex items-center gap-2">
                <code className="rounded bg-gray-100 px-2 py-1 font-mono text-sm">
                  {createdCredential.password}
                </code>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    navigator.clipboard?.writeText(createdCredential.password);
                    toast.success('Temporary password copied');
                  }}
                >
                  <Copy className="h-4 w-4" />
                  Copy
                </Button>
              </div>
            </div>
          </div>
        </div>
      );
    }

    if (staffStep === 1) {
      return (
        <div className="grid gap-4 md:grid-cols-2">
          {[
            ['First Name', 'firstName'],
            ['Last Name', 'lastName'],
            ['Email', 'email'],
            ['Phone Number', 'phone'],
            ['Designation', 'designation'],
            ['Station/Location', 'station'],
            ['Date of Employment', 'dateOfEmployment'],
            ['Profile Photo URL (optional)', 'profilePhoto'],
          ].map(([label, key]) => (
            <label key={key} className="space-y-1 text-sm">
              <span className="font-medium text-gray-700">{label}</span>
              <input
                type={key === 'dateOfEmployment' ? 'date' : key === 'email' ? 'email' : 'text'}
                value={staffForm[key as keyof StaffForm] as string}
                onChange={(event) => updateStaffForm({ [key]: event.target.value } as Partial<StaffForm>)}
                className="h-10 w-full rounded-lg border border-gray-200 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#82154F]/20"
              />
            </label>
          ))}
        </div>
      );
    }

    if (staffStep === 2) {
      const isIntern = staffForm.roles.includes('Intern');
      const possibleSupervisors = staffUsers.filter(user => 
        user.userRoles.some(role => 
          ['Supervisor', 'Program Lead', 'HR Manager', 'Finance Officer', 'Audit Officer'].includes(role) ||
          roles.find(r => r.name === role)?.canSuperviseInterns
        )
      );

      return (
        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            {SYSTEM_ROLES.map((role) => (
              <label key={role} className="flex items-center gap-3 rounded-lg border border-gray-200 bg-white p-3 text-sm">
                <Checkbox checked={staffForm.roles.includes(role)} onCheckedChange={() => toggleStaffRole(role)} />
                <span>{role}</span>
              </label>
            ))}
          </div>
          <label className="flex items-start gap-3 rounded-xl border border-[#E1332A]/20 bg-[#E1332A]/5 p-4 text-sm">
            <Checkbox
              checked={staffForm.isSafeguardingLead}
              onCheckedChange={(checked) => updateStaffForm({ isSafeguardingLead: checked === true })}
            />
            <span>
              <span className="block font-semibold text-[#991B1B]">Assign as Safeguarding Lead</span>
              <span className="text-gray-600">Only one active Safeguarding Lead can receive confidential reports at a time.</span>
            </span>
          </label>

          {isIntern && (
            <div className="space-y-4 rounded-xl border border-gray-200 bg-white p-4">
              <h3 className="font-semibold text-gray-900">Intern Details</h3>
              
              <div className="grid gap-4 md:grid-cols-2">
                <label className="space-y-1 text-sm">
                  <span className="font-medium text-gray-700">Assign Supervisor *</span>
                  <select
                    value={staffForm.supervisorId}
                    onChange={(e) => updateStaffForm({ supervisorId: e.target.value })}
                    className="h-10 w-full rounded-lg border border-gray-200 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#82154F]/20"
                  >
                    <option value="">Select a supervisor</option>
                    {possibleSupervisors.map((supervisor) => (
                      <option key={supervisor.id} value={supervisor.id}>
                        {supervisor.employeeName}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="space-y-1 text-sm">
                  <span className="font-medium text-gray-700">Department / Unit</span>
                  <input
                    type="text"
                    value={staffForm.departmentUnit}
                    onChange={(e) => updateStaffForm({ departmentUnit: e.target.value })}
                    className="h-10 w-full rounded-lg border border-gray-200 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#82154F]/20"
                    placeholder="e.g., Programs Department"
                  />
                </label>

                <label className="space-y-1 text-sm">
                  <span className="font-medium text-gray-700">Internship Start Date *</span>
                  <input
                    type="date"
                    value={staffForm.internshipStart}
                    onChange={(e) => updateStaffForm({ internshipStart: e.target.value })}
                    className="h-10 w-full rounded-lg border border-gray-200 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#82154F]/20"
                  />
                </label>

                <label className="space-y-1 text-sm">
                  <span className="font-medium text-gray-700">Internship End Date *</span>
                  <input
                    type="date"
                    value={staffForm.internshipEnd}
                    onChange={(e) => updateStaffForm({ internshipEnd: e.target.value })}
                    className="h-10 w-full rounded-lg border border-gray-200 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#82154F]/20"
                  />
                </label>

                <label className="space-y-1 text-sm">
                  <span className="font-medium text-gray-700">Internship Type *</span>
                  <select
                    value={staffForm.internshipType}
                    onChange={(e) => updateStaffForm({ internshipType: e.target.value })}
                    className="h-10 w-full rounded-lg border border-gray-200 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#82154F]/20"
                  >
                    <option value="SIWES">SIWES</option>
                    <option value="Academic">Academic</option>
                    <option value="Volunteer">Volunteer</option>
                    <option value="Contract">Contract</option>
                  </select>
                </label>
              </div>
            </div>
          )}
        </div>
      );
    }

    if (staffStep === 3) {
      return (
        <div className="space-y-4">
          <div className="rounded-xl border border-gray-200 bg-white p-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="font-medium">Department Head</p>
                <p className="text-sm text-gray-500">Use this when assigning a department head such as Programs, Finance, Audit, or HR.</p>
              </div>
              <Checkbox
                checked={staffForm.departmentHead}
                onCheckedChange={(checked) => updateStaffForm({ departmentHead: checked === true })}
              />
            </div>
            {staffForm.departmentHead && (
              <select
                value={staffForm.department}
                onChange={(event) => updateStaffForm({ department: event.target.value })}
                className="mt-3 h-10 w-full rounded-lg border border-gray-200 px-3 text-sm"
              >
                {DEPARTMENTS.map((department) => (
                  <option key={department}>{department}</option>
                ))}
              </select>
            )}
          </div>

          {!staffForm.departmentHead && (
            <div className="space-y-3">
              {TLMN_THEMATICS.map((thematic) => (
                <div key={thematic.name} className="rounded-xl border border-gray-200 bg-white">
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedThematics((current) => ({
                        ...current,
                        [thematic.name]: !current[thematic.name],
                      }))
                    }
                    className="flex w-full items-center justify-between px-4 py-3 text-left text-sm font-semibold"
                  >
                    <span>{thematic.name}</span>
                    <span className="text-xs text-gray-500">
                      {(staffForm.thematicProjects[thematic.name] ?? []).length} selected
                    </span>
                  </button>
                  {expandedThematics[thematic.name] && (
                    <div className="grid gap-2 border-t border-gray-100 p-3 sm:grid-cols-2">
                      {thematic.projects.map((project) => (
                        <label key={project} className="flex items-center gap-2 rounded-lg bg-gray-50 p-2 text-sm">
                          <Checkbox
                            checked={(staffForm.thematicProjects[thematic.name] ?? []).includes(project)}
                            onCheckedChange={() => toggleThematicProject(thematic.name, project)}
                          />
                          <span>{project}</span>
                        </label>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      );
    }

    return (
      <div className="space-y-4">
        <div className="grid gap-4 rounded-xl border border-gray-200 bg-white p-4 text-sm md:grid-cols-2">
          <Summary label="Name" value={`${staffForm.firstName} ${staffForm.lastName}`} />
          <Summary label="Email" value={staffForm.email} />
          <Summary label="Phone" value={staffForm.phone || '-'} />
          <Summary label="Designation" value={staffForm.designation || '-'} />
          <Summary label="Station" value={staffForm.station || '-'} />
          <Summary label="Date of Employment" value={staffForm.dateOfEmployment || '-'} />
          <Summary label="Roles" value={staffForm.roles.join(', ')} />
          <Summary label="Safeguarding Lead" value={staffForm.isSafeguardingLead ? 'Yes' : 'No'} />
          <Summary
            label="Regions/Thematics"
            value={
              staffForm.departmentHead
                ? `${staffForm.department} Head`
                : selectedThematics(staffForm.thematicProjects).join(', ') || '-'
            }
          />
        </div>
        <div className="rounded-xl border border-[#82154F]/15 bg-[#82154F]/5 p-4 text-sm text-gray-700">
          On confirm, the system will create a staff record, generate a temporary password, queue the credential email,
          and force password change on first login.
        </div>
      </div>
    );
  };

  return (
    <HrPageShell title="HR Administration" breadcrumbs={[{ label: 'HR Administration' }]}>
      <div>
        <div className="bg-glass/40 border-b border-border/40 backdrop-blur-sm px-4">
          <div className="flex items-center gap-1 overflow-x-auto">
            {tabs.map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={cn(
                  'px-4 py-2.5 text-sm font-medium whitespace-nowrap transition-colors',
                  activeTab === tab
                    ? 'text-brand-primary border-b-2 border-brand-primary'
                    : 'text-gray-600 hover:text-gray-900'
                )}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        <div className="p-6">
          {activeTab === 'Users' && (
            <div>
              <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    className="h-10 w-full rounded-lg border border-gray-200 bg-white pl-9 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-[#82154F]/20 md:w-72"
                  />
                </div>
                <Button onClick={openAddStaff} className="rounded-full bg-[#247833] text-white hover:bg-[#1F682C]">
                  <Plus className="h-4 w-4" />
                  Add
                </Button>
              </div>
              <div className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[900px]">
                    <thead className="bg-gray-50">
                      <tr className="border-b border-gray-200">
                        <TableHead>Username</TableHead>
                        <TableHead>User Role(s)</TableHead>
                        <TableHead>Employee Name</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Regions/Thematic</TableHead>
                        <TableHead>Actions</TableHead>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {filteredUsers.map((user) => (
                        <tr key={user.id} className="group hover:bg-gray-50">
                          <td className="px-4 py-3 text-sm text-gray-700">{user.username}</td>
                          <td className="px-4 py-3 text-sm text-gray-600">{user.userRoles.join(', ')}</td>
                          <td className="px-4 py-3 text-sm text-gray-700">{user.employeeName}</td>
                          <td className="px-4 py-3">
                            <span className="rounded-full bg-[#247833]/10 px-2 py-0.5 text-xs font-medium text-[#247833]">
                              {user.status}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-600">{user.region || '-'}</td>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-1 opacity-100 transition-opacity md:opacity-0 md:group-hover:opacity-100">
                              <button className="rounded p-1 hover:bg-gray-100" aria-label="View user">
                                <Eye className="h-4 w-4 text-gray-500" />
                              </button>
                              <button className="rounded p-1 hover:bg-gray-100" aria-label="Email user">
                                <Mail className="h-4 w-4 text-[#00578A]" />
                              </button>
                              <button
                                className="rounded p-1 hover:bg-gray-100"
                                aria-label="Disable user"
                                onClick={() =>
                                  setStaffUsers((current) =>
                                    current.map((item) =>
                                      item.id === user.id
                                        ? { ...item, status: item.status === 'Enabled' ? 'Disabled' : 'Enabled' }
                                        : item
                                    )
                                  )
                                }
                              >
                                <Trash2 className="h-4 w-4 text-[#E1332A]" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'Manage User Roles' && (
            <div>
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-semibold text-gray-900">Manage User Roles</h2>
                  <p className="text-sm text-gray-500">Configure permissions by module and approval responsibility.</p>
                </div>
                <Button onClick={openAddRole} className="rounded-full bg-[#247833] text-white hover:bg-[#1F682C]">
                  <Plus className="h-4 w-4" />
                  Add Role
                </Button>
              </div>
              <div className="overflow-x-auto rounded-xl border border-gray-100 bg-white shadow-sm">
                <table className="w-full min-w-[760px]">
                  <thead className="bg-gray-50">
                    <tr className="border-b border-gray-200">
                      <TableHead>Role Name</TableHead>
                      <TableHead>Description</TableHead>
                      <TableHead>Assigned Users</TableHead>
                      <TableHead>Actions</TableHead>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {roles.map((role) => (
                      <tr key={role.id} className="hover:bg-gray-50">
                        <td className="px-4 py-3 text-sm font-medium text-gray-900 flex items-center gap-2">
                          {role.system && <svg className="w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                          </svg>}
                          {role.name}
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-600">
                          {role.system && <span className="text-xs text-gray-400 mr-2">System role — limited editing</span>}
                          {role.description}
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-700">{assignedUserCount(role.name)}</td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-1">
                            <button className="rounded p-1 hover:bg-gray-100" onClick={() => openEditRole(role)}>
                              <Pencil className="h-4 w-4 text-gray-500" />
                            </button>
                            {!role.system && (
                              <button className="rounded p-1 hover:bg-gray-100" onClick={() => openDeleteRoleModal(role)}>
                                <Trash2 className="h-4 w-4 text-[#E1332A]" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'Job' && (
        <LegacyJobTab
          jobSubTabs={jobSubTabs}
          jobSubTab={jobSubTab}
          setJobSubTab={setJobSubTab}
          jobTitles={jobTitles}
          payGrades={payGrades}
          employmentStatuses={employmentStatuses}
          jobCategories={jobCategories}
          salaryComponents={salaryComponents}
          jobModalOpen={jobModalOpen}
          setJobModalOpen={setJobModalOpen}
          jobForm={jobForm}
          setJobForm={setJobForm}
          editingJobId={editingJobId}
          setEditingJobId={setEditingJobId}
          payGradeModalOpen={payGradeModalOpen}
          setPayGradeModalOpen={setPayGradeModalOpen}
          payGradeForm={payGradeForm}
          setPayGradeForm={setPayGradeForm}
          editingPayGradeId={editingPayGradeId}
          setEditingPayGradeId={setEditingPayGradeId}
          employmentStatusModalOpen={employmentStatusModalOpen}
          setEmploymentStatusModalOpen={setEmploymentStatusModalOpen}
          employmentStatusForm={employmentStatusForm}
          setEmploymentStatusForm={setEmploymentStatusForm}
          editingEmploymentStatusId={editingEmploymentStatusId}
          setEditingEmploymentStatusId={setEditingEmploymentStatusId}
          jobCategoryModalOpen={jobCategoryModalOpen}
          setJobCategoryModalOpen={setJobCategoryModalOpen}
          jobCategoryForm={jobCategoryForm}
          setJobCategoryForm={setJobCategoryForm}
          editingJobCategoryId={editingJobCategoryId}
          setEditingJobCategoryId={setEditingJobCategoryId}
          salaryComponentModalOpen={salaryComponentModalOpen}
          setSalaryComponentModalOpen={setSalaryComponentModalOpen}
          salaryComponentForm={salaryComponentForm}
          setSalaryComponentForm={setSalaryComponentForm}
          editingSalaryComponentId={editingSalaryComponentId}
          setEditingSalaryComponentId={setEditingSalaryComponentId}
          staffUsers={staffUsers}
        />
      )}

      {activeTab === 'Organization' && (
        <LegacyOrganizationTab
          appName={appName}
          orgSubTabs={orgSubTabs}
          orgSubTab={orgSubTab}
          setOrgSubTab={setOrgSubTab}
          locations={locations}
          costCenters={costCenters}
          locationModalOpen={locationModalOpen}
          setLocationModalOpen={setLocationModalOpen}
          locationForm={locationForm}
          setLocationForm={setLocationForm}
          editingLocationId={editingLocationId}
          setEditingLocationId={setEditingLocationId}
          costCenterModalOpen={costCenterModalOpen}
          setCostCenterModalOpen={setCostCenterModalOpen}
          costCenterForm={costCenterForm}
          setCostCenterForm={setCostCenterForm}
          editingCostCenterId={editingCostCenterId}
          setEditingCostCenterId={setEditingCostCenterId}
          staffUsers={staffUsers}
        />
      )}

      {activeTab === 'Announcements' && (
        <div>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">Announcements</h2>
            <Button onClick={() => {
              setAnnouncementForm({ id: '', title: '', content: '', visibility: 'All Staff' });
              setEditingAnnouncementId(null);
              setAnnouncementModalOpen(true);
            }} className="rounded-full bg-[#247833] text-white hover:bg-[#1F682C]">
              <Plus className="h-4 w-4" />
              Create
            </Button>
          </div>
          <div className="space-y-4">
            {announcements.map((announcement) => (
              <div key={announcement.id} className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">{announcement.title}</h3>
                    <p className="text-sm text-gray-500">{new Date(announcement.createdAt).toLocaleString()} • {announcement.visibility}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button className="rounded p-1 hover:bg-gray-100" onClick={() => {
                      setAnnouncementForm(announcement);
                      setEditingAnnouncementId(announcement.id);
                      setAnnouncementModalOpen(true);
                    }}>
                      <Pencil className="h-4 w-4 text-gray-500" />
                    </button>
                    <button className="rounded p-1 hover:bg-gray-100" onClick={() => {
                      setAnnouncements(prev => prev.filter(a => a.id !== announcement.id));
                    }}>
                      <Trash2 className="h-4 w-4 text-[#E1332A]" />
                    </button>
                  </div>
                </div>
                <p className="mt-3 text-gray-700">{announcement.content}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'Configuration' && (
        <div className="space-y-8">
          <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
            <h3 className="mb-4 text-lg font-semibold text-gray-900">Leave Configuration</h3>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px]">
                <thead className="bg-gray-50">
                  <tr className="border-b border-gray-200">
                    <TableHead>Leave Type</TableHead>
                    <TableHead>Days Entitlement</TableHead>
                    <TableHead>Carry Over</TableHead>
                    <TableHead>Max Carry Over Days</TableHead>
                    <TableHead>Requires Medical</TableHead>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {configuration.leaveTypes.map((leaveType: any, index: number) => (
                    <tr key={leaveType.name} className="hover:bg-gray-50">
                      <td className="px-4 py-3 text-sm font-medium text-gray-900">{leaveType.name}</td>
                      <td className="px-4 py-3">
                        <input
                          type="number"
                          value={leaveType.days}
                          onChange={(e) => {
                            setConfiguration(prev => {
                              const newLeaveTypes = [...prev.leaveTypes];
                              newLeaveTypes[index].days = Number(e.target.value);
                              return { ...prev, leaveTypes: newLeaveTypes };
                            });
                          }}
                          className="w-24 rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#82154F]/20"
                        />
                      </td>
                      <td className="px-4 py-3">
                        <Checkbox
                          checked={leaveType.carryOver}
                          onCheckedChange={(checked) => {
                            setConfiguration(prev => {
                              const newLeaveTypes = [...prev.leaveTypes];
                              newLeaveTypes[index].carryOver = checked === true;
                              return { ...prev, leaveTypes: newLeaveTypes };
                            });
                          }}
                        />
                      </td>
                      <td className="px-4 py-3">
                        <input
                          type="number"
                          value={leaveType.maxCarryOver || 0}
                          onChange={(e) => {
                            setConfiguration(prev => {
                              const newLeaveTypes = [...prev.leaveTypes];
                              newLeaveTypes[index].maxCarryOver = Number(e.target.value);
                              return { ...prev, leaveTypes: newLeaveTypes };
                            });
                          }}
                          className="w-24 rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#82154F]/20"
                        />
                      </td>
                      <td className="px-4 py-3">
                        <Checkbox
                          checked={leaveType.requiresMedical}
                          onCheckedChange={(checked) => {
                            setConfiguration(prev => {
                              const newLeaveTypes = [...prev.leaveTypes];
                              newLeaveTypes[index].requiresMedical = checked === true;
                              return { ...prev, leaveTypes: newLeaveTypes };
                            });
                          }}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
            <h3 className="mb-4 text-lg font-semibold text-gray-900">Timesheet Configuration</h3>
            <div className="grid gap-4 md:grid-cols-3">
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Submission Deadline</label>
                <select
                  value={configuration.timesheet.submissionDeadline}
                  onChange={(e) => {
                    setConfiguration(prev => ({ ...prev, timesheet: { ...prev.timesheet, submissionDeadline: e.target.value } }));
                  }}
                  className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#82154F]/20"
                >
                  <option>Every Friday</option>
                  <option>Last day of month</option>
                  <option>Custom day</option>
                </select>
              </div>
              <div className="flex items-center gap-2 pt-6">
                <Checkbox
                  checked={configuration.timesheet.approvalRequired}
                  onCheckedChange={(checked) => {
                    setConfiguration(prev => ({ ...prev, timesheet: { ...prev.timesheet, approvalRequired: checked === true } }));
                  }}
                />
                <label className="text-sm font-medium text-gray-700">Approval Required</label>
              </div>
              <div className="flex items-center gap-2 pt-6">
                <Checkbox
                  checked={configuration.timesheet.overtimeTracking}
                  onCheckedChange={(checked) => {
                    setConfiguration(prev => ({ ...prev, timesheet: { ...prev.timesheet, overtimeTracking: checked === true } }));
                  }}
                />
                <label className="text-sm font-medium text-gray-700">Overtime Tracking</label>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
            <h3 className="mb-4 text-lg font-semibold text-gray-900">Notification Preferences</h3>
            <div className="grid gap-4 md:grid-cols-2">
              {Object.entries(configuration.notifications).map(([key, value]) => (
                <div key={key} className="flex items-center gap-2">
                  <Checkbox
                    checked={value as boolean}
                    onCheckedChange={(checked) => {
                      setConfiguration(prev => ({ ...prev, notifications: { ...prev.notifications, [key]: checked === true } }));
                    }}
                  />
                  <label className="text-sm font-medium text-gray-700">
                    {key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                  </label>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
            <h3 className="mb-4 text-lg font-semibold text-gray-900">System Configuration</h3>
            <div className="grid gap-4 md:grid-cols-3">
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Date Format</label>
                <select
                  value={configuration.system.dateFormat}
                  onChange={(e) => {
                    setConfiguration(prev => ({ ...prev, system: { ...prev.system, dateFormat: e.target.value } }));
                  }}
                  className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#82154F]/20"
                >
                  <option>DD/MM/YYYY</option>
                  <option>MM/DD/YYYY</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Currency</label>
                <select
                  value={configuration.system.currency}
                  onChange={(e) => {
                    setConfiguration(prev => ({ ...prev, system: { ...prev.system, currency: e.target.value } }));
                  }}
                  className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#82154F]/20"
                >
                  <option>NGN</option>
                  <option>USD</option>
                  <option>EUR</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Timezone</label>
                <select
                  value={configuration.system.timezone}
                  onChange={(e) => {
                    setConfiguration(prev => ({ ...prev, system: { ...prev.system, timezone: e.target.value } }));
                  }}
                  className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#82154F]/20"
                >
                  <option>Africa/Lagos</option>
                  <option>UTC</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Financial Year Start</label>
                <select
                  value={configuration.system.financialYearStart}
                  onChange={(e) => {
                    setConfiguration(prev => ({ ...prev, system: { ...prev.system, financialYearStart: e.target.value } }));
                  }}
                  className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#82154F]/20"
                >
                  <option>January</option>
                  <option>April</option>
                  <option>July</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">ND Approval Threshold (₦)</label>
                <input
                  type="number"
                  value={configuration.system.ndApprovalThreshold}
                  onChange={(e) => {
                    setConfiguration(prev => ({ ...prev, system: { ...prev.system, ndApprovalThreshold: Number(e.target.value) } }));
                  }}
                  className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#82154F]/20"
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end">
            <Button className="rounded-full bg-[#247833] text-white hover:bg-[#1F682C]" onClick={() => toast.success('Configuration saved successfully')}>
              <Save className="h-4 w-4" />
              Save Configuration
            </Button>
          </div>
        </div>
      )}
        </div>
      </div>

      <Sheet open={staffDrawerOpen} onOpenChange={setStaffDrawerOpen}>
        <SheetContent className="w-full max-w-full overflow-y-auto sm:max-w-3xl">
          <SheetHeader>
            <SheetTitle>Create Staff Account</SheetTitle>
            <SheetDescription>
              Step {createdCredential ? 4 : staffStep} of 4 -{' '}
              {['Personal Info', 'Role Assignment', 'Thematic & Project Assignment', 'Review & Create'][
                (createdCredential ? 4 : staffStep) - 1
              ]}
            </SheetDescription>
          </SheetHeader>
          <div className="px-4 pb-4">
            <div className="mb-5 grid grid-cols-4 gap-2">
              {[1, 2, 3, 4].map((step) => (
                <div
                  key={step}
                  className={cn(
                    'h-1.5 rounded-full',
                    step <= staffStep || createdCredential ? 'bg-[#82154F]' : 'bg-gray-200'
                  )}
                />
              ))}
            </div>
            {renderStep()}
          </div>
          <SheetFooter>
            {!createdCredential && (
              <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
                <Button
                  type="button"
                  variant="outline"
                  disabled={staffStep === 1}
                  onClick={() => setStaffStep((step) => Math.max(1, step - 1))}
                >
                  Back
                </Button>
                {staffStep < 4 ? (
                  <Button
                    type="button"
                    className="bg-[#82154F] text-white hover:bg-[#6F1143]"
                    onClick={() => setStaffStep((step) => Math.min(4, step + 1))}
                  >
                    Continue
                  </Button>
                ) : (
                  <Button type="button" className="bg-[#247833] text-white hover:bg-[#1F682C]" onClick={createStaff}>
                    <UserPlus className="h-4 w-4" />
                    Create Staff
                  </Button>
                )}
              </div>
            )}
          </SheetFooter>
        </SheetContent>
      </Sheet>

      <Dialog open={roleModalOpen} onOpenChange={setRoleModalOpen}>
          <DialogContent className="max-h-[90vh] w-full max-w-[calc(100vw-2rem)] overflow-y-auto sm:max-w-5xl">
          <DialogHeader>
            <DialogTitle>{editingRoleId ? 'Edit Role' : 'Add Role'}</DialogTitle>
            <DialogDescription>
              Set role details and module permissions independently for view, create, edit, delete, and approve.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 md:grid-cols-2">
            <label className="space-y-1 text-sm">
              <span className="font-medium text-gray-700">Role Name</span>
              <input
                value={roleForm.name}
                onChange={(event) => setRoleForm((current) => ({ ...current, name: event.target.value }))}
                disabled={Boolean(editingRoleId && roles.some(r => r.id === editingRoleId && r.system))}
                className="h-10 w-full rounded-lg border border-gray-200 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#82154F]/20 disabled:bg-gray-100 disabled:cursor-not-allowed"
              />
            </label>
            <label className="space-y-1 text-sm">
              <span className="font-medium text-gray-700">Category</span>
              <select
                value={roleForm.category}
                onChange={(event) => setRoleForm((current) => ({ ...current, category: event.target.value as RoleDefinition['category'] }))}
                className="h-10 w-full rounded-lg border border-gray-200 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#82154F]/20"
              >
                {['PROGRAM', 'FINANCE', 'AUDIT', 'HR', 'ADMIN', 'SUPPORT_STAFF', 'INTERN', 'LEADERSHIP', 'OTHER'].map((cat) => (
                  <option key={cat} value={cat}>{cat.replace('_', ' ')}</option>
                ))}
              </select>
            </label>
            <label className="space-y-1 text-sm">
              <span className="font-medium text-gray-700">Description</span>
              <input
                value={roleForm.description}
                onChange={(event) =>
                  setRoleForm((current) => ({ ...current, description: event.target.value }))
                }
                className="h-10 w-full rounded-lg border border-gray-200 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#82154F]/20"
              />
            </label>
          </div>
          <div className="flex gap-4 mt-4">
            <label className="flex items-center gap-2 text-sm">
              <Checkbox
                checked={roleForm.isApprovalRole}
                onCheckedChange={(checked) => setRoleForm(current => ({...current, isApprovalRole: checked === true}))}
              />
              This role participates in request approval chains
            </label>
            <label className="flex items-center gap-2 text-sm">
              <Checkbox
                checked={roleForm.canSuperviseInterns}
                onCheckedChange={(checked) => setRoleForm(current => ({...current, canSuperviseInterns: checked === true}))}
              />
              Staff with this role can be assigned as intern supervisors
            </label>
          </div>
          <div className="overflow-x-auto rounded-xl border border-gray-100">
            <table className="w-full min-w-[760px]">
              <thead className="bg-gray-50">
                <tr>
                  <TableHead>Module</TableHead>
                  {PERMISSION_ACTIONS.map((action) => (
                    <TableHead key={action} className="capitalize">
                      {action}
                    </TableHead>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {PERMISSION_MODULES.map((module) => (
                  <tr key={module}>
                    <td className="px-4 py-3 text-sm font-medium text-gray-900">{module}</td>
                    {PERMISSION_ACTIONS.map((action) => (
                      <td key={action} className="px-4 py-3">
                        <Checkbox
                          checked={roleForm.permissions[module][action]}
                          onCheckedChange={() => togglePermission(module, action)}
                        />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRoleModalOpen(false)}>
              Cancel
            </Button>
            <Button className="bg-[#82154F] text-white hover:bg-[#6F1143]" onClick={saveRole}>
              Save Role
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={deleteRoleModalOpen} onOpenChange={setDeleteRoleModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Delete Role</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete <strong>{roleToDelete?.name}</strong>?
              <br />
              {roleToDelete && assignedUserCount(roleToDelete.name) > 0 && (
                <span className="text-red-600 font-medium">
                  {assignedUserCount(roleToDelete.name)} staff member(s) currently have this role. They will be reassigned to Employee (ESS).
                </span>
              )}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <label className="space-y-1 text-sm">
              <span className="font-medium text-gray-700">Type <strong>DELETE</strong> to confirm</span>
              <input
                value={deleteConfirmText}
                onChange={(e) => setDeleteConfirmText(e.target.value)}
                className="h-10 w-full rounded-lg border border-gray-200 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#82154F]/20"
                placeholder="DELETE"
              />
            </label>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteRoleModalOpen(false)}>
              Cancel
            </Button>
            <Button 
              className="bg-[#E1332A] text-white hover:bg-[#C42B22]" 
              onClick={confirmDeleteRole}
              disabled={deleteConfirmText !== 'DELETE'}
            >
              Delete Role
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={announcementModalOpen} onOpenChange={setAnnouncementModalOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{editingAnnouncementId ? 'Edit Announcement' : 'Create Announcement'}</DialogTitle>
            <DialogDescription>
              Create or edit an announcement for the organization.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <label className="space-y-1 text-sm">
              <span className="font-medium text-gray-700">Title</span>
              <input
                value={announcementForm.title}
                onChange={(e) => setAnnouncementForm({ ...announcementForm, title: e.target.value })}
                className="h-10 w-full rounded-lg border border-gray-200 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#82154F]/20"
                placeholder="Announcement title"
              />
            </label>
            <label className="space-y-1 text-sm">
              <span className="font-medium text-gray-700">Visibility</span>
              <select
                value={announcementForm.visibility}
                onChange={(e) => setAnnouncementForm({ ...announcementForm, visibility: e.target.value as 'HR' | 'All Staff' })}
                className="h-10 w-full rounded-lg border border-gray-200 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#82154F]/20"
              >
                <option value="All Staff">All Staff</option>
                <option value="HR">HR Only</option>
              </select>
            </label>
            <label className="space-y-1 text-sm">
              <span className="font-medium text-gray-700">Content</span>
              <textarea
                value={announcementForm.content}
                onChange={(e) => setAnnouncementForm({ ...announcementForm, content: e.target.value })}
                rows={5}
                className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#82154F]/20"
                placeholder="Announcement content"
              />
            </label>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAnnouncementModalOpen(false)}>
              Cancel
            </Button>
            <Button
              className="bg-[#247833] text-white hover:bg-[#1F682C]"
              onClick={() => {
                if (editingAnnouncementId) {
                  setAnnouncements((prev) =>
                    prev.map((a) => (a.id === editingAnnouncementId ? { ...announcementForm, id: editingAnnouncementId } : a))
                  );
                } else {
                  setAnnouncements((prev) => [
                    {
                      ...announcementForm,
                      id: `announcement-${Date.now()}`,
                      createdAt: new Date().toISOString(),
                      createdBy: 'HR Admin',
                    },
                    ...prev,
                  ]);
                }
                setAnnouncementModalOpen(false);
                toast.success(`Announcement ${editingAnnouncementId ? 'updated' : 'created'} successfully`);
              }}
            >
              Save Announcement
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </HrPageShell>
  );
}

function TableHead({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <th className={cn('px-4 py-3 text-left text-xs font-semibold text-gray-600', className)}>{children}</th>;
}

function Summary({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-gray-500">{label}</p>
      <p className="font-medium text-gray-900">{value}</p>
    </div>
  );
}

function LegacyJobTab({
  jobSubTabs,
  jobSubTab,
  setJobSubTab,
  jobTitles,
  payGrades,
  employmentStatuses,
  jobCategories,
  salaryComponents,
}: any) {
  return (
    <div>
      <div className="mb-4 flex items-center gap-1 border-b border-gray-200">
        {jobSubTabs.map((sub: string) => (
          <button
            key={sub}
            onClick={() => setJobSubTab(sub)}
            className={cn(
              'px-3 py-2 text-sm transition-colors',
              jobSubTab === sub ? 'text-brand-primary border-b-2 border-brand-primary' : 'text-gray-600 hover:text-gray-900'
            )}
          >
            {sub}
          </button>
        ))}
      </div>

      {jobSubTab === 'Manage Job Titles' && (
        <div>
          <div className="mb-4 flex justify-end">
            <Button className="rounded-full bg-[#247833] text-white hover:bg-[#1F682C]">
              <Plus className="h-4 w-4" />
              Add
            </Button>
          </div>
          <div className="overflow-x-auto rounded-xl border border-gray-100 bg-white shadow-sm">
            <table className="w-full min-w-[760px]">
              <thead className="bg-gray-50">
                <tr className="border-b border-gray-200">
                  <TableHead>Title</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>Pay Grade</TableHead>
                  <TableHead>Job Specification</TableHead>
                  <TableHead>Actions</TableHead>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {jobTitles.map((jobTitle: any) => (
                  <tr key={jobTitle.id} className="group hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm font-medium text-gray-900">{jobTitle.title}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{jobTitle.description}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{jobTitle.payGrade}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{jobTitle.specification}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1 opacity-100 transition-opacity md:opacity-0 md:group-hover:opacity-100">
                        <button className="rounded p-1 hover:bg-gray-100">
                          <Pencil className="h-4 w-4 text-gray-500" />
                        </button>
                        <button className="rounded p-1 hover:bg-gray-100">
                          <Trash2 className="h-4 w-4 text-[#E1332A]" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {jobSubTab === 'Manage Pay Grades' && (
        <div>
          <div className="mb-4 flex justify-end">
            <Button className="rounded-full bg-[#247833] text-white hover:bg-[#1F682C]">
              <Plus className="h-4 w-4" />
              Add
            </Button>
          </div>
          <div className="overflow-x-auto rounded-xl border border-gray-100 bg-white shadow-sm">
            <table className="w-full min-w-[760px]">
              <thead className="bg-gray-50">
                <tr className="border-b border-gray-200">
                  <TableHead>Name</TableHead>
                  <TableHead>Level</TableHead>
                  <TableHead>Currency</TableHead>
                  <TableHead>Minimum Salary</TableHead>
                  <TableHead>Maximum Salary</TableHead>
                  <TableHead>Actions</TableHead>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {payGrades.map((payGrade: any) => (
                  <tr key={payGrade.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm font-medium text-gray-900">{payGrade.name}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{payGrade.level}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{payGrade.currency}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">₦{payGrade.minSalary.toLocaleString()}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">₦{payGrade.maxSalary.toLocaleString()}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        <button className="rounded p-1 hover:bg-gray-100">
                          <Pencil className="h-4 w-4 text-gray-500" />
                        </button>
                        <button className="rounded p-1 hover:bg-gray-100">
                          <Trash2 className="h-4 w-4 text-[#E1332A]" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {jobSubTab === 'Manage Employment Status' && (
        <div>
          <div className="mb-4 flex justify-end">
            <Button className="rounded-full bg-[#247833] text-white hover:bg-[#1F682C]">
              <Plus className="h-4 w-4" />
              Add
            </Button>
          </div>
          <div className="overflow-x-auto rounded-xl border border-gray-100 bg-white shadow-sm">
            <table className="w-full min-w-[640px]">
              <thead className="bg-gray-50">
                <tr className="border-b border-gray-200">
                  <TableHead>Status Name</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>Actions</TableHead>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {employmentStatuses.map((status: any) => (
                  <tr key={status.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm font-medium text-gray-900">{status.name}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{status.description}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        <button className="rounded p-1 hover:bg-gray-100">
                          <Pencil className="h-4 w-4 text-gray-500" />
                        </button>
                        <button className="rounded p-1 hover:bg-gray-100">
                          <Trash2 className="h-4 w-4 text-[#E1332A]" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {jobSubTab === 'Manage Job Categories' && (
        <div>
          <div className="mb-4 flex justify-end">
            <Button className="rounded-full bg-[#247833] text-white hover:bg-[#1F682C]">
              <Plus className="h-4 w-4" />
              Add
            </Button>
          </div>
          <div className="overflow-x-auto rounded-xl border border-gray-100 bg-white shadow-sm">
            <table className="w-full min-w-[760px]">
              <thead className="bg-gray-50">
                <tr className="border-b border-gray-200">
                  <TableHead>Category Name</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>No. of Job Titles</TableHead>
                  <TableHead>Actions</TableHead>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {jobCategories.map((category: any) => (
                  <tr key={category.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm font-medium text-gray-900">{category.name}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{category.description}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{jobTitles.filter((jt: any) => jt.specification === category.name).length}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        <button className="rounded p-1 hover:bg-gray-100">
                          <Pencil className="h-4 w-4 text-gray-500" />
                        </button>
                        <button className="rounded p-1 hover:bg-gray-100">
                          <Trash2 className="h-4 w-4 text-[#E1332A]" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {jobSubTab === 'Manage Salary Components' && (
        <div>
          <div className="mb-4 flex justify-end">
            <Button className="rounded-full bg-[#247833] text-white hover:bg-[#1F682C]">
              <Plus className="h-4 w-4" />
              Add
            </Button>
          </div>
          <div className="overflow-x-auto rounded-xl border border-gray-100 bg-white shadow-sm">
            <table className="w-full min-w-[760px]">
              <thead className="bg-gray-50">
                <tr className="border-b border-gray-200">
                  <TableHead>Component Name</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>Actions</TableHead>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {salaryComponents.map((component: any) => (
                  <tr key={component.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm font-medium text-gray-900">{component.name}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{component.type}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{component.description}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        <button className="rounded p-1 hover:bg-gray-100">
                          <Pencil className="h-4 w-4 text-gray-500" />
                        </button>
                        <button className="rounded p-1 hover:bg-gray-100">
                          <Trash2 className="h-4 w-4 text-[#E1332A]" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

function LegacyOrganizationTab({
  appName,
  orgSubTabs,
  orgSubTab,
  setOrgSubTab,
  locations,
  costCenters,
  staffUsers,
}: any) {
  return (
    <div>
      <div className="mb-4 flex items-center gap-1 border-b border-gray-200">
        {orgSubTabs.map((sub: string) => (
          <button
            key={sub}
            onClick={() => setOrgSubTab(sub)}
            className={cn(
              'px-3 py-2 text-sm transition-colors',
              orgSubTab === sub ? 'text-brand-primary border-b-2 border-brand-primary' : 'text-gray-600 hover:text-gray-900'
            )}
          >
            {sub}
          </button>
        ))}
      </div>

      {orgSubTab === 'General Information' && (
        <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
          <h3 className="mb-4 text-lg font-semibold text-gray-900">General Information</h3>
          <div className="grid gap-4 md:grid-cols-2">
            <label className="space-y-1 text-sm">
              <span className="font-medium text-[#82154F]">Organization Name*</span>
              <input defaultValue={appName || 'TLMN DOHRMP'} className="h-10 w-full rounded-lg border border-gray-200 px-3 focus:outline-none focus:ring-2 focus:ring-[#82154F]/20" />
            </label>
            <label className="space-y-1 text-sm">
              <span className="font-medium text-gray-600">Email</span>
              <input defaultValue="info@tlmn.org" className="h-10 w-full rounded-lg border border-gray-200 px-3 focus:outline-none focus:ring-2 focus:ring-[#82154F]/20" />
            </label>
          </div>
          <div className="mt-6 flex justify-end">
            <Button className="rounded-full bg-[#247833] text-white hover:bg-[#1F682C]">
              <Save className="h-4 w-4" />
              Save
            </Button>
          </div>
        </div>
      )}

      {orgSubTab === 'Locations' && (
        <div>
          <div className="mb-4 flex justify-end">
            <Button className="rounded-full bg-[#247833] text-white hover:bg-[#1F682C]">
              <Plus className="h-4 w-4" />
              Add
            </Button>
          </div>
          <div className="overflow-x-auto rounded-xl border border-gray-100 bg-white shadow-sm">
            <table className="w-full min-w-[760px]">
              <thead className="bg-gray-50">
                <tr className="border-b border-gray-200">
                  <TableHead>Name</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>City</TableHead>
                  <TableHead>State</TableHead>
                  <TableHead>Country</TableHead>
                  <TableHead>Phone</TableHead>
                  <TableHead>No of Employees</TableHead>
                  <TableHead>Actions</TableHead>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {locations.map((location: any) => (
                  <tr key={location.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm font-medium text-gray-900">{location.name}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{location.type}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{location.city}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{location.state}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{location.country}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{location.phone}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{staffUsers.length}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        <button className="rounded p-1 hover:bg-gray-100">
                          <Pencil className="h-4 w-4 text-gray-500" />
                        </button>
                        <button className="rounded p-1 hover:bg-gray-100">
                          <Trash2 className="h-4 w-4 text-[#E1332A]" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {orgSubTab === 'Structure' && (
        <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
          <h3 className="mb-4 text-lg font-semibold text-gray-900">Organization Structure</h3>
          <p className="text-sm text-gray-500">Interactive org chart will be implemented here</p>
        </div>
      )}

      {orgSubTab === 'Cost Centers' && (
        <div>
          <div className="mb-4 flex justify-end">
            <Button className="rounded-full bg-[#247833] text-white hover:bg-[#1F682C]">
              <Plus className="h-4 w-4" />
              Add
            </Button>
          </div>
          <div className="overflow-x-auto rounded-xl border border-gray-100 bg-white shadow-sm">
            <table className="w-full min-w-[800px]">
              <thead className="bg-gray-50">
                <tr className="border-b border-gray-200">
                  <TableHead>Cost Center Name</TableHead>
                  <TableHead>Code</TableHead>
                  <TableHead>Budget (₦)</TableHead>
                  <TableHead>Actual Spend (₦)</TableHead>
                  <TableHead>Variance</TableHead>
                  <TableHead>Department</TableHead>
                  <TableHead>Actions</TableHead>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {costCenters.map((cc: any) => (
                  <tr key={cc.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm font-medium text-gray-900">{cc.name}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{cc.code}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">₦{cc.budget.toLocaleString()}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">₦{cc.actualSpend.toLocaleString()}</td>
                    <td className={`px-4 py-3 text-sm font-medium ${cc.budget - cc.actualSpend >= 0 ? 'text-[#247833]' : 'text-[#E1332A]'}`}>
                      ₦{(cc.budget - cc.actualSpend).toLocaleString()}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">{cc.department}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        <button className="rounded p-1 hover:bg-gray-100">
                          <Pencil className="h-4 w-4 text-gray-500" />
                        </button>
                        <button className="rounded p-1 hover:bg-gray-100">
                          <Trash2 className="h-4 w-4 text-[#E1332A]" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
