import { useState, useEffect } from 'react';
import type {
  FullCandidate,
  ScheduledInterview,
  InterviewType,
  CandidateStage,
  VenueDetails,
} from '@/types/recruitment';
import { useRecruitmentTheme } from '@/hooks/useRecruitmentTheme';
import { useBrandingStore } from '@/stores/useBrandingStore';
import {
  X,
  Calendar as CalendarIcon,
  Video,
  Building,
  Phone,
  Paperclip,
  CheckCircle2,
  Send,
  Plus,
  Trash2,
  Clock,
  Globe,
  Sparkles,
  RefreshCw,
  Search,
  User,
  MapPin,
  ChevronRight,
  ChevronLeft,
  AlertCircle,
  FileText,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

interface ScheduleInterviewWizardModalProps {
  candidate?: FullCandidate | null;
  allCandidates: FullCandidate[];
  existingInterview?: ScheduledInterview | null;
  isOpen: boolean;
  onClose: () => void;
  onSchedule: (
    interview: ScheduledInterview,
    newStage: CandidateStage,
    logDetails: string,
    isReschedule?: boolean
  ) => void;
}

const PANEL_EMPLOYEES = [
  { id: 'p1', name: 'Dr. Aminu Bello', role: 'Medical Director / Panel Chair' },
  { id: 'p2', name: 'Sarah Jenkins', role: 'HR Manager' },
  { id: 'p3', name: 'Grace Danjuma', role: 'Program Coordinator' },
  { id: 'p4', name: 'Aisha Mohammed', role: 'Senior Recruiter' },
  { id: 'p5', name: 'James Oke', role: 'Finance & Compliance Lead' },
];

const OFFICE_LOCATIONS = [
  'National Headquarters - Abuja',
  'Sokoto Field Operations Office',
  'Lagos Regional Hub',
  'Kano Field Office',
  'Maiduguri Response Center',
];

export function ScheduleInterviewWizardModal({
  candidate: preselectedCandidate,
  allCandidates,
  existingInterview,
  isOpen,
  onClose,
  onSchedule,
}: ScheduleInterviewWizardModalProps) {
  const theme = useRecruitmentTheme();
  const { settings } = useBrandingStore();

  // Selected Candidate (Step 1 or pre-selected)
  const [selectedCand, setSelectedCand] = useState<FullCandidate | null>(
    preselectedCandidate || null
  );
  const [candidateSearchQuery, setCandidateSearchQuery] = useState('');

  // Wizard Step State
  // If preselectedCandidate or existingInterview exists -> start directly at Step 2!
  const [wizardStep, setWizardStep] = useState<number>(
    preselectedCandidate || existingInterview ? 2 : 1
  );

  // Form State
  const [interviewRound, setInterviewRound] = useState<string>('Panel Interview');
  const [stageName, setStageName] = useState<CandidateStage>('Panel Interview');
  const [interviewFormat, setInterviewFormat] = useState<'Online' | 'Physical'>('Online');
  const [meetingProvider, setMeetingProvider] = useState<'Google Meet' | 'Microsoft Teams' | 'Zoom'>('Google Meet');

  // Dates & Times
  const [scheduledDate, setScheduledDate] = useState<string>('2026-08-12');
  const [scheduledTime, setScheduledTime] = useState<string>('10:00 AM');
  const [durationMinutes, setDurationMinutes] = useState<number>(45);
  const [timezone, setTimezone] = useState<string>('West Africa Time - WAT (UTC+1)');

  // Online Meeting Link State
  const [meetingUrl, setMeetingUrl] = useState<string>('https://meet.google.com/abc-cho-2026');

  // Physical Venue Details State
  const [officeLocation, setOfficeLocation] = useState<string>(OFFICE_LOCATIONS[0]);
  const [building, setBuilding] = useState<string>('TLMN National Office Complex');
  const [floor, setFloor] = useState<string>('2nd Floor, Main Wing');
  const [room, setRoom] = useState<string>('Executive Boardroom B');
  const [address, setAddress] = useState<string>('Plot 14, Sector Centre, Abuja');
  const [directions, setDirections] = useState<string>(
    'Report to reception at Gate 2. Present photo ID.'
  );
  const [gpsCoordinates, setGpsCoordinates] = useState<string>('9.0765° N, 7.3986° E');
  const [receptionContact, setReceptionContact] = useState<string>('Reception Desk Ext 104');

  // Panel & Notes
  const [selectedPanel, setSelectedPanel] = useState<string[]>([
    'Dr. Aminu Bello',
    'Sarah Jenkins',
  ]);
  const [instructions, setInstructions] = useState<string>(
    'Please arrive 15 minutes prior to your scheduled slot. Bring original academic certificates and photo ID.'
  );
  const [internalNotes, setInternalNotes] = useState<string>(
    'Focus assessment on community epidemic defense, primary healthcare coordination, and field team leadership.'
  );

  // Attachments
  const [attachments, setAttachments] = useState<{ id: string; name: string; url: string }[]>([
    { id: 'att-1', name: 'CHO_Technical_Scenario_Rubric.pdf', url: '#' },
    { id: 'att-2', name: 'Terms_of_Reference_CHO.pdf', url: '#' },
  ]);
  const [newAttachmentName, setNewAttachmentName] = useState('');

  // Reschedule Reason (if editing existing)
  const [rescheduleReason, setRescheduleReason] = useState<string>('');

  // Reset/sync when props change
  useEffect(() => {
    if (preselectedCandidate) {
      setSelectedCand(preselectedCandidate);
      setWizardStep(2);
    }
    if (existingInterview) {
      setWizardStep(2);
      setStageName(existingInterview.stageName as CandidateStage);
      setScheduledDate(existingInterview.scheduledDate);
      setScheduledTime(existingInterview.scheduledTime);
      setDurationMinutes(existingInterview.durationMinutes);
      setSelectedPanel(existingInterview.interviewers);
      if (existingInterview.instructions) setInstructions(existingInterview.instructions);
      if (existingInterview.internalNotes) setInternalNotes(existingInterview.internalNotes);
      if (existingInterview.location.includes('http') || existingInterview.location.includes('meet')) {
        setInterviewFormat('Online');
        setMeetingUrl(existingInterview.location);
      } else {
        setInterviewFormat('Physical');
        if (existingInterview.venueDetails) {
          setBuilding(existingInterview.venueDetails.building);
          if (existingInterview.venueDetails.floor) setFloor(existingInterview.venueDetails.floor);
          if (existingInterview.venueDetails.room) setRoom(existingInterview.venueDetails.room);
          if (existingInterview.venueDetails.directions) setDirections(existingInterview.venueDetails.directions);
        }
      }
    }
  }, [preselectedCandidate, existingInterview]);

  if (!isOpen) return null;

  // Filter candidates for Step 1 candidate picker
  const activeCandidates = allCandidates.filter(
    (c) =>
      c.stage !== 'Hired' &&
      c.stage !== 'Rejected' &&
      (`${c.firstName} ${c.lastName}`.toLowerCase().includes(candidateSearchQuery.toLowerCase()) ||
        c.email.toLowerCase().includes(candidateSearchQuery.toLowerCase()) ||
        c.vacancyTitle.toLowerCase().includes(candidateSearchQuery.toLowerCase()) ||
        c.applicantCode.toLowerCase().includes(candidateSearchQuery.toLowerCase()))
  );

  const handleSelectCandidateFromStep1 = (cand: FullCandidate) => {
    setSelectedCand(cand);
    setWizardStep(2);
    toast.success(`Selected ${cand.firstName} ${cand.lastName} (${cand.vacancyTitle})`);
  };

  const handleGenerateMeetingLink = () => {
    const slug = (selectedCand?.firstName.toLowerCase() || 'cand') + '-' + Math.floor(100 + Math.random() * 900);
    if (meetingProvider === 'Google Meet') setMeetingUrl(`https://meet.google.com/${slug}`);
    else if (meetingProvider === 'Microsoft Teams') setMeetingUrl(`https://teams.microsoft.com/l/meetup-join/${slug}`);
    else if (meetingProvider === 'Zoom') setMeetingUrl(`https://zoom.us/j/982${Math.floor(100000 + Math.random() * 900000)}`);
    toast.success(`${meetingProvider} link generated!`);
  };

  const togglePanelMember = (name: string) => {
    if (selectedPanel.includes(name)) {
      if (selectedPanel.length === 1) {
        toast.error('Select at least one panel member.');
        return;
      }
      setSelectedPanel(selectedPanel.filter((n) => n !== name));
    } else {
      setSelectedPanel([...selectedPanel, name]);
    }
  };

  const handleAddAttachment = () => {
    if (!newAttachmentName.trim()) return;
    setAttachments([
      ...attachments,
      { id: `att-${Date.now()}`, name: newAttachmentName.trim(), url: '#' },
    ]);
    setNewAttachmentName('');
  };

  const handleRemoveAttachment = (id: string) => {
    setAttachments(attachments.filter((a) => a.id !== id));
  };

  const handleFinalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCand) {
      toast.error('Please select a candidate first.');
      return;
    }

    const isPhysical = interviewFormat === 'Physical';
    const locationString = isPhysical
      ? `${officeLocation} — ${building}, ${room}`
      : meetingUrl;

    const venueObj: VenueDetails | undefined = isPhysical
      ? {
          officeLocation,
          building,
          floor,
          room,
          address,
          directions,
          gpsCoordinates,
          receptionContact,
        }
      : undefined;

    const scheduledInterview: ScheduledInterview = {
      id: existingInterview ? existingInterview.id : `int-${Date.now()}`,
      candidateId: selectedCand.id,
      candidateName: `${selectedCand.firstName} ${selectedCand.lastName}`,
      candidateEmail: selectedCand.email,
      vacancyId: selectedCand.vacancyId,
      vacancyTitle: selectedCand.vacancyTitle,
      stageName,
      interviewRound,
      interviewType: isPhysical ? 'Physical' : (meetingProvider as InterviewType),
      meetingProvider: isPhysical ? undefined : meetingProvider,
      meetingId: isPhysical ? undefined : meetingUrl.split('/').pop(),
      scheduledDate,
      scheduledTime,
      durationMinutes,
      timezone,
      location: locationString,
      venueDetails: venueObj,
      interviewers: selectedPanel,
      instructions,
      internalNotes,
      attachments,
      status: existingInterview ? 'Rescheduled' : 'Scheduled',
      evaluations: existingInterview ? existingInterview.evaluations : [],
      rescheduleReason: existingInterview ? rescheduleReason : undefined,
      createdAt: existingInterview ? existingInterview.createdAt : new Date().toISOString(),
    };

    const isReschedule = !!existingInterview;
    const logDetails = isReschedule
      ? `Interview Rescheduled to ${scheduledDate} at ${scheduledTime} (${interviewFormat}). Reason: ${rescheduleReason || 'HR Adjustment'}`
      : `Scheduled ${interviewFormat} ${stageName} for ${scheduledDate} at ${scheduledTime} (${durationMinutes} mins) with panel [${selectedPanel.join(', ')}]. Location: ${locationString}`;

    onSchedule(scheduledInterview, 'Interview Scheduled', logDetails, isReschedule);
    toast.success(
      isReschedule
        ? `Interview rescheduled and updated calendar invites sent!`
        : `Interview scheduled & branded invitation sent to ${selectedCand.email}!`
    );
    onClose();
  };

  const inputCls =
    'w-full text-xs p-2.5 border border-gray-200 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none';

  return (
    <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white dark:bg-gray-900 rounded-3xl border border-gray-100 dark:border-gray-800 shadow-2xl w-full max-w-4xl overflow-hidden flex flex-col max-h-[92vh]">
        
        {/* Modal Header */}
        <div
          className="px-6 py-5 border-b border-white/10 text-white flex items-center justify-between"
          style={theme.styles.secondarySurface}
        >
          <div className="flex items-center gap-3">
            <div
              className="p-3 rounded-2xl flex items-center justify-center text-white"
              style={{ backgroundColor: 'rgba(255,255,255,0.15)' }}
            >
              <CalendarIcon className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[11px] font-semibold text-white/70 uppercase tracking-widest">
                {existingInterview ? 'Reschedule Interview Wizard' : 'Interview Scheduling Workflow'}
              </span>
              <h2 className="text-xl font-bold">
                {selectedCand
                  ? `${selectedCand.firstName} ${selectedCand.lastName}`
                  : 'Select Candidate & Schedule Interview'}
              </h2>
              {selectedCand && (
                <p className="text-xs text-white/80 mt-0.5">
                  Role: <span className="font-semibold text-white">{selectedCand.vacancyTitle}</span> • Code:{' '}
                  <span className="font-mono">{selectedCand.applicantCode}</span>
                </p>
              )}
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-white/10 rounded-full text-white/80 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Wizard Step Progress Header */}
        <div className="bg-gray-50 dark:bg-gray-800/60 border-b border-gray-100 dark:border-gray-800 px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-bold">
            {!preselectedCandidate && !existingInterview && (
              <button
                type="button"
                onClick={() => setWizardStep(1)}
                className={cn('px-3 py-1.5 rounded-xl transition-all flex items-center gap-1.5', {
                  'bg-white dark:bg-gray-800 shadow-sm text-gray-900 dark:text-white': wizardStep === 1,
                  'text-gray-500 hover:text-gray-700': wizardStep !== 1,
                })}
                style={wizardStep === 1 ? { color: theme.primary } : {}}
              >
                <User className="w-4 h-4" /> 1. Select Candidate
              </button>
            )}

            <button
              type="button"
              disabled={!selectedCand}
              onClick={() => selectedCand && setWizardStep(2)}
              className={cn('px-3 py-1.5 rounded-xl transition-all flex items-center gap-1.5', {
                'bg-white dark:bg-gray-800 shadow-sm': wizardStep === 2,
                'text-gray-500 hover:text-gray-700': wizardStep !== 2,
                'opacity-40 cursor-not-allowed': !selectedCand,
              })}
              style={wizardStep === 2 ? { color: theme.primary } : {}}
            >
              <Sparkles className="w-4 h-4" /> {preselectedCandidate || existingInterview ? '1' : '2'}. Interview Details &amp; Venue
            </button>

            <button
              type="button"
              disabled={!selectedCand}
              onClick={() => selectedCand && setWizardStep(3)}
              className={cn('px-3 py-1.5 rounded-xl transition-all flex items-center gap-1.5', {
                'bg-white dark:bg-gray-800 shadow-sm': wizardStep === 3,
                'text-gray-500 hover:text-gray-700': wizardStep !== 3,
                'opacity-40 cursor-not-allowed': !selectedCand,
              })}
              style={wizardStep === 3 ? { color: theme.primary } : {}}
            >
              <Send className="w-4 h-4" /> {preselectedCandidate || existingInterview ? '2' : '3'}. Email Preview &amp; Confirm
            </button>
          </div>

          {selectedCand && (
            <span className="text-[11px] font-semibold text-gray-500 flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" style={{ color: theme.primary }} />
              Candidate Selected: <strong>{selectedCand.email}</strong>
            </span>
          )}
        </div>

        {/* ══════════════════════════════════════════════════════
            STEP 1: SELECT CANDIDATE (Only when no preselected candidate)
            ══════════════════════════════════════════════════════ */}
        {wizardStep === 1 && (
          <div className="p-6 space-y-4 flex-1 overflow-y-auto text-xs">
            <div className="space-y-1">
              <h3 className="text-base font-bold text-gray-900 dark:text-white">
                Step 1: Select Active Candidate Application
              </h3>
              <p className="text-gray-500">
                Search active candidates across vacancies to schedule an interview. Associated role and department will auto-populate.
              </p>
            </div>

            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search candidate by name, email, role, or applicant code..."
                value={candidateSearchQuery}
                onChange={(e) => setCandidateSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-3 text-xs border border-gray-200 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-96 overflow-y-auto pt-2">
              {activeCandidates.map((cand) => (
                <div
                  key={cand.id}
                  onClick={() => handleSelectCandidateFromStep1(cand)}
                  className={cn(
                    'p-4 rounded-2xl border cursor-pointer transition-all hover:shadow-md flex items-center justify-between gap-3',
                    selectedCand?.id === cand.id
                      ? 'bg-white dark:bg-gray-800 border-2 shadow-sm'
                      : 'bg-gray-50 dark:bg-gray-900/50 border-gray-100 dark:border-gray-800 hover:bg-gray-100'
                  )}
                  style={selectedCand?.id === cand.id ? { borderColor: theme.primary } : {}}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="w-10 h-10 rounded-full font-bold flex items-center justify-center text-xs overflow-hidden flex-shrink-0 text-white"
                      style={{ backgroundColor: theme.primary }}
                    >
                      {cand.avatar ? (
                        <img src={cand.avatar} alt="" className="w-full h-full object-cover" />
                      ) : (
                        `${cand.firstName.charAt(0)}${cand.lastName.charAt(0)}`
                      )}
                    </div>
                    <div>
                      <p className="font-bold text-gray-900 dark:text-white text-sm">
                        {cand.firstName} {cand.lastName}
                      </p>
                      <p className="text-xs font-semibold" style={{ color: theme.primary }}>
                        {cand.vacancyTitle}
                      </p>
                      <p className="text-[11px] text-gray-400 font-mono">{cand.email} • {cand.applicantCode}</p>
                    </div>
                  </div>

                  <div className="text-right flex-shrink-0">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-purple-100 text-purple-800 block mb-1">
                      {cand.stage}
                    </span>
                    <button
                      type="button"
                      className="px-3 py-1 rounded-lg text-xs font-bold text-white transition-opacity hover:opacity-90"
                      style={theme.styles.primaryBtn}
                    >
                      Select <ChevronRight className="w-3 h-3 inline" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ══════════════════════════════════════════════════════
            STEP 2: INTERVIEW SETUP & VENUE / ONLINE DETAILS
            ══════════════════════════════════════════════════════ */}
        {wizardStep === 2 && selectedCand && (
          <form onSubmit={handleFinalSubmit} className="p-6 space-y-6 flex-1 overflow-y-auto text-xs">
            {existingInterview && (
              <div className="p-3 bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/40 rounded-2xl space-y-2">
                <label className="font-bold text-amber-900 dark:text-amber-300 block">
                  Reason for Rescheduling / Editing (Audit Logged)
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Panel member availability conflict / Candidate requested date shift"
                  value={rescheduleReason}
                  onChange={(e) => setRescheduleReason(e.target.value)}
                  className={inputCls}
                />
              </div>
            )}

            {/* Row 1: Stage & Delivery Format */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="font-bold text-gray-700 dark:text-gray-200 block">
                  Interview Stage / Pipeline Round
                </label>
                <select
                  value={stageName}
                  onChange={(e) => setStageName(e.target.value as CandidateStage)}
                  className={inputCls}
                >
                  <option value="Phone Screening">Phone Screening</option>
                  <option value="Panel Interview">Panel Interview</option>
                  <option value="Technical Interview">Technical Interview</option>
                  <option value="Final Interview">Final Interview</option>
                  <option value="Assessment">Assessment / Case Study</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="font-bold text-gray-700 dark:text-gray-200 block">
                  Interview Delivery Format
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setInterviewFormat('Online')}
                    className={cn(
                      'py-2.5 px-3 rounded-xl font-bold border transition-all flex items-center justify-center gap-2',
                      interviewFormat === 'Online'
                        ? 'text-white border-transparent'
                        : 'bg-gray-50 text-gray-600 border-gray-200'
                    )}
                    style={interviewFormat === 'Online' ? theme.styles.primaryBtn : {}}
                  >
                    <Video className="w-4 h-4" /> Online (Virtual)
                  </button>
                  <button
                    type="button"
                    onClick={() => setInterviewFormat('Physical')}
                    className={cn(
                      'py-2.5 px-3 rounded-xl font-bold border transition-all flex items-center justify-center gap-2',
                      interviewFormat === 'Physical'
                        ? 'text-white border-transparent'
                        : 'bg-gray-50 text-gray-600 border-gray-200'
                    )}
                    style={interviewFormat === 'Physical' ? theme.styles.primaryBtn : {}}
                  >
                    <Building className="w-4 h-4" /> Physical Venue
                  </button>
                </div>
              </div>
            </div>

            {/* Row 2: Dates & Times */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="space-y-1.5">
                <label className="font-bold text-gray-700 dark:text-gray-200 block">Date</label>
                <input
                  type="date"
                  required
                  value={scheduledDate}
                  onChange={(e) => setScheduledDate(e.target.value)}
                  className={inputCls}
                />
              </div>

              <div className="space-y-1.5">
                <label className="font-bold text-gray-700 dark:text-gray-200 block">Time</label>
                <input
                  type="text"
                  required
                  value={scheduledTime}
                  onChange={(e) => setScheduledTime(e.target.value)}
                  placeholder="10:00 AM"
                  className={inputCls}
                />
              </div>

              <div className="space-y-1.5">
                <label className="font-bold text-gray-700 dark:text-gray-200 block">Duration</label>
                <select
                  value={durationMinutes}
                  onChange={(e) => setDurationMinutes(Number(e.target.value))}
                  className={inputCls}
                >
                  <option value={15}>15 Mins</option>
                  <option value={30}>30 Mins</option>
                  <option value={45}>45 Mins</option>
                  <option value={60}>60 Mins (1 Hour)</option>
                  <option value={90}>90 Mins (1.5 Hours)</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="font-bold text-gray-700 dark:text-gray-200 block">Time Zone</label>
                <select
                  value={timezone}
                  onChange={(e) => setTimezone(e.target.value)}
                  className={inputCls}
                >
                  <option value="West Africa Time - WAT (UTC+1)">WAT (UTC+1)</option>
                  <option value="GMT (UTC+0)">GMT (UTC+0)</option>
                  <option value="EST (UTC-5)">EST (UTC-5)</option>
                  <option value="CAT (UTC+2)">CAT (UTC+2)</option>
                </select>
              </div>
            </div>

            {/* ══ DYNAMIC SECTION: ONLINE vs PHYSICAL ══ */}
            {interviewFormat === 'Online' ? (
              <div className="p-4 bg-slate-50 dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <label className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <Globe className="w-4 h-4" style={{ color: theme.primary }} /> Select Meeting Provider Integration
                  </label>
                  <span className="text-[10px] font-semibold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full">
                    Backend API Integration Active
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  {(['Google Meet', 'Microsoft Teams', 'Zoom'] as const).map((prov) => (
                    <button
                      key={prov}
                      type="button"
                      onClick={() => setMeetingProvider(prov)}
                      className={cn('px-3 py-1.5 rounded-xl font-bold text-xs border transition-all', {
                        'bg-slate-900 text-white border-slate-900': meetingProvider === prov,
                        'bg-white text-slate-700 border-slate-200': meetingProvider !== prov,
                      })}
                    >
                      {prov}
                    </button>
                  ))}
                </div>

                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <label className="font-bold text-slate-700 dark:text-slate-300">Generated Meeting URL</label>
                    <button
                      type="button"
                      onClick={handleGenerateMeetingLink}
                      className="text-[11px] font-bold flex items-center gap-1 underline"
                      style={{ color: theme.primary }}
                    >
                      <RefreshCw className="w-3 h-3" /> Auto-Generate Link
                    </button>
                  </div>
                  <input
                    type="text"
                    required
                    value={meetingUrl}
                    onChange={(e) => setMeetingUrl(e.target.value)}
                    className={`${inputCls} font-mono text-[11px]`}
                  />
                  <p className="text-[10px] text-gray-400">
                    Will generate calendar invite and attach meeting link to interview record &amp; candidate dossier.
                  </p>
                </div>
              </div>
            ) : (
              /* PHYSICAL VENUE FIELDS */
              <div className="p-4 bg-slate-50 dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <label className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <Building className="w-4 h-4" style={{ color: theme.primary }} /> Physical Venue &amp; Location Details
                  </label>
                  <span className="text-[10px] font-semibold text-gray-400">
                    (No virtual meeting link generated)
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="font-bold text-slate-700 dark:text-slate-300">Office Location</label>
                    <select
                      value={officeLocation}
                      onChange={(e) => setOfficeLocation(e.target.value)}
                      className={inputCls}
                    >
                      {OFFICE_LOCATIONS.map((loc) => (
                        <option key={loc} value={loc}>
                          {loc}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="font-bold text-slate-700 dark:text-slate-300">Building / Complex</label>
                    <input
                      required
                      value={building}
                      onChange={(e) => setBuilding(e.target.value)}
                      className={inputCls}
                      placeholder="e.g. TLMN National Complex"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="font-bold text-slate-700 dark:text-slate-300">Floor &amp; Room</label>
                    <div className="flex gap-2">
                      <input
                        value={floor}
                        onChange={(e) => setFloor(e.target.value)}
                        className={inputCls}
                        placeholder="Floor (e.g. 2nd Floor)"
                      />
                      <input
                        value={room}
                        onChange={(e) => setRoom(e.target.value)}
                        className={inputCls}
                        placeholder="Room (e.g. Boardroom B)"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="font-bold text-slate-700 dark:text-slate-300">Full Address</label>
                    <input
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      className={inputCls}
                      placeholder="Street address..."
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="space-y-1">
                    <label className="font-bold text-slate-700 dark:text-slate-300">Landmark &amp; Directions</label>
                    <input
                      value={directions}
                      onChange={(e) => setDirections(e.target.value)}
                      className={inputCls}
                      placeholder="e.g. Gate 2 reception desk..."
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-bold text-slate-700 dark:text-slate-300">GPS Coordinates (optional)</label>
                    <input
                      value={gpsCoordinates}
                      onChange={(e) => setGpsCoordinates(e.target.value)}
                      className={inputCls}
                      placeholder="9.0765° N, 7.3986° E"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-bold text-slate-700 dark:text-slate-300">Reception Contact (optional)</label>
                    <input
                      value={receptionContact}
                      onChange={(e) => setReceptionContact(e.target.value)}
                      className={inputCls}
                      placeholder="Ext 104 / Security Desk"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Row 4: Panel Selection */}
            <div className="space-y-2">
              <label className="font-bold text-gray-700 dark:text-gray-200 block">
                Assigned Interview Panel (Multi-select)
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
                {PANEL_EMPLOYEES.map((emp) => {
                  const isChecked = selectedPanel.includes(emp.name);
                  return (
                    <div
                      key={emp.id}
                      onClick={() => togglePanelMember(emp.name)}
                      className={`p-2.5 rounded-xl border cursor-pointer transition-all flex items-center gap-2.5 ${
                        isChecked
                          ? 'bg-white dark:bg-gray-800 border-2 shadow-sm'
                          : 'bg-gray-50 dark:bg-gray-900/50 border-gray-100 dark:border-gray-800 opacity-60'
                      }`}
                      style={isChecked ? { borderColor: theme.primary } : {}}
                    >
                      <input type="checkbox" checked={isChecked} onChange={() => {}} className="rounded" />
                      <div className="truncate">
                        <p className="font-bold text-gray-900 dark:text-white truncate">{emp.name}</p>
                        <p className="text-[10px] text-gray-400 truncate">{emp.role}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Row 5: Instructions & Internal Notes */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="font-bold text-gray-700 dark:text-gray-200 block">
                  Candidate Instructions (Included in Invitation Email)
                </label>
                <textarea
                  rows={3}
                  value={instructions}
                  onChange={(e) => setInstructions(e.target.value)}
                  className={inputCls}
                />
              </div>
              <div className="space-y-1.5">
                <label className="font-bold text-gray-700 dark:text-gray-200 block">
                  HR &amp; Panel Internal Notes (Private)
                </label>
                <textarea
                  rows={3}
                  value={internalNotes}
                  onChange={(e) => setInternalNotes(e.target.value)}
                  className={inputCls}
                />
              </div>
            </div>

            {/* Row 6: Attachments */}
            <div className="space-y-2 bg-gray-50 dark:bg-gray-900/50 p-4 rounded-2xl border border-gray-100 dark:border-gray-800">
              <label className="font-bold text-gray-700 dark:text-gray-200 flex items-center gap-1.5">
                <Paperclip className="w-4 h-4" style={{ color: theme.primary }} /> Attachments for Panel &amp; Candidate
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  placeholder="Document name (e.g. Assessment_Case_Study.pdf)"
                  value={newAttachmentName}
                  onChange={(e) => setNewAttachmentName(e.target.value)}
                  className={`${inputCls} flex-1`}
                />
                <button
                  type="button"
                  onClick={handleAddAttachment}
                  className="px-3 py-2 text-xs font-bold rounded-xl text-white transition-opacity hover:opacity-90 flex items-center gap-1"
                  style={theme.styles.primaryBtn}
                >
                  <Plus className="w-4 h-4" /> Add File
                </button>
              </div>

              <div className="flex flex-wrap gap-2 mt-2">
                {attachments.map((att) => (
                  <div
                    key={att.id}
                    className="px-3 py-1.5 rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-xs font-semibold text-gray-700 dark:text-gray-200 flex items-center gap-2"
                  >
                    <Paperclip className="w-3.5 h-3.5 text-gray-400" />
                    <span className="truncate max-w-xs">{att.name}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveAttachment(att.id)}
                      className="text-red-400 hover:text-red-600 ml-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Footer Buttons */}
            <div className="pt-4 border-t border-gray-100 dark:border-gray-800 flex items-center justify-between">
              <button
                type="button"
                onClick={() => (!preselectedCandidate && !existingInterview ? setWizardStep(1) : onClose())}
                className="px-4 py-2 bg-gray-100 text-gray-600 rounded-xl font-semibold hover:bg-gray-200"
              >
                {!preselectedCandidate && !existingInterview ? 'Back to Candidate Select' : 'Cancel'}
              </button>

              <button
                type="button"
                onClick={() => setWizardStep(3)}
                className="px-6 py-2.5 text-white font-bold rounded-xl flex items-center gap-2 shadow-lg transition-opacity hover:opacity-90"
                style={theme.styles.primaryBtn}
              >
                Preview Email &amp; Confirm <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </form>
        )}

        {/* ══════════════════════════════════════════════════════
            STEP 3: BRANDED EMAIL PREVIEW & FINAL CONFIRMATION
            ══════════════════════════════════════════════════════ */}
        {wizardStep === 3 && selectedCand && (
          <div className="p-6 space-y-6 flex-1 overflow-y-auto text-xs">
            <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-sm">
              <div
                className="px-5 py-4 text-white flex items-center justify-between"
                style={theme.styles.heroGradient}
              >
                <div>
                  <p className="text-[10px] uppercase font-bold text-white/70">Candidate Invitation Email Preview</p>
                  <h3 className="font-extrabold text-sm text-white">
                    Subject: Interview Invitation — {stageName} for {selectedCand.vacancyTitle}
                  </h3>
                </div>
                {settings.organizationLogo && (
                  <img src={settings.organizationLogo} alt="" className="h-7 w-auto object-contain bg-white/20 p-1 rounded" />
                )}
              </div>

              <div className="p-5 space-y-3 text-slate-800 text-xs leading-relaxed">
                <p>Dear <strong>{selectedCand.firstName}</strong>,</p>
                <p>
                  We are pleased to invite you to the <strong>{stageName}</strong> for the position of{' '}
                  <strong>{selectedCand.vacancyTitle}</strong> at <strong>{settings.organizationName}</strong>.
                </p>

                <div
                  className="p-4 rounded-xl border space-y-1.5 font-sans"
                  style={{ backgroundColor: theme.primaryAlpha12, borderColor: theme.primaryAlpha20 }}
                >
                  <p className="font-bold text-slate-900">Interview Details:</p>
                  <p>• <strong>Date:</strong> {scheduledDate}</p>
                  <p>• <strong>Time:</strong> {scheduledTime} ({durationMinutes} minutes, {timezone})</p>
                  <p>• <strong>Format:</strong> {interviewFormat}</p>
                  {interviewFormat === 'Physical' ? (
                    <>
                      <p>• <strong>Location:</strong> {officeLocation} — {building}</p>
                      <p>• <strong>Room / Floor:</strong> {room}, {floor}</p>
                      <p>• <strong>Directions:</strong> {directions}</p>
                    </>
                  ) : (
                    <p>• <strong>Meeting Link:</strong> {meetingUrl}</p>
                  )}
                  <p>• <strong>Interview Panel:</strong> {selectedPanel.join(', ')}</p>
                </div>

                {instructions && (
                  <div className="p-3 bg-amber-50 rounded-xl border border-amber-200">
                    <p className="font-bold text-amber-900">Candidate Instructions:</p>
                    <p className="text-amber-800">{instructions}</p>
                  </div>
                )}

                <p className="pt-2 text-slate-500">
                  Best regards,<br />
                  <strong>{settings.organizationName} HR Team</strong>
                </p>
              </div>
            </div>

            <div className="pt-4 border-t border-gray-100 dark:border-gray-800 flex items-center justify-between">
              <button
                type="button"
                onClick={() => setWizardStep(2)}
                className="px-4 py-2 bg-gray-100 text-gray-600 rounded-xl font-semibold hover:bg-gray-200 flex items-center gap-1"
              >
                <ChevronLeft className="w-4 h-4" /> Edit Details
              </button>
              <button
                type="button"
                onClick={handleFinalSubmit}
                className="px-7 py-3 text-white font-bold rounded-xl flex items-center gap-2 shadow-lg transition-opacity hover:opacity-90"
                style={theme.styles.primaryBtn}
              >
                <CheckCircle2 className="w-4 h-4" />
                {existingInterview ? 'Confirm & Reschedule Interview' : 'Confirm & Schedule Interview'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
