import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { DemoUser, UserRole } from './useAuthStore';

export type WorkflowStatus =
  | 'draft'
  | 'submitted'
  | 'under_review'
  | 'approved'
  | 'rejected'
  | 'revision_requested';

export type WorkflowType = 'timesheet' | 'leave' | 'payment' | 'activity_report' | 'concept_note';

export interface WorkflowHistoryEntry {
  approverName: string;
  role: string;
  action: 'submitted' | 'approved' | 'rejected' | 'revision_requested';
  comment: string;
  timestamp: string;
}

export interface WorkflowItem {
  id: string;
  type: WorkflowType;
  submitterId: string;
  submitterName: string;
  title: string;
  summary: string;
  status: WorkflowStatus;
  currentStage: string;
  stages: string[];
  payload: unknown;
  submittedAt: string;
  workflowHistory: WorkflowHistoryEntry[];
}

interface WorkflowState {
  items: WorkflowItem[];
  submitWorkflow: (input: {
    type: WorkflowType;
    submitter: DemoUser;
    title: string;
    summary: string;
    payload: unknown;
  }) => WorkflowItem;
  pendingForRole: (role: UserRole) => WorkflowItem[];
  actOnWorkflow: (
    itemId: string,
    approver: DemoUser,
    action: 'approved' | 'rejected' | 'revision_requested',
    comment?: string
  ) => WorkflowItem | undefined;
}

export const workflowStages: Record<WorkflowType, string[]> = {
  timesheet: ['Employee', 'Supervisor', 'Finance'],
  leave: ['Employee', 'Supervisor', 'HR Manager'],
  payment: ['Employee', 'Supervisor', 'Audit', 'Finance', 'National Director'],
  activity_report: ['Employee', 'Supervisor', 'Program Lead', 'Archive'],
  concept_note: ['Employee', 'Program Lead', 'Finance', 'National Director'],
};

export const workflowLabels: Record<WorkflowType, string> = {
  timesheet: 'Timesheet',
  leave: 'Leave Request',
  payment: 'Payment Request',
  activity_report: 'Activity Report',
  concept_note: 'Concept Note',
};

export const roleStageAliases: Record<string, string[]> = {
  'Employee (ESS)': ['Employee'],
  Supervisor: ['Supervisor'],
  'Program Officer': ['Employee'],
  'Program Lead': ['Program Lead', 'Supervisor'],
  'Audit Officer': ['Audit'],
  'Finance Officer': ['Finance'],
  'HR Officer': ['HR Manager'],
  'HR Manager': ['HR Manager', 'Supervisor'],
  'National Director': ['National Director'],
  Receptionist: ['Employee'],
  'Communications Officer': ['Employee'],
  'Admin / Global Admin': ['Supervisor', 'Program Lead', 'Audit', 'Finance', 'HR Manager', 'National Director'],
  Admin: ['Supervisor', 'Program Lead', 'Audit', 'Finance', 'HR Manager', 'National Director'],
  Driver: ['Employee'],
  'Cleaner / Janitor': ['Employee'],
  Intern: ['Employee'],
  'Safeguarding Lead': ['Employee'],
};

const now = () => new Date().toISOString();

export const useWorkflowStore = create<WorkflowState>()(
  persist(
    (set, get) => ({
      items: [],
      submitWorkflow: ({ type, submitter, title, summary, payload }) => {
        let stages = workflowStages[type];
        let nextStage = stages[1] ?? stages[0];
        
        // Check if submitter is an intern and has a supervisor
        const staffUsers = JSON.parse(localStorage.getItem('tlmn_hr_admin_staff_users') || '[]');
        const internUser = staffUsers.find((u: any) => u.username === submitter.username || u.id === submitter.id);
        
        if (internUser?.isIntern && internUser?.supervisorId) {
          // For interns, the first approval stage is specific to their supervisor
          // We'll use a special stage identifier for the supervisor
          const supervisorUser = staffUsers.find((u: any) => u.id === internUser.supervisorId);
          if (supervisorUser) {
            // Use the supervisor's ID as the stage to route directly to them
            nextStage = `supervisor:${internUser.supervisorId}`;
          }
        }
        
        const item: WorkflowItem = {
          id: `${type}-${Date.now()}`,
          type,
          submitterId: submitter.id,
          submitterName: submitter.name,
          title,
          summary,
          status: 'submitted',
          currentStage: nextStage,
          stages,
          payload,
          submittedAt: now(),
          workflowHistory: [
            {
              approverName: submitter.name,
              role: submitter.role,
              action: 'submitted',
              comment: 'Submitted for approval',
              timestamp: now(),
            },
          ],
        };
        set((state) => ({ items: [item, ...state.items] }));
        return item;
      },
      pendingForRole: (role) => {
        const stages = roleStageAliases[role] ?? [];
        // Get the current user to check if they're a supervisor for any interns
        const authAccounts = JSON.parse(localStorage.getItem('tlmn-auth-accounts') || '[]');
        // Find the current user (we need to get their ID somehow—let's look at useAuthStore)
        const currentUser = authAccounts[0]; // Assuming first account is current for demo purposes
        
        return get().items.filter((item) => {
          // Check normal stage matching
          const normalMatch = ['submitted', 'under_review'].includes(item.status) && stages.includes(item.currentStage);
          
          // Check if this is an intern request assigned to current user as supervisor
          let supervisorMatch = false;
          if (currentUser?.id && item.currentStage.startsWith('supervisor:')) {
            const supervisorId = item.currentStage.split(':')[1];
            supervisorMatch = supervisorId === currentUser.id;
          }
          
          return normalMatch || supervisorMatch;
        });
      },
      actOnWorkflow: (itemId, approver, action, comment = '') => {
        let updatedItem: WorkflowItem | undefined;
        set((state) => ({
          items: state.items.map((item) => {
            if (item.id !== itemId) return item;
            
            // Handle supervisor-specific stage
            let currentIndex: number;
            if (item.currentStage.startsWith('supervisor:')) {
              currentIndex = 0; // Supervisor is the first approver after submitter
            } else {
              currentIndex = item.stages.indexOf(item.currentStage);
            }
            
            const nextStage = item.stages[currentIndex + 1];
            const approvedTerminal = action === 'approved' && (!nextStage || nextStage === 'Archive');
            updatedItem = {
              ...item,
              status:
                action === 'approved'
                  ? approvedTerminal
                    ? 'approved'
                    : 'under_review'
                  : action,
              currentStage:
                action === 'approved'
                  ? approvedTerminal
                    ? 'Completed'
                    : nextStage
                  : item.stages[0],
              workflowHistory: [
                ...item.workflowHistory,
                {
                  approverName: approver.name,
                  role: approver.role,
                  action,
                  comment,
                  timestamp: now(),
                },
              ],
            };
            return updatedItem;
          }),
        }));
        return updatedItem;
      },
    }),
    { name: 'tlmn-workflows' }
  )
);
