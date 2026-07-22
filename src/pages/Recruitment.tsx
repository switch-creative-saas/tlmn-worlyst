import { useState } from 'react';
import { HrPageShell } from '@/components/layout/HrPageShell';
import { useRecruitmentTheme } from '@/hooks/useRecruitmentTheme';
import type {
  Vacancy,
  VacancyStatus,
  FullCandidate,
  CandidateStage,
  ScheduledInterview,
  InterviewEvaluation,
  OfferDetails,
} from '@/types/recruitment';
import {
  mockVacancies,
  mockCandidates,
  mockInterviews,
} from '@/data/recruitmentData';

import { RecruitmentDashboardTab } from '@/components/recruitment/RecruitmentDashboardTab';
import { VacanciesTab } from '@/components/recruitment/VacanciesTab';
import { ConfigureVacancyWizardModal } from '@/components/recruitment/ConfigureVacancyWizardModal';
import { CandidatesTab } from '@/components/recruitment/CandidatesTab';
import { CandidateProfileModal } from '@/components/recruitment/CandidateProfileModal';
import { InterviewsTab } from '@/components/recruitment/InterviewsTab';
import { ScheduleInterviewWizardModal } from '@/components/recruitment/ScheduleInterviewWizardModal';
import { CancelInterviewModal } from '@/components/recruitment/CancelInterviewModal';
import { ViewInterviewDetailsModal } from '@/components/recruitment/ViewInterviewDetailsModal';
import { RejectCandidateModal } from '@/components/recruitment/RejectCandidateModal';
import { RequestDocumentsModal } from '@/components/recruitment/RequestDocumentsModal';
import { ShareVacancyModal } from '@/components/recruitment/ShareVacancyModal';
import { OfferAndPreboardingModal } from '@/components/recruitment/OfferAndPreboardingModal';
import { CareerPortalCmsTab } from '@/components/recruitment/CareerPortalCmsTab';

