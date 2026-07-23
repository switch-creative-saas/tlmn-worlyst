// Performance & Program Management System Types

// Enums for status and role types
export type LogframeStatus = 'Draft' | 'Published' | 'Active' | 'Archived';
export type ActivityStatus = 'Not Started' | 'In Progress' | 'Completed' | 'On Hold' | 'Cancelled';
export type EvidenceType = 'Photo' | 'Report' | 'Invoice' | 'Attendance Sheet' | 'Video' | 'Beneficiary List' | 'GPS' | 'Other';
export type UserRole = 'Program Officer' | 'Program Manager' | 'HR/Admin' | 'National Director' | 'Monitoring Officer';
export type ApprovalStatus = 'Pending' | 'Approved' | 'Rejected' | 'Needs Revision';

// Logframe Hierarchy Types
export interface ProgramLogframe {
  id: string;
  name: string;
  programId: string;
  year: number;
  quarter?: number;
  donor: string;
  budget: number;
  budgetCurrency: string;
  status: LogframeStatus;
  createdBy: string;
  createdDate: string;
  publishedDate?: string;
  outcomes: LogframeOutcome[];
  overallProgress: number; // Auto-calculated
  notes?: string;
}

export interface LogframeOutcome {
  id: string;
  logframeId: string;
  code: string;
  title: string;
  description: string;
  indicator?: string;
  target?: number;
  baseline?: number;
  outputs: LogframeOutput[];
  progress: number; // Auto-calculated from outputs
  sequence: number;
}

export interface LogframeOutput {
  id: string;
  outcomeId: string;
  code: string;
  title: string;
  description: string;
  indicator?: string;
  target?: number;
  baseline?: number;
  activities: LogframeActivity[];
  progress: number; // Auto-calculated from activities
  sequence: number;
}

export interface LogframeActivity {
  id: string;
  outputId: string;
  code: string;
  title: string;
  description: string;
  responsible: string; // Officer name or ID
  startDate: string;
  endDate: string;
  budget?: number;
  budgetCurrency?: string;
  sequence: number;
}

// Activity Tracking Types
export interface ActivityUpdate {
  id: string;
  activityId: string;
  logframeId: string;
  progress: number; // 0, 10, 25, 50, 75, 100
  status: ActivityStatus;
  updatedBy: string;
  updatedDate: string;
  notes?: string;
  evidence: ActivityEvidence[];
  comments: ActivityComment[];
  approvalStatus: ApprovalStatus;
  approvedBy?: string;
  approvedDate?: string;
  rejectionReason?: string;
}

export interface ActivityEvidence {
  id: string;
  updateId: string;
  type: EvidenceType;
  fileName: string;
  fileUrl: string;
  fileSizeKB: number;
  uploadedBy: string;
  uploadedDate: string;
  description?: string;
  verified: boolean;
  verifiedBy?: string;
  verifiedDate?: string;
}

export interface ActivityComment {
  id: string;
  updateId: string;
  author: string;
  authorRole: UserRole;
  text: string;
  timestamp: string;
  attachments?: string[];
  isApprovalComment: boolean;
}

// Performance Goals Types
export interface PerformanceGoal {
  id: string;
  employeeId: string;
  title: string;
  description: string;
  goalType: 'SMART' | 'Activity-Based' | 'Behavioral' | 'Development';
  linkedActivities: string[]; // Activity IDs
  weight: number; // Percentage contribution to appraisal
  targetValue?: number;
  unitOfMeasure?: string;
  startDate: string;
  endDate: string;
  status: 'Not Started' | 'In Progress' | 'Completed' | 'Cancelled';
  progress: number; // Auto-calculated if linked to activities
  createdDate: string;
  lastUpdatedDate: string;
  supervisorFeedback?: string;
  rating?: number; // 1-5 scale
}

// Role-Based Permission Types
export interface RolePermissions {
  role: UserRole;
  canCreateLogframe: boolean;
  canPublishLogframe: boolean;
  canUploadEvidence: boolean;
  canApproveProgress: boolean;
  canViewAnalytics: boolean;
  canEditActivities: boolean;
  canManageTeam: boolean;
}

