import { useState } from 'react';
import type { ScheduledInterview, CandidateStage } from '@/types/recruitment';
import { useRecruitmentTheme } from '@/hooks/useRecruitmentTheme';
import { X, AlertOctagon, Send } from 'lucide-react';
import { toast } from 'sonner';

interface CancelInterviewModalProps {
  interview: ScheduledInterview | null;
  isOpen: boolean;
  onClose: () => void;
  onConfirmCancel: (
    interviewId: string,
    reason: string,
    restoreStage: CandidateStage
  ) => void;
}

const CANCELLATION_REASONS = [
  'Candidate requested cancellation',
  'Interviewer panel unavailable',
  'Vacancy filled / put on hold',
  'Technical issues with venue/connectivity',
  'Candidate failed pre-interview check',
  'Other',
];

export function CancelInterviewModal({
  interview,
  isOpen,
  onClose,
  onConfirmCancel,
}: CancelInterviewModalProps) {
  const theme = useRecruitmentTheme();

  const [reason, setReason] = useState<string>(CANCELLATION_REASONS[0]);
  const [customNotes, setCustomNotes] = useState<string>('');
  const [restoreStage, setRestoreStage] = useState<CandidateStage>('Shortlisted');

  if (!isOpen || !interview) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onConfirmCancel(interview.id, `${reason}. ${customNotes}`.trim(), restoreStage);
    toast.success(`Interview cancelled. Candidate reverted to ${restoreStage} stage & notifications sent.`);
    onClose();
  };

  const inputCls =
    'w-full text-xs p-2.5 border border-gray-200 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none';

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-white dark:bg-gray-900 rounded-3xl border border-gray-100 dark:border-gray-800 shadow-2xl w-full max-w-lg overflow-hidden">
        {/* Header */}
        <div className="px-6 py-5 bg-red-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-red-800 rounded-xl text-red-200">
              <AlertOctagon className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xs font-semibold text-red-200 uppercase tracking-wider">
                Interview Cancellation
              </span>
              <h3 className="text-lg font-bold">Cancel Scheduled Interview</h3>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full text-red-200">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs">
          <div className="p-3 bg-red-50 dark:bg-red-950/20 border border-red-100 dark:border-red-900/40 rounded-xl">
            <p className="font-bold text-red-900 dark:text-red-300">
              {interview.candidateName} — {interview.vacancyTitle}
            </p>
            <p className="text-[11px] text-red-700 dark:text-red-400">
              Scheduled: {interview.scheduledDate} at {interview.scheduledTime} ({interview.stageName})
            </p>
          </div>

          <div className="space-y-1.5">
            <label className="font-bold text-gray-700 dark:text-gray-200 block">
              Cancellation Reason (Required)
            </label>
            <select
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className={inputCls}
            >
              {CANCELLATION_REASONS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="font-bold text-gray-700 dark:text-gray-200 block">
              Revert Candidate Stage To:
            </label>
            <select
              value={restoreStage}
              onChange={(e) => setRestoreStage(e.target.value as CandidateStage)}
              className={inputCls}
            >
              <option value="Shortlisted">Shortlisted</option>
              <option value="Screening">Screening</option>
              <option value="Application Received">Application Received</option>
              <option value="Talent Pool">Talent Pool</option>
            </select>
            <p className="text-[10px] text-gray-400">
              Historical interview records are preserved in audit trail.
            </p>
          </div>

          <div className="space-y-1.5">
            <label className="font-bold text-gray-700 dark:text-gray-200 block">
              Additional Notes to Participants
            </label>
            <textarea
              rows={3}
              value={customNotes}
              onChange={(e) => setCustomNotes(e.target.value)}
              placeholder="Notes to candidate & panel regarding cancellation..."
              className={inputCls}
            />
          </div>

          <div className="pt-2 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-gray-100 text-gray-600 rounded-xl font-semibold hover:bg-gray-200"
            >
              Back
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl flex items-center gap-1.5 shadow-md"
            >
              <Send className="w-4 h-4" /> Cancel Interview &amp; Notify
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
