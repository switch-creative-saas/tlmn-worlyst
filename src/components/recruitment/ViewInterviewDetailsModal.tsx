import type { ScheduledInterview } from '@/types/recruitment';
import { useRecruitmentTheme } from '@/hooks/useRecruitmentTheme';
import {
  X,
  Calendar,
  Clock,
  MapPin,
  Building,
  Video,
  Users,
  Paperclip,
  ExternalLink,
  Send,
  Award,
  Edit,
  Trash2,
  Phone,
  Info,
  Globe,
  FileText,
} from 'lucide-react';
import { toast } from 'sonner';

interface ViewInterviewDetailsModalProps {
  interview: ScheduledInterview | null;
  isOpen: boolean;
  onClose: () => void;
  onEdit: (interview: ScheduledInterview) => void;
  onCancel: (interview: ScheduledInterview) => void;
  onSendReminder: (interview: ScheduledInterview) => void;
  onOpenDossier: (candidateId: string) => void;
  onOpenScorecard: (interview: ScheduledInterview) => void;
}

export function ViewInterviewDetailsModal({
  interview,
  isOpen,
  onClose,
  onEdit,
  onCancel,
  onSendReminder,
  onOpenDossier,
  onOpenScorecard,
}: ViewInterviewDetailsModalProps) {
  const theme = useRecruitmentTheme();

  if (!isOpen || !interview) return null;

  const isOnline = interview.location.includes('http') || interview.location.includes('meet');

  const handleReminderClick = () => {
    onSendReminder(interview);
    toast.success(`Reminder notification & SMS sent to candidate ${interview.candidateName} and panel!`);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white dark:bg-gray-900 rounded-3xl border border-gray-100 dark:border-gray-800 shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div
          className="px-6 py-5 text-white flex items-center justify-between"
          style={theme.styles.secondarySurface}
        >
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-white/15 text-white">
              {isOnline ? <Video className="w-5 h-5" /> : <Building className="w-5 h-5" />}
            </div>
            <div>
              <span className="text-xs font-semibold text-white/70 uppercase tracking-widest">
                Interview Record Dossier
              </span>
              <h2 className="text-lg font-bold">{interview.candidateName}</h2>
              <p className="text-xs text-white/80">
                {interview.stageName} • {interview.vacancyTitle}
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full text-white/80">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Action Toolbar */}
        <div
          className="px-6 py-3 border-b flex items-center justify-between gap-2 overflow-x-auto text-xs"
          style={{ backgroundColor: `${theme.secondary}15`, borderColor: `${theme.secondary}30` }}
        >
          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => onOpenDossier(interview.candidateId)}
              className="px-3 py-1.5 bg-white dark:bg-gray-800 text-slate-800 dark:text-white font-bold rounded-xl flex items-center gap-1.5 border shadow-sm hover:bg-gray-50"
            >
              <FileText className="w-3.5 h-3.5 text-blue-600" /> Open Candidate Dossier
            </button>
            <button
              onClick={handleReminderClick}
              className="px-3 py-1.5 bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-xl flex items-center gap-1.5 shadow-sm"
            >
              <Send className="w-3.5 h-3.5" /> Send Reminder
            </button>
            <button
              onClick={() => onEdit(interview)}
              className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl flex items-center gap-1.5 shadow-sm"
            >
              <Edit className="w-3.5 h-3.5" /> Edit / Reschedule
            </button>
          </div>

          <button
            onClick={() => onCancel(interview)}
            className="px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl flex items-center gap-1.5 shadow-sm"
          >
            <Trash2 className="w-3.5 h-3.5" /> Cancel Interview
          </button>
        </div>

        {/* Body Content */}
        <div className="p-6 space-y-5 text-xs overflow-y-auto flex-1">
          {/* Status & Date Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-gray-50 dark:bg-gray-900 p-4 rounded-2xl border border-gray-100 dark:border-gray-800">
            <div>
              <span className="text-[10px] font-semibold text-gray-400 uppercase">Status</span>
              <p className="font-extrabold text-sm text-gray-900 dark:text-white">{interview.status}</p>
            </div>
            <div>
              <span className="text-[10px] font-semibold text-gray-400 uppercase">Date</span>
              <p className="font-bold text-gray-900 dark:text-white">{interview.scheduledDate}</p>
            </div>
            <div>
              <span className="text-[10px] font-semibold text-gray-400 uppercase">Time &amp; Duration</span>
              <p className="font-bold text-gray-900 dark:text-white">
                {interview.scheduledTime} ({interview.durationMinutes}m)
              </p>
            </div>
            <div>
              <span className="text-[10px] font-semibold text-gray-400 uppercase">Format</span>
              <p className="font-bold text-gray-900 dark:text-white">{interview.interviewType || 'Virtual'}</p>
            </div>
          </div>

          {/* Location / Venue Card */}
          <div className="p-4 rounded-2xl border bg-white dark:bg-gray-800 space-y-2">
            <h4 className="font-bold text-gray-900 dark:text-white flex items-center gap-2">
              {isOnline ? <Globe className="w-4 h-4 text-blue-600" /> : <Building className="w-4 h-4 text-emerald-600" />}
              {isOnline ? 'Virtual Meeting Access' : 'Physical Venue Information'}
            </h4>

            {isOnline ? (
              <div className="space-y-1.5">
                <p className="font-mono text-xs text-blue-600 bg-blue-50 dark:bg-blue-950/30 p-2.5 rounded-xl break-all">
                  {interview.location}
                </p>
                <a
                  href={interview.location}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-white font-bold rounded-xl text-xs"
                  style={theme.styles.primaryBtn}
                >
                  Join Virtual Room <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            ) : (
              <div className="space-y-1 text-gray-600 dark:text-gray-300">
                {interview.venueDetails?.officeLocation && (
                  <p><strong>Office:</strong> {interview.venueDetails.officeLocation}</p>
                )}
                <p><strong>Building:</strong> {interview.venueDetails?.building || interview.location}</p>
                {interview.venueDetails?.floor && <p><strong>Floor:</strong> {interview.venueDetails.floor}</p>}
                {interview.venueDetails?.room && <p><strong>Room:</strong> {interview.venueDetails.room}</p>}
                {interview.venueDetails?.address && <p><strong>Address:</strong> {interview.venueDetails.address}</p>}
                {interview.venueDetails?.directions && (
                  <p className="text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/30 p-2.5 rounded-xl mt-2">
                    <strong>Directions:</strong> {interview.venueDetails.directions}
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Assigned Panel Members */}
          <div className="space-y-2">
            <h4 className="font-bold text-gray-900 dark:text-white flex items-center gap-1.5">
              <Users className="w-4 h-4 text-purple-600" /> Interview Panel Members ({interview.interviewers.length})
            </h4>
            <div className="flex flex-wrap gap-2">
              {interview.interviewers.map((name) => (
                <div
                  key={name}
                  className="px-3 py-2 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 font-bold text-gray-800 dark:text-gray-200 flex items-center gap-2"
                >
                  <div
                    className="w-5 h-5 rounded-full flex items-center justify-center text-[10px] text-white font-extrabold"
                    style={{ backgroundColor: theme.primary }}
                  >
                    {name.charAt(0)}
                  </div>
                  <span>{name}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Instructions & Internal Notes */}
          {(interview.instructions || interview.internalNotes) && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {interview.instructions && (
                <div className="p-3 bg-amber-50 dark:bg-amber-950/20 rounded-xl border border-amber-200 dark:border-amber-900/40">
                  <p className="font-bold text-amber-900 dark:text-amber-300 mb-1">Candidate Instructions</p>
                  <p className="text-amber-800 dark:text-amber-200">{interview.instructions}</p>
                </div>
              )}
              {interview.internalNotes && (
                <div className="p-3 bg-slate-50 dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800">
                  <p className="font-bold text-slate-900 dark:text-slate-200 mb-1">HR Internal Notes</p>
                  <p className="text-slate-600 dark:text-slate-400">{interview.internalNotes}</p>
                </div>
              )}
            </div>
          )}

          {/* Attachments */}
          {(interview.attachments ?? []).length > 0 && (
            <div className="space-y-2">
              <h4 className="font-bold text-gray-900 dark:text-white flex items-center gap-1.5">
                <Paperclip className="w-4 h-4 text-emerald-600" /> Attached Assessment Files
              </h4>
              <div className="flex flex-wrap gap-2">
                {interview.attachments?.map((att) => (
                  <div
                    key={att.id}
                    className="px-3 py-2 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 font-semibold text-gray-700 dark:text-gray-200 flex items-center gap-2"
                  >
                    <Paperclip className="w-3.5 h-3.5 text-gray-400" />
                    <span>{att.name}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Scorecard CTA */}
          <div className="pt-3 border-t border-gray-100 dark:border-gray-800">
            <button
              onClick={() => {
                onClose();
                onOpenScorecard(interview);
              }}
              className="w-full py-3 text-white text-xs font-bold rounded-2xl flex items-center justify-center gap-2 shadow-md"
              style={theme.styles.primaryBtn}
            >
              <Award className="w-4 h-4" /> Open Scorecard &amp; Evaluate Candidate
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