// Dashboard Data Types
export interface DashboardSummary {
  totalPrograms: number;
  activePrograms: number;
  overallProgress: number;
  activitiesOverdue: number;
  pendingApprovals: number;
  evidenceAwaitingReview: number;
}

export interface OfficerDashboardData {
  myPrograms: ProgramLogframe[];
  myActivities: ActivityUpdate[];
  upcomingDeadlines: { activity: LogframeActivity; daysUntilDue: number }[];
  myGoals: PerformanceGoal[];
  weeklyProgress: DailyProgress[];
  recentFeedback: ActivityComment[];
}

export interface AdminDashboardData {
  allPrograms: ProgramLogframe[];
  activityCompletionRate: number; // Percentage
  outputCompletionRate: number;
  outcomeCompletionRate: number;
  officerPerformance: OfficerPerformanceMetric[];
  overdueActivities: ActivityUpdate[];
  evidenceStatus: EvidenceStatusMetric;
  budgetUtilization: number; // Percentage
}

export interface OfficerPerformanceMetric {
  officerId: string;
  officerName: string;
  activitiesAssigned: number;
  activitiesCompleted: number;
  averageCompletionTime: number; // Days
  evidenceUploadRate: number; // Percentage
  approvalRate: number; // Percentage
}

export interface EvidenceStatusMetric {
  total: number;
  verified: number;
  pending: number;
  rejected: number;
}

export interface DirectorDashboardData {
  programs: ProgramWithMetrics[];
  portfolioProgress: number;
  totalBudget: number;
  spentBudget: number;
  atRiskPrograms: ProgramWithMetrics[];
  quarterlyTrends: QuarterlyTrend[];
}

export interface ProgramWithMetrics {
  program: ProgramLogframe;
  progress: number;
  budgetUtilization: number;
  activitiesCompleted: number;
  activitiesTotal: number;
  lastUpdate: string;
  riskLevel: 'Low' | 'Medium' | 'High';
  manager: string;
}

export interface QuarterlyTrend {
  quarter: string;
  year: number;
  overallProgress: number;
  activitiesCompleted: number;
  budgetSpent: number;
  evidenceSubmitted: number;
}

// Progress Calculation Types
export interface ProgressRollup {
  activityProgress: number;
  outputProgress: number;
  outcomeProgress: number;
  logframeProgress: number;
}

// Report Types
export interface QuarterlyReport {
  id: string;
  programId: string;
  quarter: number;
  year: number;
  reportingOfficer: string;
  startDate: string;
  endDate: string;
  generatedDate: string;
  sections: ReportSection[];
}

export interface ReportSection {
  title: string;
  content: string;
  metrics?: Record<string, number>;
  evidenceLinks?: string[];
}

// Daily Progress for Charting
export interface DailyProgress {
  date: string;
  activitiesUpdated: number;
  evidenceUploaded: number;
  approvalsCompleted: number;
}

// Logframe Upload Wizard Types
export interface LogframeUploadWizardState {
  step: 1 | 2 | 3 | 4 | 5;
  projectInfo?: {
    programId: string;
    year: number;
    quarter?: number;
    donor: string;
    budget: number;
  };
  fileData?: {
    fileName: string;
    fileType: 'xlsx' | 'docx' | 'pdf';
    rawData: unknown[];
  };
  columnMapping?: Record<string, string>; // Maps file columns to logframe fields
  previewData?: LogframePreviewRow[];
  publishedLogframe?: ProgramLogframe;
}

export interface LogframePreviewRow {
  outcome: string;
  output: string;
  activity: string;
  responsible: string;
  startDate: string;
  endDate: string;
  budget?: number;
  indicator?: string;
}

// Audit Log Types
export interface AuditLog {
  id: string;
  timestamp: string;
  userId: string;
  userRole: UserRole;
  action: string;
  entityType: string;
  entityId: string;
  changes: Record<string, { oldValue: unknown; newValue: unknown }>;
  ipAddress?: string;
}
