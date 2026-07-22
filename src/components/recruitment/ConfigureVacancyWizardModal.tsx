import { useState } from 'react';
import type {
  Vacancy,
  VacancyConfiguration,
  RequiredDocumentSpec,
  ScreeningQuestionSpec,
  PipelineStageSpec,
} from '@/types/recruitment';
import {
  X,
  Check,
  ChevronRight,
  ChevronLeft,
  Plus,
  Trash2,
  ListChecks,
  FileCheck,
  HelpCircle,
  GitBranch,
  Users,
  CheckCircle,
} from 'lucide-react';
import { useRecruitmentTheme } from '@/hooks/useRecruitmentTheme';
import { cn } from '@/lib/utils';

interface ConfigureVacancyWizardModalProps {
  vacancy?: Vacancy;
  isOpen: boolean;
  onClose: () => void;
  onSave: (configuredVacancy: Partial<Vacancy>) => void;
}

export function ConfigureVacancyWizardModal({
  vacancy,
  isOpen,
  onClose,
  onSave,
}: ConfigureVacancyWizardModalProps) {
  const theme = useRecruitmentTheme();
  const [currentStep, setCurrentStep] = useState<number>(1);

  // Form State
  const [basicTitle, setBasicTitle] = useState(vacancy?.title || 'Community Health Officer');
  const [department, setDepartment] = useState(vacancy?.department || 'Health & Medical');
  const [program, setProgram] = useState(vacancy?.program || 'Outreach Project');
  const [dutyStation, setDutyStation] = useState(vacancy?.dutyStation || 'Sokoto State');
  const [employmentType, setEmploymentType] = useState(vacancy?.employmentType || 'Full-Time Permanent');
  const [grade, setGrade] = useState(vacancy?.grade || 'Grade 8');
  const [positionsCount, setPositionsCount] = useState(vacancy?.positionsCount || 2);
  const [aboutRole, setAboutRole] = useState(vacancy?.description?.aboutRole || '');

  // Step 1: Application Form
  const [appForm, setAppForm] = useState(
    vacancy?.config?.applicationForm || {
      personalInfo: {
        firstName: true,
        lastName: true,
        gender: true,
        dob: true,
        nationality: true,
        state: true,
        address: true,
        phone: true,
        email: true,
      },
      professional: {
        currentEmployer: true,
        currentPosition: true,
        yearsExperience: true,
        salaryExpectation: true,
        noticePeriod: true,
      },
      education: true,
      employmentHistory: true,
      certifications: true,
      languages: true,
      references: true,
      emergencyContact: true,
    }
  );

  // Step 2: Required Documents
  const defaultDocs: RequiredDocumentSpec[] = [
    { id: 'd1', name: 'Curriculum Vitae (CV)', required: true, maxSizeMb: 5, allowedFormats: ['PDF', 'DOCX'] },
    { id: 'd2', name: 'Cover Letter', required: true, maxSizeMb: 5, allowedFormats: ['PDF', 'DOCX'] },
    { id: 'd3', name: 'Passport Photograph', required: true, maxSizeMb: 2, allowedFormats: ['JPG', 'PNG'] },
    { id: 'd4', name: 'National ID / NIN', required: true, maxSizeMb: 3, allowedFormats: ['PDF', 'JPG', 'PNG'] },
    { id: 'd5', name: 'Degree Certificate', required: true, maxSizeMb: 10, allowedFormats: ['PDF'] },
    { id: 'd6', name: 'NYSC Certificate', required: false, maxSizeMb: 5, allowedFormats: ['PDF'] },
    { id: 'd7', name: 'Medical License', required: false, maxSizeMb: 5, allowedFormats: ['PDF'] },
    { id: 'd8', name: "Driver's License", required: false, maxSizeMb: 3, allowedFormats: ['PDF', 'JPG'] },
  ];
  const [requiredDocs, setRequiredDocs] = useState<RequiredDocumentSpec[]>(
    vacancy?.config?.requiredDocuments || defaultDocs
  );

  // Step 3: Screening Questions
  const defaultQuestions: ScreeningQuestionSpec[] = [
    { id: 'sq1', questionText: 'Are you willing to relocate to rural LGAs?', type: 'yes_no', required: true },
    { id: 'sq2', questionText: 'Years of relevant experience?', type: 'number', required: true },
    { id: 'sq3', questionText: 'Why should we hire you for this role?', type: 'text', required: true },
  ];
  const [screeningQuestions, setScreeningQuestions] = useState<ScreeningQuestionSpec[]>(
    vacancy?.config?.screeningQuestions || defaultQuestions
  );

  // Step 4: Interview Pipeline Stages
  const defaultStages: PipelineStageSpec[] = [
    { id: 'stg1', name: 'Application Review', type: 'Screening', order: 1 },
    { id: 'stg2', name: 'Phone Screening', type: 'Interview', order: 2 },
    { id: 'stg3', name: 'Written Technical Test', type: 'Assessment', order: 3 },
    { id: 'stg4', name: 'Panel Interview', type: 'Interview', order: 4 },
    { id: 'stg5', name: 'Reference Check', type: 'Verification', order: 5 },
    { id: 'stg6', name: 'Offer Stage', type: 'Offer', order: 6 },
    { id: 'stg7', name: 'Preboarding', type: 'Preboarding', order: 7 },
  ];
  const [pipelineStages, setPipelineStages] = useState<PipelineStageSpec[]>(
    vacancy?.config?.interviewPipeline || defaultStages
  );

  // Step 5: Hiring Team
  const [hiringTeamRecruiter, setHiringTeamRecruiter] = useState('Aisha Mohammed (HR Lead)');
  const [hiringTeamManager, setHiringTeamManager] = useState('Dr. Aminu Bello (Health Director)');
  const [hiringTeamInterviewers, setHiringTeamInterviewers] = useState('Grace Danjuma, Aisha Mohammed');
  const [hiringTeamApprovers, setHiringTeamApprovers] = useState('Fatima Aliyu (Finance), Country Director');

  // Step 6: Approval Engine
  const approvalWorkflow = vacancy?.config?.approvalWorkflow || [
    { role: 'HR', approverName: 'Aisha Mohammed', status: 'Approved', date: '2026-07-01' },
    { role: 'Program Manager', approverName: 'Dr. Aminu Bello', status: 'Approved', date: '2026-07-02' },
    { role: 'Finance', approverName: 'Fatima Aliyu', status: 'Pending' },
    { role: 'Director', approverName: 'Country Director', status: 'Pending' },
  ];

  if (!isOpen) return null;

  const steps = [
    { number: 1, title: 'Application Form', icon: ListChecks },
    { number: 2, title: 'Required Documents', icon: FileCheck },
    { number: 3, title: 'Screening Questions', icon: HelpCircle },
    { number: 4, title: 'Interview Pipeline', icon: GitBranch },
    { number: 5, title: 'Hiring Team', icon: Users },
    { number: 6, title: 'Approval Workflow', icon: CheckCircle },
  ];

  // Helper functions for dynamic lists
  const handleAddQuestion = () => {
    setScreeningQuestions([
      ...screeningQuestions,
      { id: `sq_${Date.now()}`, questionText: 'New Screening Question', type: 'yes_no', required: true },
    ]);
  };

  const handleRemoveQuestion = (id: string) => {
    setScreeningQuestions(screeningQuestions.filter((q) => q.id !== id));
  };

  const handleAddStage = () => {
    const nextOrder = pipelineStages.length + 1;
    setPipelineStages([
      ...pipelineStages,
      { id: `stg_${Date.now()}`, name: 'New Pipeline Stage', type: 'Interview', order: nextOrder },
    ]);
  };

  const handleRemoveStage = (id: string) => {
    setPipelineStages(pipelineStages.filter((s) => s.id !== id));
  };

  const handleSaveAll = () => {
    const config: VacancyConfiguration = {
      applicationForm: appForm,
      requiredDocuments: requiredDocs,
      screeningQuestions,
      interviewPipeline: pipelineStages,
      hiringTeam: {
        recruiters: [hiringTeamRecruiter],
        hiringManagers: [hiringTeamManager],
        interviewers: hiringTeamInterviewers.split(',').map((s) => s.trim()),
        approvers: hiringTeamApprovers.split(',').map((s) => s.trim()),
      },
      approvalWorkflow: approvalWorkflow as any,
    };

    onSave({
      id: vacancy?.id || `vac-${Date.now()}`,
      title: basicTitle,
      department,
      program,
      dutyStation,
      employmentType: employmentType as any,
      grade,
      positionsCount,
      description: {
        aboutRole: aboutRole || 'Responsible for community outreach and healthcare services.',
        responsibilities: ['Lead health initiatives', 'Coordinate with local centers'],
        requirements: ['B.Sc in Community Health or related field', 'Minimum 3 years experience'],
        benefits: ['Health insurance', 'Pension match', 'Hazard allowance'],
      },
      dates: vacancy?.dates || { openingDate: '2026-07-20', closingDate: '2026-08-30', expectedStartDate: '2026-09-15' },
      salary: vacancy?.salary || { min: 450000, max: 650000, currency: 'NGN', visibility: 'Visible' },
      status: vacancy?.status || 'Open',
      config,
      metrics: vacancy?.metrics || { viewsCount: 1, applicationsCount: 0 },
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white dark:bg-gray-900 rounded-3xl border border-gray-100 dark:border-gray-800 shadow-2xl w-full max-w-5xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Modal Header */}
        <div
          className="px-6 py-5 border-b border-white/10 flex items-center justify-between text-white"
          style={theme.styles.secondarySurface}
        >
          <div>
            <span className="text-xs font-semibold text-white/70 uppercase tracking-widest">Vacancy Configuration Wizard</span>
            <h2 className="text-xl font-bold">{basicTitle}</h2>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full transition-colors text-gray-300">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Wizard Stepper Header */}
        <div className="bg-gray-50 dark:bg-gray-800/60 border-b border-gray-100 dark:border-gray-800 px-6 py-3 overflow-x-auto">
          <div className="flex items-center gap-2 min-w-max">
            {steps.map((step) => {
              const Icon = step.icon;
              const isCurrent = currentStep === step.number;
              const isDone = currentStep > step.number;

              return (
                <button
                  key={step.number}
                  onClick={() => setCurrentStep(step.number)}
                  className={cn(
                    'flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold transition-all',
                    isCurrent
                      ? 'text-white shadow-md'
                      : isDone
                        ? 'text-white opacity-80'
                      : 'text-gray-500 hover:bg-gray-200 dark:hover:bg-gray-700'
                  )}
                  style={isCurrent ? theme.styles.primarySurface : {}}
                >
                  <div
                    className={cn(
                      'w-5 h-5 rounded-full flex items-center justify-center text-[10px]',
                      isCurrent
                        ? 'bg-white text-emerald-700'
                        : isDone
                        ? 'bg-emerald-600 text-white'
                        : 'bg-gray-200 dark:bg-gray-700 text-gray-600'
                    )}
                  >
                    {isDone ? <Check className="w-3 h-3" /> : step.number}
                  </div>
                  <Icon className="w-3.5 h-3.5" />
                  <span>{step.title}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Wizard Step Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-6">
          {/* Basic Job Details Bar */}
          {currentStep === 1 && (
            <div className="bg-emerald-50/40 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/40 p-4 rounded-2xl space-y-4 mb-6">
              <h4 className="text-xs font-bold text-emerald-900 dark:text-emerald-300 uppercase tracking-wider">Basic Vacancy Setup</h4>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <div>
                  <label className="text-[11px] font-semibold text-gray-600 dark:text-gray-400">Job Title</label>
                  <input
                    type="text"
                    value={basicTitle}
                    onChange={(e) => setBasicTitle(e.target.value)}
                    className="w-full text-xs p-2 border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-900 font-semibold"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-gray-600 dark:text-gray-400">Department</label>
                  <input
                    type="text"
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    className="w-full text-xs p-2 border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-900"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-gray-600 dark:text-gray-400">Program / Project</label>
                  <input
                    type="text"
                    value={program}
                    onChange={(e) => setProgram(e.target.value)}
                    className="w-full text-xs p-2 border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-900"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-gray-600 dark:text-gray-400">Duty Station</label>
                  <input
                    type="text"
                    value={dutyStation}
                    onChange={(e) => setDutyStation(e.target.value)}
                    className="w-full text-xs p-2 border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-900"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-gray-600 dark:text-gray-400">Employment Type</label>
                  <input
                    type="text"
                    value={employmentType}
                    onChange={(e) => setEmploymentType(e.target.value as any)}
                    className="w-full text-xs p-2 border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-900"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-gray-600 dark:text-gray-400">Grade Level</label>
                  <input
                    type="text"
                    value={grade}
                    onChange={(e) => setGrade(e.target.value)}
                    className="w-full text-xs p-2 border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-900"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-gray-600 dark:text-gray-400">Positions Count</label>
                  <input
                    type="number"
                    value={positionsCount}
                    onChange={(e) => setPositionsCount(parseInt(e.target.value) || 1)}
                    className="w-full text-xs p-2 border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-900"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-gray-600 dark:text-gray-400">Short Role Overview</label>
                  <input
                    type="text"
                    value={aboutRole}
                    onChange={(e) => setAboutRole(e.target.value)}
                    placeholder="Brief role summary..."
                    className="w-full text-xs p-2 border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-900"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 1: APPLICATION FORM */}
          {currentStep === 1 && (
            <div className="space-y-6">
              <div>
                <h3 className="text-base font-bold text-gray-900 dark:text-white">Step 1: Application Form Fields</h3>
                <p className="text-xs text-gray-500">Select which data sections applicants are required to fill out on the public portal.</p>
              </div>

              {/* Personal Information Checkboxes */}
              <div className="bg-white dark:bg-gray-800 p-4 rounded-xl border border-gray-100 dark:border-gray-700 space-y-3">
                <h4 className="text-xs font-bold text-gray-800 dark:text-gray-200">Personal Information Fields</h4>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                  {Object.entries(appForm.personalInfo).map(([key, val]) => (
                    <label key={key} className="flex items-center gap-2 capitalize text-gray-700 dark:text-gray-300 font-medium">
                      <input
                        type="checkbox"
                        checked={val}
                        onChange={(e) =>
                          setAppForm({
                            ...appForm,
                            personalInfo: { ...appForm.personalInfo, [key]: e.target.checked },
                          })
                        }
                        className="rounded text-emerald-600 focus:ring-emerald-500"
                      />
                      <span>{key}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Professional Information Checkboxes */}
              <div className="bg-white dark:bg-gray-800 p-4 rounded-xl border border-gray-100 dark:border-gray-700 space-y-3">
                <h4 className="text-xs font-bold text-gray-800 dark:text-gray-200">Professional Experience Fields</h4>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                  {Object.entries(appForm.professional).map(([key, val]) => (
                    <label key={key} className="flex items-center gap-2 capitalize text-gray-700 dark:text-gray-300 font-medium">
                      <input
                        type="checkbox"
                        checked={val}
                        onChange={(e) =>
                          setAppForm({
                            ...appForm,
                            professional: { ...appForm.professional, [key]: e.target.checked },
                          })
                        }
                        className="rounded text-emerald-600 focus:ring-emerald-500"
                      />
                      <span>{key.replace(/([A-Z])/g, ' $1')}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Dynamic Repeatable Sections */}
              <div className="bg-white dark:bg-gray-800 p-4 rounded-xl border border-gray-100 dark:border-gray-700 space-y-3">
                <h4 className="text-xs font-bold text-gray-800 dark:text-gray-200">Dynamic Repeatable Sections</h4>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                  {[
                    { key: 'education', label: 'Education History' },
                    { key: 'employmentHistory', label: 'Employment History' },
                    { key: 'certifications', label: 'Professional Certifications' },
                    { key: 'languages', label: 'Languages Spoken' },
                    { key: 'references', label: 'Professional References' },
                    { key: 'emergencyContact', label: 'Emergency Contact' },
                  ].map((sec) => (
                    <label key={sec.key} className="flex items-center gap-2 text-gray-700 dark:text-gray-300 font-medium">
                      <input
                        type="checkbox"
                        checked={(appForm as any)[sec.key]}
                        onChange={(e) =>
                          setAppForm({
                            ...appForm,
                            [sec.key]: e.target.checked,
                          })
                        }
                        className="rounded text-emerald-600 focus:ring-emerald-500"
                      />
                      <span>{sec.label}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: REQUIRED DOCUMENTS */}
          {currentStep === 2 && (
            <div className="space-y-6">
              <div>
                <h3 className="text-base font-bold text-gray-900 dark:text-white">Step 2: Required & Optional Documents</h3>
                <p className="text-xs text-gray-500">Configure file upload requirements for candidate submissions.</p>
              </div>

              <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 overflow-hidden">
                <table className="w-full text-xs text-left">
                  <thead className="bg-gray-50 dark:bg-gray-900 text-gray-600 dark:text-gray-400 font-bold border-b border-gray-100 dark:border-gray-800">
                    <tr>
                      <th className="p-3">Document Name</th>
                      <th className="p-3">Requirement Type</th>
                      <th className="p-3">Max Size (MB)</th>
                      <th className="p-3">Allowed Formats</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                    {requiredDocs.map((doc, idx) => (
                      <tr key={doc.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                        <td className="p-3 font-semibold text-gray-900 dark:text-white">{doc.name}</td>
                        <td className="p-3">
                          <select
                            value={doc.required ? 'Required' : 'Optional'}
                            onChange={(e) => {
                              const updated = [...requiredDocs];
                              updated[idx].required = e.target.value === 'Required';
                              setRequiredDocs(updated);
                            }}
                            className={cn(
                              'px-2 py-1 rounded-md text-[11px] font-bold border-0',
                              doc.required ? 'bg-emerald-100 text-emerald-800' : 'bg-gray-100 text-gray-600'
                            )}
                          >
                            <option value="Required">Required</option>
                            <option value="Optional">Optional</option>
                          </select>
                        </td>
                        <td className="p-3">
                          <input
                            type="number"
                            value={doc.maxSizeMb}
                            onChange={(e) => {
                              const updated = [...requiredDocs];
                              updated[idx].maxSizeMb = parseInt(e.target.value) || 5;
                              setRequiredDocs(updated);
                            }}
                            className="w-16 p-1 text-xs border border-gray-200 dark:border-gray-700 rounded bg-white dark:bg-gray-900"
                          />
                        </td>
                        <td className="p-3 text-gray-500 font-mono text-[11px]">
                          {doc.allowedFormats.join(', ')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* STEP 3: SCREENING QUESTIONS */}
          {currentStep === 3 && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-gray-900 dark:text-white">Step 3: Screening Questions</h3>
                  <p className="text-xs text-gray-500">Ask candidates pre-qualification questions before HR review.</p>
                </div>
                <button
                  onClick={handleAddQuestion}
                  className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg flex items-center gap-1.5"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Question
                </button>
              </div>

              <div className="space-y-3">
                {screeningQuestions.map((q, idx) => (
                  <div key={q.id} className="bg-white dark:bg-gray-800 p-4 rounded-xl border border-gray-100 dark:border-gray-700 flex flex-col sm:flex-row items-start sm:items-center gap-4">
                    <div className="flex-1 w-full space-y-1">
                      <label className="text-[11px] font-semibold text-gray-500">Question #{idx + 1}</label>
                      <input
                        type="text"
                        value={q.questionText}
                        onChange={(e) => {
                          const updated = [...screeningQuestions];
                          updated[idx].questionText = e.target.value;
                          setScreeningQuestions(updated);
                        }}
                        className="w-full text-xs p-2 border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-900 font-medium"
                      />
                    </div>
                    <div className="w-36">
                      <label className="text-[11px] font-semibold text-gray-500">Answer Type</label>
                      <select
                        value={q.type}
                        onChange={(e) => {
                          const updated = [...screeningQuestions];
                          updated[idx].type = e.target.value as any;
                          setScreeningQuestions(updated);
                        }}
                        className="w-full text-xs p-2 border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-900"
                      >
                        <option value="yes_no">Yes / No</option>
                        <option value="number">Number</option>
                        <option value="text">Long Answer</option>
                        <option value="currency">Currency</option>
                      </select>
                    </div>
                    <button
                      onClick={() => handleRemoveQuestion(q.id)}
                      className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/40 rounded-lg self-end sm:self-center"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* STEP 4: INTERVIEW PIPELINE */}
          {currentStep === 4 && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-gray-900 dark:text-white">Step 4: Interview & Pipeline Stages</h3>
                  <p className="text-xs text-gray-500">Configure recruitment pipeline stages from application receipt to onboarding.</p>
                </div>
                <button
                  onClick={handleAddStage}
                  className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg flex items-center gap-1.5"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Stage
                </button>
              </div>

              <div className="space-y-2">
                {pipelineStages.map((stg, idx) => (
                  <div key={stg.id} className="bg-white dark:bg-gray-800 p-3 rounded-xl border border-gray-100 dark:border-gray-700 flex items-center justify-between gap-3 text-xs">
                    <div className="flex items-center gap-3">
                      <span className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-800 font-bold flex items-center justify-center text-xs">
                        {idx + 1}
                      </span>
                      <input
                        type="text"
                        value={stg.name}
                        onChange={(e) => {
                          const updated = [...pipelineStages];
                          updated[idx].name = e.target.value;
                          setPipelineStages(updated);
                        }}
                        className="p-1.5 border border-gray-200 dark:border-gray-700 rounded-md bg-white dark:bg-gray-900 font-semibold text-gray-900 dark:text-white w-52"
                      />
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="px-2.5 py-1 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 rounded-md font-medium text-[11px]">
                        {stg.type}
                      </span>
                      <button onClick={() => handleRemoveStage(stg.id)} className="text-red-500 hover:bg-red-50 p-1 rounded">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* STEP 5: HIRING TEAM */}
          {currentStep === 5 && (
            <div className="space-y-6">
              <div>
                <h3 className="text-base font-bold text-gray-900 dark:text-white">Step 5: Assign Hiring Team</h3>
                <p className="text-xs text-gray-500">Designate recruiters, hiring managers, interviewers, and final decision approvers.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div className="bg-white dark:bg-gray-800 p-4 rounded-xl border border-gray-100 dark:border-gray-700 space-y-1">
                  <label className="font-bold text-gray-700 dark:text-gray-200">Lead Recruiter</label>
                  <input
                    type="text"
                    value={hiringTeamRecruiter}
                    onChange={(e) => setHiringTeamRecruiter(e.target.value)}
                    className="w-full p-2 border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-900"
                  />
                </div>
                <div className="bg-white dark:bg-gray-800 p-4 rounded-xl border border-gray-100 dark:border-gray-700 space-y-1">
                  <label className="font-bold text-gray-700 dark:text-gray-200">Hiring Manager</label>
                  <input
                    type="text"
                    value={hiringTeamManager}
                    onChange={(e) => setHiringTeamManager(e.target.value)}
                    className="w-full p-2 border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-900"
                  />
                </div>
                <div className="bg-white dark:bg-gray-800 p-4 rounded-xl border border-gray-100 dark:border-gray-700 space-y-1 md:col-span-2">
                  <label className="font-bold text-gray-700 dark:text-gray-200">Interviewers (Comma separated)</label>
                  <input
                    type="text"
                    value={hiringTeamInterviewers}
                    onChange={(e) => setHiringTeamInterviewers(e.target.value)}
                    className="w-full p-2 border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-900"
                  />
                </div>
                <div className="bg-white dark:bg-gray-800 p-4 rounded-xl border border-gray-100 dark:border-gray-700 space-y-1 md:col-span-2">
                  <label className="font-bold text-gray-700 dark:text-gray-200">Approvers (Comma separated)</label>
                  <input
                    type="text"
                    value={hiringTeamApprovers}
                    onChange={(e) => setHiringTeamApprovers(e.target.value)}
                    className="w-full p-2 border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-900"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 6: APPROVAL WORKFLOW */}
          {currentStep === 6 && (
            <div className="space-y-6">
              <div>
                <h3 className="text-base font-bold text-gray-900 dark:text-white">Step 6: Approval Engine Workflow</h3>
                <p className="text-xs text-gray-500">WorkLyst approval routing before vacancy is published publicly.</p>
              </div>

              <div className="bg-emerald-50/50 dark:bg-emerald-950/20 p-5 rounded-2xl border border-emerald-100 dark:border-emerald-900/50 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-emerald-900 dark:text-emerald-300">Approval Chain Progress</span>
                  <span className="text-xs font-bold text-emerald-600">2 of 4 Approved</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                  {approvalWorkflow.map((step, i) => (
                    <div key={i} className="bg-white dark:bg-gray-800 p-3 rounded-xl border border-gray-100 dark:border-gray-700 space-y-1 text-center">
                      <span className="text-[10px] font-bold uppercase text-gray-400">{step.role}</span>
                      <p className="text-xs font-bold text-gray-900 dark:text-white">{step.approverName}</p>
                      <span
                        className={cn(
                          'inline-block px-2 py-0.5 rounded text-[10px] font-bold mt-1',
                          step.status === 'Approved' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                        )}
                      >
                        {step.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer Navigation */}
        <div className="px-6 py-4 border-t border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-900 flex items-center justify-between">
          <button
            disabled={currentStep === 1}
            onClick={() => setCurrentStep((prev) => Math.max(1, prev - 1))}
            className="px-4 py-2 bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 text-gray-700 dark:text-gray-200 text-xs font-semibold rounded-xl flex items-center gap-1 disabled:opacity-40"
          >
            <ChevronLeft className="w-4 h-4" /> Previous Step
          </button>

          <div className="flex items-center gap-2">
            {currentStep < 6 ? (
              <button
                onClick={() => setCurrentStep((prev) => Math.min(6, prev + 1))}
                className="px-5 py-2 text-white text-xs font-semibold rounded-xl flex items-center gap-1 shadow-md transition-opacity hover:opacity-90"
                style={theme.styles.primaryBtn}
              >
                Next Step <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                onClick={handleSaveAll}
                className="px-6 py-2.5 text-white text-xs font-bold rounded-xl flex items-center gap-2 shadow-lg transition-opacity hover:opacity-90"
                style={theme.styles.primaryBtn}
              >
                <CheckCircle className="w-4 h-4" /> Save & Publish Vacancy Config
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
