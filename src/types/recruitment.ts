export type VacancyStatus = 'Draft' | 'Open' | 'Closed' | 'Paused' | 'Filled' | 'Archived';

export type EmploymentType = 'Full-Time Permanent' | 'Part-Time' | 'Contract' | 'Probation' | 'Full-Time Contract';

export type CandidateStage =
  | 'Applied'
  | 'Application Received'
  | 'Screening'
  | 'Shortlisted'
  | 'In Progress'
  | 'Interview Scheduled'
  | 'Interview'
  | 'Phone Screening'
  | 'Written Test'
  | 'Panel Interview'
  | 'Technical Interview'
  | 'Assessment'
  | 'Reference Check'
  | 'Offer Pending'
  | 'Offer Sent'
  | 'Job Offer'
  | 'Offer Accepted'
  | 'Preboarding'
  | 'Onboarding'
  | 'Hired'
  | 'Rejected'
  | 'Talent Pool';

export type InterviewType = 'Physical' | 'Google Meet' | 'Microsoft Teams' | 'Zoom' | 'Telephone' | 'Custom';

export type InterviewStatus = 'Scheduled' | 'Completed' | 'Cancelled' | 'Rescheduled' | 'No Show' | 'Needs Feedback';

export interface SalaryConfig {
  min: number;
  max: number;
  currency: string;
  visibility: 'Visible' | 'Hidden' | 'Negotiable';
}

export interface VacancyDescription {
  aboutRole: string;
  responsibilities: string[];
  requirements: string[];
  benefits: string[];
}

export interface VacancyDates {
  openingDate: string;
  closingDate: string;
  expectedStartDate: string;
}

export interface ApplicationFormConfig {
  personalInfo: {
    firstName: boolean;
    lastName: boolean;
    gender: boolean;
    dob: boolean;
    nationality: boolean;
    state: boolean;
    address: boolean;
    phone: boolean;
    email: boolean;
  };
  professional: {
    currentEmployer: boolean;
    currentPosition: boolean;
    yearsExperience: boolean;
    salaryExpectation: boolean;
    noticePeriod: boolean;
  };
  education: boolean;
  employmentHistory: boolean;
  certifications: boolean;
  languages: boolean;
  references: boolean;
  emergencyContact: boolean;
}

export interface RequiredDocumentSpec {
  id: string;
  name: string;
  required: boolean;
  maxSizeMb: number;
  allowedFormats: string[];
}

export interface ScreeningQuestionSpec {
  id: string;
  questionText: string;
  type: 'yes_no' | 'number' | 'text' | 'currency';
  required: boolean;
  options?: string[];
}

export interface PipelineStageSpec {
  id: string;
  name: string;
  type: string;
  order: number;
  color?: string;
}

export interface HiringTeamConfig {
  recruiters: string[];
  hiringManagers: string[];
  interviewers: string[];
  approvers: string[];
}

export interface ApprovalStep {
  role: 'HR' | 'Program Manager' | 'Finance' | 'Director';
  approverName: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  date?: string;
}

export interface VacancyConfiguration {
  applicationForm: ApplicationFormConfig;
  requiredDocuments: RequiredDocumentSpec[];
  screeningQuestions: ScreeningQuestionSpec[];
  interviewPipeline: PipelineStageSpec[];
  hiringTeam: HiringTeamConfig;
  approvalWorkflow: ApprovalStep[];
}

export interface Vacancy {
  id: string;
  slug: string;
  title: string;
  department: string;
  program: string;
  dutyStation: string;
  employmentType: EmploymentType;
  grade: string;
  reportsTo: string;
  positionsCount: number;
  description: VacancyDescription;
  dates: VacancyDates;
  salary: SalaryConfig;
  status: VacancyStatus;
  config: VacancyConfiguration;
  metrics: {
    viewsCount: number;
    applicationsCount: number;
  };
}

export interface CandidateEducation {
  institution: string;
  degree: string;
  fieldOfStudy: string;
  graduationYear: string;
}

export interface CandidateEmployment {
  company: string;
  role: string;
  startDate: string;
  endDate?: string;
  current: boolean;
}

export interface CandidateCertification {
  title: string;
  issuingOrganization: string;
  year: string;
}

export interface CandidateLanguage {
  language: string;
  proficiency: 'Basic' | 'Intermediate' | 'Fluent' | 'Native';
}