import {
  LayoutDashboard,
  Briefcase,
  Users,
  Calendar,
  SlidersHorizontal,
  Globe,
  Palette,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

type TabKey = 'Dashboard' | 'Vacancies' | 'Candidates' | 'Interviews' | 'Configuration' | 'CareerPortal';

export function Recruitment() {
  const theme = useRecruitmentTheme();
  const [activeTab, setActiveTab] = useState<TabKey>('Dashboard');

  // Core State
  const [vacancies, setVacancies] = useState<Vacancy[]>(mockVacancies);
  const [candidates, setCandidates] = useState<FullCandidate[]>(mockCandidates);
  const [interviews, setInterviews] = useState<ScheduledInterview[]>(mockInterviews);

  // Filters State
  const [selectedVacancyFilter, setSelectedVacancyFilter] = useState<string>('All');

  // Modal States
  const [configWizardOpen, setConfigWizardOpen] = useState<boolean>(false);
  const [editingVacancy, setEditingVacancy] = useState<Vacancy | undefined>(undefined);

  const [shareModalOpen, setShareModalOpen] = useState<boolean>(false);
  const [sharingVacancy, setSharingVacancy] = useState<Vacancy | null>(null);

  const [candidateModalOpen, setCandidateModalOpen] = useState<boolean>(false);
  const [selectedCandidate, setSelectedCandidate] = useState<FullCandidate | null>(null);

  const [offerModalOpen, setOfferModalOpen] = useState<boolean>(false);
  const [offeringCandidate, setOfferingCandidate] = useState<FullCandidate | null>(null);

  // Unified Schedule / Edit Interview Wizard Modal state
  const [scheduleWizardOpen, setScheduleWizardOpen] = useState<boolean>(false);
  const [schedulingCandidate, setSchedulingCandidate] = useState<FullCandidate | null>(null);
  const [editingInterview, setEditingInterview] = useState<ScheduledInterview | null>(null);

  // Cancel Interview Modal state
  const [cancelInterviewModalOpen, setCancelInterviewModalOpen] = useState<boolean>(false);
  const [cancellingInterview, setCancellingInterview] = useState<ScheduledInterview | null>(null);

  // View Interview Details Modal state
  const [viewInterviewModalOpen, setViewInterviewModalOpen] = useState<boolean>(false);
  const [viewingInterview, setViewingInterview] = useState<ScheduledInterview | null>(null);

  const [rejectModalOpen, setRejectModalOpen] = useState<boolean>(false);
  const [rejectingCandidate, setRejectingCandidate] = useState<FullCandidate | null>(null);

  const [requestDocsModalOpen, setRequestDocsModalOpen] = useState<boolean>(false);
  const [requestDocsCandidate, setRequestDocsCandidate] = useState<FullCandidate | null>(null);

  // Navigation handlers
  const handleOpenConfigureWizard = (vacancy?: Vacancy) => {
    setEditingVacancy(vacancy);
    setConfigWizardOpen(true);
  };

  const handleOpenShareModal = (vacancy: Vacancy) => {
    setSharingVacancy(vacancy);
    setShareModalOpen(true);
  };

  const handleViewApplicants = (vacancyTitle: string) => {
    setSelectedVacancyFilter(vacancyTitle);
    setActiveTab('Candidates');
  };

  const handlePreviewPublicPortal = (vacancy: Vacancy) => {
    window.open(`/jobs/${vacancy.slug}`, '_blank');
  };

  const handleUpdateVacancyStatus = (id: string, status: VacancyStatus) => {
    setVacancies((prev) => prev.map((v) => (v.id === id ? { ...v, status } : v)));
  };

  const handleDuplicateVacancy = (vacancy: Vacancy) => {
    const duplicated: Vacancy = {
      ...vacancy,
      id: `vac-${Date.now()}`,
      title: `${vacancy.title} (Copy)`,
      status: 'Draft',
      metrics: { viewsCount: 0, applicationsCount: 0 },
    };
    setVacancies([duplicated, ...vacancies]);
  };

  const handleSaveVacancyConfig = (configured: Partial<Vacancy>) => {
    if (editingVacancy) {
      setVacancies((prev) =>
        prev.map((v) => (v.id === editingVacancy.id ? ({ ...v, ...configured } as Vacancy) : v))
      );
    } else {
      setVacancies([configured as Vacancy, ...vacancies]);
    }
  };

  // Candidate stage update without recreation
  const handleUpdateCandidateStage = (
    candidateId: string,
    newStage: CandidateStage,
    customLogDetails?: string
  ) => {
    setCandidates((prev) =>
      prev.map((c) =>
        c.id === candidateId
          ? {
              ...c,
              stage: newStage,
              activityLogs: [
                {
                  id: `al_${Date.now()}`,
                  timestamp: new Date().toLocaleString(),
                  author: 'HR Officer',
                  action: `Stage Moved to ${newStage}`,
                  details: customLogDetails || `Candidate progressed to stage ${newStage}`,
                },
                ...c.activityLogs,
              ],
            }
          : c
      )
    );
    if (selectedCandidate && selectedCandidate.id === candidateId) {
      setSelectedCandidate((prev) =>
        prev
          ? {
              ...prev,
              stage: newStage,
              activityLogs: [
                {
                  id: `al_${Date.now()}`,
                  timestamp: new Date().toLocaleString(),
                  author: 'HR Officer',
                  action: `Stage Moved to ${newStage}`,
                  details: customLogDetails || `Candidate progressed to stage ${newStage}`,
                },
                ...prev.activityLogs,
              ],
            }
          : null
      );
    }
  };

  const handleAddCandidateNote = (candidateId: string, noteText: string) => {
    const newNote = {
      id: `n_${Date.now()}`,
      author: 'HR Officer',
      timestamp: new Date().toLocaleString(),
      content: noteText,
    };
    setCandidates((prev) =>
      prev.map((c) => (c.id === candidateId ? { ...c, notes: [newNote, ...c.notes] } : c))
    );
    if (selectedCandidate && selectedCandidate.id === candidateId) {
      setSelectedCandidate((prev) => (prev ? { ...prev, notes: [newNote, ...prev.notes] } : null));
    }
  };

  // ── Unified Schedule / Edit Interview Handlers ──
  const handleOpenScheduleWizard = (cand?: FullCandidate | null, interviewToEdit?: ScheduledInterview | null) => {
    setSchedulingCandidate(cand || null);
    setEditingInterview(interviewToEdit || null);
    setScheduleWizardOpen(true);
  };

  const handleScheduleWizardSubmit = (
    scheduledInt: ScheduledInterview,
    newStage: CandidateStage,
    logDetails: string,
    isReschedule?: boolean
  ) => {
    if (isReschedule) {
      setInterviews((prev) =>
        prev.map((i) => (i.id === scheduledInt.id ? scheduledInt : i))
      );
      handleUpdateCandidateStage(scheduledInt.candidateId, newStage, logDetails);
    } else {
      setInterviews([scheduledInt, ...interviews]);
      handleUpdateCandidateStage(scheduledInt.candidateId, newStage, logDetails);
    }
    setActiveTab('Interviews');
  };

  // ── Cancel Interview Handler ──
  const handleOpenCancelInterviewModal = (int: ScheduledInterview) => {
    setCancellingInterview(int);
    setCancelInterviewModalOpen(true);
  };

  const handleConfirmCancelInterview = (
    interviewId: string,
    reason: string,
    restoreStage: CandidateStage
  ) => {
    const target = interviews.find((i) => i.id === interviewId);
    setInterviews((prev) =>
      prev.map((i) => (i.id === interviewId ? { ...i, status: 'Cancelled', cancellationReason: reason } : i))
    );

    if (target) {
      handleUpdateCandidateStage(
        target.candidateId,
        restoreStage,
        `Interview Cancelled. Reason: ${reason}. Reverted stage to ${restoreStage}`
      );
    }
  };

  // ── Send Reminder Handler ──
  const handleSendReminder = (int: ScheduledInterview) => {
    const cand = candidates.find((c) => c.id === int.candidateId);
    if (cand) {
      handleUpdateCandidateStage(
        cand.id,
        cand.stage,
        `Sent Interview Reminder for ${int.scheduledDate} at ${int.scheduledTime}`
      );
    }
  };

  // ── Dossier Modal Helper ──
  const handleOpenDossierByCandidateId = (candidateId: string) => {
    const cand = candidates.find((c) => c.id === candidateId) || candidates[0];
    setSelectedCandidate(cand);
    setCandidateModalOpen(true);
  };

  // Modal Triggers for Reject & Request Docs
  const handleOpenRejectModalForCandidate = (cand?: FullCandidate) => {
    const target = cand || selectedCandidate;
    if (target) {
      setRejectingCandidate(target);
      setRejectModalOpen(true);
    }
  };

  const handleOpenRequestDocsModalForCandidate = (cand?: FullCandidate) => {
    const target = cand || selectedCandidate;
    if (target) {
      setRequestDocsCandidate(target);
      setRequestDocsModalOpen(true);
    }
  };

  const handleRejectSubmit = (candidateId: string, reason: string, customNote: string) => {
    handleUpdateCandidateStage(
      candidateId,
      'Rejected',
      `Rejected due to: ${reason}. ${customNote ? 'HR Note: ' + customNote : ''}`
    );
  };

  const handleRequestDocsSubmit = (
    candidateId: string,
    requestedDocs: string[],
    instructions: string
  ) => {
    setCandidates((prev) =>
      prev.map((c) =>
        c.id === candidateId
          ? {
              ...c,
              activityLogs: [
                {
                  id: `al_${Date.now()}`,
                  timestamp: new Date().toLocaleString(),
                  author: 'HR Officer',
                  action: 'Document Request Sent',
                  details: `Requested: ${requestedDocs.join(', ')}. Instructions: ${instructions}`,
                },
                ...c.activityLogs,
              ],
            }
          : c
      )
    );
  };

  const handleAddEvaluation = (
    interviewId: string,
    evalData: Omit<InterviewEvaluation, 'id'>,
    nextAction?: 'Next Stage' | 'Offer' | 'Reject'
  ) => {
    const newEval: InterviewEvaluation = { ...evalData, id: `ev_${Date.now()}` };
    setInterviews((prev) =>
      prev.map((i) =>
        i.id === interviewId
          ? { ...i, evaluations: [...i.evaluations, newEval], status: 'Completed' }
          : i
      )
    );

    const targetInt = interviews.find((i) => i.id === interviewId);
    if (targetInt) {
      const targetCand = candidates.find((c) => c.id === targetInt.candidateId);

      if (nextAction === 'Offer' && targetCand) {
        setOfferingCandidate(targetCand);
        setOfferModalOpen(true);
      } else if (nextAction === 'Reject' && targetCand) {
        setRejectingCandidate(targetCand);
        setRejectModalOpen(true);
      } else if (nextAction === 'Next Stage' && targetCand) {
        handleUpdateCandidateStage(targetCand.id, 'Assessment', 'Promoted to Assessment stage after interview evaluation.');
        toast.success(`Candidate ${targetCand.firstName} moved to Assessment stage.`);
      }
    }
  };

  const handleSendOffer = (candidateId: string, _offer: Partial<OfferDetails>) => {
    handleUpdateCandidateStage(candidateId, 'Offer Sent', 'Official Employment Offer Letter generated and emailed.');
  };

  const handleHireCandidate = (candidate: FullCandidate) => {
    handleUpdateCandidateStage(candidate.id, 'Hired', 'Candidate hired and converted to Preboarding record.');
  };

  const mainTabs = [
    { key: 'Dashboard' as TabKey, label: '1. Dashboard', icon: LayoutDashboard },
    { key: 'Vacancies' as TabKey, label: '2. Vacancies', icon: Briefcase, count: vacancies.length },
    { key: 'Candidates' as TabKey, label: '3. Candidates', icon: Users, count: candidates.length },
    { key: 'Interviews' as TabKey, label: '4. Interviews', icon: Calendar, count: interviews.length },
    { key: 'CareerPortal' as TabKey, label: '5. Career Portal CMS', icon: Palette },
  ];

  return (
    <HrPageShell title="Recruitment (ATS)" breadcrumbs={[{ label: 'Recruitment (ATS)' }]}>
      <div className="space-y-6">
        {/* Navigation Bar */}
        <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-md border border-gray-100 dark:border-gray-700 rounded-2xl p-2 shadow-sm flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-1 overflow-x-auto">
            {mainTabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={cn(
                    'px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 whitespace-nowrap',
                    isActive
                      ? 'text-white shadow-md'
                      : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                  )}
                  style={isActive ? theme.styles.primaryBtn : {}}
                >
                  <Icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                  {tab.count !== undefined && (
                    <span
                      className={cn(
                        'px-2 py-0.5 rounded-full text-[10px] font-extrabold',
                        isActive ? 'bg-white/20 text-white' : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
                      )}
                    >
                      {tab.count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => handleOpenConfigureWizard()}
              className="px-3 py-2 text-xs font-bold rounded-xl flex items-center gap-1.5 transition-opacity hover:opacity-80"
              style={theme.styles.badge}
            >
              <SlidersHorizontal className="w-4 h-4" /> New Vacancy
            </button>
            <a
              href="/careers"
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2 text-xs font-bold rounded-xl flex items-center gap-1.5 transition-opacity hover:opacity-80"
              style={theme.styles.badge}
            >
              <Globe className="w-4 h-4" /> Public Careers Portal
            </a>
          </div>
        </div>

        {/* AREA 1: DASHBOARD */}
        {activeTab === 'Dashboard' && <RecruitmentDashboardTab />}

        {/* AREA 2: VACANCIES */}
        {activeTab === 'Vacancies' && (
          <VacanciesTab
            vacancies={vacancies}
            onOpenConfigureWizard={handleOpenConfigureWizard}
            onOpenShareModal={handleOpenShareModal}
            onViewApplicants={handleViewApplicants}
            onPreviewPublicPortal={handlePreviewPublicPortal}
            onUpdateVacancyStatus={handleUpdateVacancyStatus}
            onDuplicateVacancy={handleDuplicateVacancy}
          />
        )}

        {/* AREA 3: CANDIDATES */}
        {activeTab === 'Candidates' && (
          <CandidatesTab
            candidates={candidates}
            vacancies={vacancies}
            selectedVacancyFilter={selectedVacancyFilter}
            onSelectVacancyFilter={setSelectedVacancyFilter}
            onSelectCandidate={(cand) => {
              setSelectedCandidate(cand);
              setCandidateModalOpen(true);
            }}
            onUpdateStage={handleUpdateCandidateStage}
          />
        )}

        {/* AREA 4: INTERVIEWS */}
        {activeTab === 'Interviews' && (
          <InterviewsTab
            interviews={interviews}
            onOpenScheduleModal={(intToEdit) => handleOpenScheduleWizard(null, intToEdit)}
            onCancelInterview={handleOpenCancelInterviewModal}
            onOpenDossier={handleOpenDossierByCandidateId}
            onSendReminder={handleSendReminder}
            onAddEvaluation={handleAddEvaluation}
          />
        )}

        {/* AREA 5: CAREER PORTAL CMS */}
        {activeTab === 'CareerPortal' && <CareerPortalCmsTab />}

        {/* MODALS */}
        <ConfigureVacancyWizardModal
          vacancy={editingVacancy}
          isOpen={configWizardOpen}
          onClose={() => setConfigWizardOpen(false)}
          onSave={handleSaveVacancyConfig}
        />

        <ShareVacancyModal
          vacancy={sharingVacancy}
          isOpen={shareModalOpen}
          onClose={() => setShareModalOpen(false)}
          onOpenPublicPortal={handlePreviewPublicPortal}
        />

        <CandidateProfileModal
          candidate={selectedCandidate}
          isOpen={candidateModalOpen}
          onClose={() => setCandidateModalOpen(false)}
          onUpdateStage={handleUpdateCandidateStage}
          onScheduleInterview={(cand) => handleOpenScheduleWizard(cand)}
          onGenerateOffer={(cand) => {
            setOfferingCandidate(cand);
            setOfferModalOpen(true);
          }}
          onHireCandidate={handleHireCandidate}
          onRejectCandidate={(cand) => handleOpenRejectModalForCandidate(cand)}
          onRequestDocuments={(cand) => handleOpenRequestDocsModalForCandidate(cand)}
          onAddNote={handleAddCandidateNote}
        />

        <ScheduleInterviewWizardModal
          candidate={schedulingCandidate}
          allCandidates={candidates}
          existingInterview={editingInterview}
          isOpen={scheduleWizardOpen}
          onClose={() => setScheduleWizardOpen(false)}
          onSchedule={handleScheduleWizardSubmit}
        />

        <CancelInterviewModal
          interview={cancellingInterview}
          isOpen={cancelInterviewModalOpen}
          onClose={() => setCancelInterviewModalOpen(false)}
          onConfirmCancel={handleConfirmCancelInterview}
        />

        <ViewInterviewDetailsModal
          interview={viewingInterview}
          isOpen={viewInterviewModalOpen}
          onClose={() => setViewInterviewModalOpen(false)}
          onEdit={(int) => handleOpenScheduleWizard(null, int)}
          onCancel={handleOpenCancelInterviewModal}
          onSendReminder={handleSendReminder}
          onOpenDossier={handleOpenDossierByCandidateId}
          onOpenScorecard={(int) => {
            setActiveTab('Interviews');
          }}
        />

        <RejectCandidateModal
          candidate={rejectingCandidate}
          isOpen={rejectModalOpen}
          onClose={() => setRejectModalOpen(false)}
          onReject={handleRejectSubmit}
        />

        <RequestDocumentsModal
          candidate={requestDocsCandidate}
          isOpen={requestDocsModalOpen}
          onClose={() => setRequestDocsModalOpen(false)}
          onRequestDocuments={handleRequestDocsSubmit}
        />

        <OfferAndPreboardingModal
          candidate={offeringCandidate}
          isOpen={offerModalOpen}
          onClose={() => setOfferModalOpen(false)}
          onSendOffer={handleSendOffer}
          onConvertPreboarding={handleHireCandidate}
        />
      </div>
    </HrPageShell>
  );
}
