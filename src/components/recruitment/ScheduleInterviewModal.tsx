import { useState, useEffect } from 'react';
import type { FullCandidate, ScheduledInterview, InterviewType, CandidateStage } from '@/types/recruitment';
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
} from 'lucide-react';
import { toast } from 'sonner';

interface ScheduleInterviewModalProps {
  candidate: FullCandidate | null;
  isOpen: boolean;
  onClose: () => void;
  onSchedule: (
    interview: ScheduledInterview,
    newStage: CandidateStage,
    logDetails: string
  ) => void;
}

const PANEL_EMPLOYEES = [
  { id: 'p1', name: 'Dr. Aminu Bello', role: 'Medical Director / Panel Chair' },
  { id: 'p2', name: 'Sarah Jenkins', role: 'HR Manager' },
  { id: 'p3', name: 'Grace Danjuma', role: 'Program Coordinator' },
  { id: 'p4', name: 'Aisha Mohammed', role: 'Senior Recruiter' },
  { id: 'p5', name: 'James Oke', role: 'Finance & Compliance Officer' },
];

export function ScheduleInterviewModal({
  candidate,
  isOpen,
  onClose,
  onSchedule,
}: ScheduleInterviewModalProps) {
  const theme = useRecruitmentTheme();
  const { settings } = useBrandingStore();

  const [activeTab, setActiveTab] = useState<'details' | 'preview'>('details');

  // Form states prefilled from candidate
  const [stageName, setStageName] = useState<CandidateStage>('Panel Interview');
  const [interviewType, setInterviewType] = useState<InterviewType>('Google Meet');
  const [scheduledDate, setScheduledDate] = useState<string>('2026-08-12');
  const [scheduledTime, setScheduledTime] = useState<string>('10:00 AM');
  const [durationMinutes, setDurationMinutes] = useState<number>(45);
  const [timezone, setTimezone] = useState<string>('West Africa Time - WAT (UTC+1)');
  
  // Panel Selection
  const [selectedPanel, setSelectedPanel] = useState<string[]>([
    'Dr. Aminu Bello',
    'Sarah Jenkins',
  ]);

  // Online / Physical details
  const [meetingUrl, setMeetingUrl] = useState<string>(
    'https://meet.google.com/abc-cho-2026'
  );
  const [building, setBuilding] = useState<string>(
    `${settings.organizationName || 'National Office'}, Abuja`
  );
  const [floor, setFloor] = useState<string>('2nd Floor, Main Wing');
  const [room, setRoom] = useState<string>('Executive Conference Room B');
  const [directions, setDirections] = useState<string>(
    'Present ID at security gate and ask for the HR Recruitment Annex.'
  );

  // Instructions & Notes
  const [instructions, setInstructions] = useState<string>(
    'Please arrive 15 minutes prior to your scheduled slot. Bring original copies of your academic certificates and a valid photo ID.'
  );
  const [internalNotes, setInternalNotes] = useState<string>(
    'Focus assessment on community epidemic defense, primary healthcare coordination, and field team leadership.'
  );

  // Attachments
  const [attachments, setAttachments] = useState<
    { id: string; name: string; url: string }[]
  >([
    { id: 'att-1', name: 'CHO_Technical_Scenario_Rubric.pdf', url: '#' },
    { id: 'att-2', name: 'Terms_of_Reference_CHO.pdf', url: '#' },
  ]);
  const [newAttachmentName, setNewAttachmentName] = useState('');

  // Sync candidate defaults when modal opens
  useEffect(() => {
    if (candidate) {
      // Auto-set stage if candidate is already in an interview-like stage
      if (
        candidate.stage === 'Shortlisted' ||
        candidate.stage === 'Screening' ||
        candidate.stage === 'Applied'
      ) {
        setStageName('Panel Interview');
      } else if (
        candidate.stage === 'Panel Interview' ||
        candidate.stage === 'Technical Interview' ||
        candidate.stage === 'Phone Screening' ||
        candidate.stage === 'Assessment'
      ) {
        setStageName(candidate.stage as CandidateStage);
      }
    }
  }, [candidate]);

  if (!isOpen || !candidate) return null;

  const handleGenerateLink = () => {
    const slug = candidate.firstName.toLowerCase() + '-' + Math.floor(100 + Math.random() * 900);
    if (interviewType === 'Google Meet') setMeetingUrl(`https://meet.google.com/${slug}`);
    else if (interviewType === 'Microsoft Teams') setMeetingUrl(`https://teams.microsoft.com/l/meetup-join/${slug}`);
    else if (interviewType === 'Zoom') setMeetingUrl(`https://zoom.us/j/982${Math.floor(100000 + Math.random() * 900000)}`);
    else if (interviewType === 'Telephone') setMeetingUrl(candidate.phone || '08021874085');
    toast.success('Meeting link updated!');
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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const locationText =
      interviewType === 'Physical'
        ? `${building} — ${floor}, ${room}`
        : interviewType === 'Telephone'
        ? `Telephone Call (${candidate.phone || '08021874085'})`
        : meetingUrl;

    const newInterview: ScheduledInterview = {
      id: `int-${Date.now()}`,
      candidateId: candidate.id,
      candidateName: `${candidate.firstName} ${candidate.lastName}`,
      candidateEmail: candidate.email,
      vacancyId: candidate.vacancyId,
      vacancyTitle: candidate.vacancyTitle,
      stageName,
      interviewType,
      scheduledDate,
      scheduledTime,
      durationMinutes,
      timezone,
      location: locationText,
      venueDetails:
        interviewType === 'Physical'
          ? { building, floor, room, directions }
          : undefined,
      interviewers: selectedPanel,
      instructions,
      internalNotes,
      attachments,
      status: 'Scheduled',
      evaluations: [],
      createdAt: new Date().toISOString(),
    };

    const logDetails = `Scheduled ${interviewType} ${stageName} for ${scheduledDate} at ${scheduledTime} (${durationMinutes} mins) with panel [${selectedPanel.join(', ')}]. Location: ${locationText}`;

    onSchedule(newInterview, 'Interview Scheduled', logDetails);
    toast.success(`Interview scheduled & branded invite sent to ${candidate.email}!`);
    onClose();
  };

  const inputCls =
    'w-full text-xs p-2.5 border border-gray-200 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none';

  return (
    <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white dark:bg-gray-900 rounded-3xl border border-gray-100 dark:border-gray-800 shadow-2xl w-full max-w-3xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Top Header Banner */}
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
                Interview Scheduling Workflow
              </span>
              <h2 className="text-xl font-bold">
                {candidate.firstName} {candidate.lastName}
              </h2>
              <p className="text-xs text-white/80 mt-0.5">
                Role: <span className="font-semibold text-white">{candidate.vacancyTitle}</span> • Code:{' '}
                <span className="font-mono">{candidate.applicantCode}</span>
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-white/10 rounded-full text-white/80 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Locked Candidate Context Card */}
        <div
          className="px-6 py-3 border-b flex items-center justify-between text-xs"
          style={{ backgroundColor: theme.primaryAlpha12, borderColor: theme.primaryAlpha20 }}
        >
          <div className="flex items-center gap-4 flex-wrap">
            <span className="font-bold text-gray-800 dark:text-gray-200">
              Candidate Pre-selected: <span style={{ color: theme.primary }}>{candidate.email}</span>
            </span>
            <span className="text-gray-500">• Experience: {candidate.yearsExperience} Yrs</span>
            <span className="text-gray-500">• Current Stage: <strong>{candidate.stage}</strong></span>
          </div>
          <span className="text-[11px] font-semibold text-gray-400">No Candidate Picker Needed</span>
        </div>

        {/* Tab switch: Setup vs Live Email Preview */}
        <div className="flex border-b border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-900/50 px-6 text-xs font-bold">
          <button
            type="button"
            onClick={() => setActiveTab('details')}
            className={`py-3 px-4 border-b-2 transition-all flex items-center gap-1.5 ${
              activeTab === 'details' ? 'border-b-2' : 'border-transparent text-gray-500'
            }`}
            style={activeTab === 'details' ? { borderColor: theme.primary, color: theme.primary } : {}}
          >
            <Sparkles className="w-4 h-4" /> 1. Interview Setup
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('preview')}
            className={`py-3 px-4 border-b-2 transition-all flex items-center gap-1.5 ${
              activeTab === 'preview' ? 'border-b-2' : 'border-transparent text-gray-500'
            }`}
            style={activeTab === 'preview' ? { borderColor: theme.primary, color: theme.primary } : {}}
          >
            <Send className="w-4 h-4" /> 2. Candidate &amp; Panel Email Preview
          </button>
        </div>

        {/* Modal Form Content */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-6 text-xs">
          {activeTab === 'details' ? (
            <>
              {/* Row 1: Stage & Type */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="font-bold text-gray-700 dark:text-gray-200 block">
                    Interview Stage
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
                    Interview Delivery Type
                  </label>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(
                      [
                        { id: 'Google Meet', label: 'Google Meet', icon: Video },
                        { id: 'Physical', label: 'Physical Venue', icon: Building },
                        { id: 'Microsoft Teams', label: 'MS Teams', icon: Video },
                        { id: 'Zoom', label: 'Zoom', icon: Video },
                        { id: 'Telephone', label: 'Phone Call', icon: Phone },
                      ] as { id: InterviewType; label: string; icon: any }[]
                    ).map((item) => {
                      const Icon = item.icon;
                      const isSel = interviewType === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            setInterviewType(item.id);
                            if (item.id === 'Google Meet') setMeetingUrl('https://meet.google.com/abc-cho-2026');
                            else if (item.id === 'Microsoft Teams') setMeetingUrl('https://teams.microsoft.com/l/meetup-join/tlmn');
                            else if (item.id === 'Zoom') setMeetingUrl('https://zoom.us/j/9823412093');
                            else if (item.id === 'Telephone') setMeetingUrl(candidate.phone || '08021874085');
                          }}
                          className={`p-2 rounded-xl text-[11px] font-bold border transition-all flex items-center justify-center gap-1 text-center ${
                            isSel
                              ? 'text-white border-transparent'
                              : 'bg-gray-50 dark:bg-gray-800 text-gray-600 dark:text-gray-300 border-gray-200 dark:border-gray-700'
                          }`}
                          style={isSel ? theme.styles.primaryBtn : {}}
                        >
                          <Icon className="w-3.5 h-3.5" />
                          <span>{item.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Row 2: Date, Time, Duration, Timezone */}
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

              {/* Row 3: Online Link OR Physical Venue Details */}
              {interviewType !== 'Physical' ? (
                <div className="p-4 bg-slate-50 dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                      <Globe className="w-4 h-4" style={{ color: theme.primary }} />
                      Virtual Meeting URL ({interviewType})
                    </label>
                    <button
                      type="button"
                      onClick={handleGenerateLink}
                      className="text-[11px] font-bold flex items-center gap-1 transition-opacity hover:opacity-80"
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
                    A calendar invitation will automatically be created and emailed to candidate &amp; panel.
                  </p>
                </div>
              ) : (
                <div className="p-4 bg-slate-50 dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3">
                  <label className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <Building className="w-4 h-4" style={{ color: theme.primary }} /> Physical Venue Details
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <input
                      placeholder="Building / Complex"
                      value={building}
                      onChange={(e) => setBuilding(e.target.value)}
                      className={inputCls}
                    />
                    <input
                      placeholder="Floor / Wing"
                      value={floor}
                      onChange={(e) => setFloor(e.target.value)}
                      className={inputCls}
                    />
                    <input
                      placeholder="Room Name / Number"
                      value={room}
                      onChange={(e) => setRoom(e.target.value)}
                      className={inputCls}
                    />
                  </div>
                  <input
                    placeholder="Directions / Entry Gate Instructions"
                    value={directions}
                    onChange={(e) => setDirections(e.target.value)}
                    className={inputCls}
                  />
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
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => {}}
                          className="rounded"
                        />
                        <div className="truncate">
                          <p className="font-bold text-gray-900 dark:text-white truncate">{emp.name}</p>
                          <p className="text-[10px] text-gray-400 truncate">{emp.role}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Row 5: Candidate Instructions & Internal Notes */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="font-bold text-gray-700 dark:text-gray-200 block">
                    Candidate Instructions (Included in Candidate Email)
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
                    placeholder="Document name (e.g. Technical_Case_Study.pdf)"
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
            </>
          ) : (
            /* ══ LIVE BRANDED EMAIL PREVIEW ══ */
            <div className="space-y-6">
              {/* Candidate Email Preview Card */}
              <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-sm">
                <div
                  className="px-5 py-4 text-white flex items-center justify-between"
                  style={theme.styles.heroGradient}
                >
                  <div>
                    <p className="text-[10px] uppercase font-bold text-white/70">Candidate Invitation Email Preview</p>
                    <h3 className="font-extrabold text-sm text-white">
                      Subject: Interview Invitation — {stageName} for {candidate.vacancyTitle}
                    </h3>
                  </div>
                  {settings.organizationLogo && (
                    <img src={settings.organizationLogo} alt="" className="h-7 w-auto object-contain bg-white/20 p-1 rounded" />
                  )}
                </div>

                <div className="p-5 space-y-3 text-slate-800 text-xs leading-relaxed">
                  <p>Dear <strong>{candidate.firstName}</strong>,</p>
                  <p>
                    Congratulations! Following a review of your application, we are pleased to invite you to the{' '}
                    <strong>{stageName}</strong> stage for the position of{' '}
                    <strong>{candidate.vacancyTitle}</strong> at <strong>{settings.organizationName}</strong>.
                  </p>

                  <div
                    className="p-4 rounded-xl border space-y-1.5 font-sans"
                    style={{ backgroundColor: theme.primaryAlpha12, borderColor: theme.primaryAlpha20 }}
                  >
                    <p className="font-bold text-slate-900">Interview Details:</p>
                    <p>• <strong>Date:</strong> {scheduledDate}</p>
                    <p>• <strong>Time:</strong> {scheduledTime} ({durationMinutes} minutes)</p>
                    <p>• <strong>Format:</strong> {interviewType}</p>
                    <p>
                      • <strong>Location / Link:</strong>{' '}
                      {interviewType === 'Physical' ? `${building} — ${floor}, ${room}` : meetingUrl}
                    </p>
                    <p>• <strong>Interview Panel:</strong> {selectedPanel.join(', ')}</p>
                  </div>

                  {instructions && (
                    <div className="p-3 bg-amber-50 rounded-xl border border-amber-200">
                      <p className="font-bold text-amber-900">Instructions from HR:</p>
                      <p className="text-amber-800">{instructions}</p>
                    </div>
                  )}

                  <p className="pt-2 text-slate-500">
                    Warm regards,<br />
                    <strong>{settings.organizationName} Recruitment Team</strong>
                  </p>
                </div>
              </div>

              {/* Panel Notification Card */}
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-2">
                <p className="font-bold text-slate-900 flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-blue-600" />
                  Interviewer Panel Notification ({selectedPanel.length} Interviewers)
                </p>
                <p className="text-slate-600 text-[11px]">
                  Each panel member will receive an automated calendar invitation containing Candidate Dossier link, CV, Assessment rubric, and meeting details.
                </p>
              </div>
            </div>
          )}

          {/* Footer Submit Buttons */}
          <div className="pt-4 border-t border-gray-100 dark:border-gray-800 flex items-center justify-between">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-gray-100 text-gray-600 rounded-xl font-semibold hover:bg-gray-200 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 text-white font-bold rounded-xl flex items-center gap-2 shadow-lg transition-opacity hover:opacity-90"
              style={theme.styles.primaryBtn}
            >
              <CheckCircle2 className="w-4 h-4" /> Schedule Interview &amp; Send Invites
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