export interface CandidateReference {
  name: string;
  organization: string;
  relationship: string;
  phone: string;
  email: string;
}

export interface CandidateDocument {
  id: string;
  documentType: string;
  fileName: string;
  fileSize: string;
  uploadedAt: string;
  fileUrl: string;
}

export interface CandidateActivityLog {
  id: string;
  timestamp: string;
  author: string;
  action: string;
  details: string;
}

export interface CandidateNote {
  id: string;
  author: string;
  timestamp: string;
  content: string;
}

export interface InterviewEvaluation {
  id: string;
  interviewId: string;
  interviewerName: string;
  interviewerRole: string;
  rating: number; // 1-5
  categoryScores?: {
    communication: number;
    technicalKnowledge: number;
    experience: number;
    leadership: number;
    cultureFit: number;
  };
  notes: string;
  recommendation: 'Hire' | 'Next Stage' | 'Reject' | 'Hold';
  date: string;
}

export interface OfferDetails {
  id: string;
  vacancyId: string;
  candidateId: string;
  salaryOffered: number;
  currency: string;
  startDate: string;
  status: 'Draft' | 'Sent' | 'Accepted' | 'Declined';
  offerLetterUrl?: string;
  sentDate?: string;
  signedDate?: string;
}

export interface FullCandidate {
  id: string;
  applicantCode: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  gender: 'Male' | 'Female' | 'Other';
  dob: string;
  nationality: string;
  state: string;
  address: string;
  
  // Professional
  currentEmployer: string;
  currentPosition: string;
  yearsExperience: number;
  salaryExpectation: number;
  noticePeriod: string;
  
  // Dynamic fields
  education: CandidateEducation[];
  employmentHistory: CandidateEmployment[];
  certifications: CandidateCertification[];
  languages: CandidateLanguage[];
  references: CandidateReference[];
  emergencyContact: {
    name: string;
    relationship: string;
    phone: string;
  };
  
  // Vacancy relation & tracking
  vacancyId: string;
  vacancyTitle: string;
  dateApplied: string;
  stage: CandidateStage;
  source: string;
  avatar?: string;
  
  // Application details
  uploadedDocuments: CandidateDocument[];
  screeningAnswers: Record<string, string | number | boolean>;
  notes: CandidateNote[];
  activityLogs: CandidateActivityLog[];
  interviewScores: InterviewEvaluation[];
  offer?: OfferDetails;
}

export interface InterviewAttachment {
  id: string;
  name: string;
  url: string;
  size?: string;
}

export interface VenueDetails {
  officeLocation?: string;
  building: string;
  floor?: string;
  room?: string;
  address?: string;
  directions?: string;
  gpsCoordinates?: string;
  receptionContact?: string;
}

export interface ScheduledInterview {
  id: string;
  candidateId: string;
  candidateName: string;
  candidateEmail?: string;
  vacancyId?: string;
  vacancyTitle: string;
  department?: string;
  stageName: string;
  interviewRound?: string;
  interviewType: InterviewType;
  meetingProvider?: 'Google Meet' | 'Microsoft Teams' | 'Zoom' | 'Telephone' | 'Custom';
  meetingId?: string;
  scheduledDate: string; // YYYY-MM-DD
  scheduledTime: string; // HH:MM AM/PM
  durationMinutes: number;
  timezone: string;
  location: string; // Google Meet URL or Venue String
  venueDetails?: VenueDetails;
  interviewers: string[];
  instructions?: string;
  internalNotes?: string;
  attachments?: InterviewAttachment[];
  status: InterviewStatus;
  evaluations: InterviewEvaluation[];
  previousStage?: CandidateStage;
  rescheduleReason?: string;
  cancellationReason?: string;
  createdAt?: string;
}

export interface PreboardingTask {
  id: string;
  title: string;
  category: 'Bank Details' | 'Tax Info' | 'Medicals' | 'Certificates' | 'Sign Documents';
  completed: boolean;
  dueDate: string;
}

export interface PreboardingRecord {
  id: string;
  candidateId: string;
  candidateName: string;
  email: string;
  jobTitle: string;
  department: string;
  expectedStartDate: string;
  status: 'In Progress' | 'Completed';
  tasks: PreboardingTask[];
  assignedEmployeeNumber?: string;
  assignedSupervisor?: string;
}
