import { ActivityUpdate, ActivityEvidence, ActivityComment, ActivityStatus, ApprovalStatus } from '@/types/performance';

export const sampleActivityUpdates: ActivityUpdate[] = [
  {
    id: 'upd-001',
    activityId: 'act-001',
    logframeId: 'log-001',
    progress: 75,
    status: 'In Progress' as ActivityStatus,
    updatedBy: 'sarah.johnson@org.com',
    updatedDate: '2024-07-20',
    notes: 'Completed assessments for 12 schools. 3 schools pending field visits due to weather.',
    evidence: [
      {
        id: 'ev-001',
        updateId: 'upd-001',
        type: 'Report',
        fileName: 'School_Facility_Assessment_Report_Q3.pdf',
        fileUrl: '/evidence/ev-001.pdf',
        fileSizeKB: 2450,
        uploadedBy: 'sarah.johnson@org.com',
        uploadedDate: '2024-07-20',
        description: 'Comprehensive assessment report for 12 schools',
        verified: true,
        verifiedBy: 'michael.supervisor@org.com',
        verifiedDate: '2024-07-21',
      },
      {
        id: 'ev-002',
        updateId: 'upd-001',
        type: 'Photo',
        fileName: 'school_inspection_photos_batch1.zip',
        fileUrl: '/evidence/ev-002.zip',
        fileSizeKB: 15200,
        uploadedBy: 'sarah.johnson@org.com',
        uploadedDate: '2024-07-20',
        description: 'Photos from first batch of school inspections',
        verified: true,
        verifiedBy: 'michael.supervisor@org.com',
        verifiedDate: '2024-07-21',
      },
    ],
    comments: [
      {
        id: 'cmt-001',
        updateId: 'upd-001',
        author: 'Michael Chen',
        authorRole: 'Program Manager',
        text: 'Good progress Sarah. Please expedite the remaining 3 schools. We need all assessments by end of August.',
        timestamp: '2024-07-21T09:30:00Z',
        isApprovalComment: false,
      },
      {
        id: 'cmt-002',
        updateId: 'upd-001',
        author: 'michael.supervisor@org.com',
        authorRole: 'Program Manager',
        text: 'Evidence verified. Approved to proceed to next phase.',
        timestamp: '2024-07-21T14:00:00Z',
        isApprovalComment: true,
      },
    ],
    approvalStatus: 'Approved' as ApprovalStatus,
    approvedBy: 'michael.supervisor@org.com',
    approvedDate: '2024-07-21',
  },
  {
    id: 'upd-002',
    activityId: 'act-002',
    logframeId: 'log-001',
    progress: 25,
    status: 'In Progress' as ActivityStatus,
    updatedBy: 'michael.chen@org.com',
    updatedDate: '2024-07-18',
    notes: 'Foundation work commenced at School A and B. Awaiting materials for School C.',
    evidence: [
      {
        id: 'ev-003',
        updateId: 'upd-002',
        type: 'Photo',
        fileName: 'construction_progress_week_1.zip',
        fileUrl: '/evidence/ev-003.zip',
        fileSizeKB: 18500,
        uploadedBy: 'michael.chen@org.com',
        uploadedDate: '2024-07-18',
        description: 'Foundation work photos from week 1',
        verified: false,
      },
      {
        id: 'ev-004',
        updateId: 'upd-002',
        type: 'Report',
        fileName: 'construction_status_week1.pdf',
        fileUrl: '/evidence/ev-004.pdf',
        fileSizeKB: 1200,
        uploadedBy: 'michael.chen@org.com',
        uploadedDate: '2024-07-18',
        description: 'Weekly construction status report',
        verified: false,
      },
    ],
    comments: [
      {
        id: 'cmt-003',
        updateId: 'upd-002',
        author: 'Sarah Johnson',
        authorRole: 'Program Officer',
        text: 'Please provide GPS coordinates for each construction site.',
        timestamp: '2024-07-19T10:15:00Z',
        isApprovalComment: false,
      },
    ],
    approvalStatus: 'Pending' as ApprovalStatus,
  },
  {
    id: 'upd-003',
    activityId: 'act-003',
    logframeId: 'log-001',
    progress: 100,
    status: 'Completed' as ActivityStatus,
    updatedBy: 'maria.santos@org.com',
    updatedDate: '2024-06-30',
    notes: 'Training curriculum completed and approved. Ready for distribution.',
    evidence: [
      {
        id: 'ev-005',
        updateId: 'upd-003',
        type: 'Report',
        fileName: 'Teacher_Training_Curriculum_Final.pdf',
        fileUrl: '/evidence/ev-005.pdf',
        fileSizeKB: 4500,
        uploadedBy: 'maria.santos@org.com',
        uploadedDate: '2024-06-30',
        description: 'Final version of teacher training curriculum',
        verified: true,
        verifiedBy: 'john.supervisor@org.com',
        verifiedDate: '2024-07-01',
      },
    ],
    comments: [
      {
        id: 'cmt-004',
        updateId: 'upd-003',
        author: 'John Supervisor',
        authorRole: 'Program Manager',
        text: 'Curriculum approved. Excellent work Maria.',
        timestamp: '2024-07-01T11:00:00Z',
        isApprovalComment: true,
      },
    ],
    approvalStatus: 'Approved' as ApprovalStatus,
    approvedBy: 'john.supervisor@org.com',
    approvedDate: '2024-07-01',
  },
  {
    id: 'upd-004',
    activityId: 'act-004',
    logframeId: 'log-001',
    progress: 40,
    status: 'In Progress' as ActivityStatus,
    updatedBy: 'maria.santos@org.com',
    updatedDate: '2024-07-22',
    notes: '4 out of 10 workshops completed. 120 teachers trained so far. Workshop schedule on track.',
    evidence: [
      {
        id: 'ev-006',
        updateId: 'upd-004',
        type: 'Photo',
        fileName: 'teacher_training_workshop_photos.zip',
        fileUrl: '/evidence/ev-006.zip',
        fileSizeKB: 25000,
        uploadedBy: 'maria.santos@org.com',
        uploadedDate: '2024-07-22',
        description: 'Photos from first 4 teacher training workshops',
        verified: true,
        verifiedBy: 'jane.checker@org.com',
        verifiedDate: '2024-07-22',
      },
      {
        id: 'ev-007',
        updateId: 'upd-004',
        type: 'Report',
        fileName: 'workshop_attendance_records.xlsx',
        fileUrl: '/evidence/ev-007.xlsx',
        fileSizeKB: 850,
        uploadedBy: 'maria.santos@org.com',
        uploadedDate: '2024-07-22',
        description: 'Attendance sheets from all workshops',
        verified: true,
        verifiedBy: 'jane.checker@org.com',
        verifiedDate: '2024-07-22',
      },
    ],
    comments: [
      {
        id: 'cmt-005',
        updateId: 'upd-004',
        author: 'Program Manager',
        authorRole: 'Program Manager',
        text: 'Keep up the pace. On track for Q3 completion.',
        timestamp: '2024-07-23T09:00:00Z',
        isApprovalComment: false,
      },
    ],
    approvalStatus: 'Approved' as ApprovalStatus,
    approvedBy: 'jane.checker@org.com',
    approvedDate: '2024-07-23',
  },
  {
    id: 'upd-005',
    activityId: 'act-005',
    logframeId: 'log-001',
    progress: 50,
    status: 'In Progress' as ActivityStatus,
    updatedBy: 'david.okafor@org.com',
    updatedDate: '2024-07-21',
    notes: 'Community mobilization events held in 8 schools. PTAs officially registered in 6 schools.',
    evidence: [
      {
        id: 'ev-008',
        updateId: 'upd-005',
        type: 'Photo',
        fileName: 'pta_formation_events.zip',
        fileUrl: '/evidence/ev-008.zip',
        fileSizeKB: 20000,
        uploadedBy: 'david.okafor@org.com',
        uploadedDate: '2024-07-21',
        description: 'Photos from PTA formation community events',
        verified: false,
      },
    ],
    comments: [
      {
        id: 'cmt-006',
        updateId: 'upd-005',
        author: 'Monitoring Officer',
        authorRole: 'Program Manager',
        text: 'Need PTA registration certificates as verification.',
        timestamp: '2024-07-21T15:30:00Z',
        isApprovalComment: false,
      },
    ],
    approvalStatus: 'Needs Revision' as ApprovalStatus,
    rejectionReason: 'Missing formal PTA registration documents',
  },
  {
    id: 'upd-006',
    activityId: 'act-006',
    logframeId: 'log-002',
    progress: 60,
    status: 'In Progress' as ActivityStatus,
    updatedBy: 'emily.roberts@org.com',
    updatedDate: '2024-07-19',
    notes: 'Equipment procurement completed. Installation in progress at 15 facilities.',
    evidence: [
      {
        id: 'ev-009',
        updateId: 'upd-006',
        type: 'Report',
        fileName: 'equipment_installation_report.pdf',
        fileUrl: '/evidence/ev-009.pdf',
        fileSizeKB: 1800,
        uploadedBy: 'emily.roberts@org.com',
        uploadedDate: '2024-07-19',
        description: 'Equipment procurement and installation status report',
        verified: true,
        verifiedBy: 'supervisor@org.com',
        verifiedDate: '2024-07-20',
      },
    ],
    comments: [],
    approvalStatus: 'Approved' as ApprovalStatus,
    approvedBy: 'supervisor@org.com',
    approvedDate: '2024-07-20',
  },
];

export const getActivityUpdatesForLogframe = (logframeId: string): ActivityUpdate[] => {
  return sampleActivityUpdates.filter((au) => au.logframeId === logframeId);
};

export const getActivityUpdatesForActivity = (activityId: string): ActivityUpdate | undefined => {
  return sampleActivityUpdates.find((au) => au.activityId === activityId);
};

export const getPendingApprovals = (): ActivityUpdate[] => {
  return sampleActivityUpdates.filter((au) => au.approvalStatus === 'Pending');
};

export const getRecentUpdates = (days: number = 7): ActivityUpdate[] => {
  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - days);
  return sampleActivityUpdates.filter((au) => new Date(au.updatedDate) >= cutoffDate);
};

export const getOverdueActivities = (): ActivityUpdate[] => {
  const today = new Date().toISOString().split('T')[0];
  return sampleActivityUpdates.filter((au) => au.status !== 'Completed' && au.status !== 'Cancelled');
};
