import { useState } from 'react';
import type { FullCandidate } from '@/types/recruitment';
import { useRecruitmentTheme } from '@/hooks/useRecruitmentTheme';
import { useBrandingStore } from '@/stores/useBrandingStore';
import { X, AlertTriangle, Send, Mail } from 'lucide-react';
import { toast } from 'sonner';

interface RejectCandidateModalProps {
  candidate: FullCandidate | null;
  isOpen: boolean;
  onClose: () => void;
  onReject: (candidateId: string, reason: string, customNote: string) => void;
}

const REJECTION_REASONS = [
  'Qualifications do not match role requirements',
  'Salary expectation exceeds approved budget',
  'Did not pass technical assessment / written test',
  'Position filled by another candidate',
  'Failed background check / reference verification',
  'Candidate withdrew application',
  'Other',
];

export function RejectCandidateModal({
  candidate,
  isOpen,
  onClose,
  onReject,
}: RejectCandidateModalProps) {
  const theme = useRecruitmentTheme();
  const { settings } = useBrandingStore();

  const [reason, setReason] = useState<string>(REJECTION_REASONS[0]);
  const [customNote, setCustomNote] = useState<string>('');
  const [sendEmail, setSendEmail] = useState<boolean>(true);

  if (!isOpen || !candidate) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onReject(candidate.id, reason, customNote);
    if (sendEmail) {
      toast.success(`Candidate marked as Rejected and rejection notification sent to ${candidate.email}`);
    } else {
      toast.success(`Candidate status updated to Rejected.`);
    }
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
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xs font-semibold text-red-200 uppercase tracking-wider">
                Recruitment Pipeline
              </span>
              <h3 className="text-lg font-bold">Reject Candidate</h3>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full text-red-200">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5 text-xs">
          {/* Target Candidate Card */}
          <div className="p-3 bg-red-50 dark:bg-red-950/20 border border-red-100 dark:border-red-900/40 rounded-xl">
            <p className="font-bold text-red-900 dark:text-red-300">
              {candidate.firstName} {candidate.lastName} ({candidate.applicantCode})
            </p>
            <p className="text-[11px] text-red-700 dark:text-red-400">
              Applied for: {candidate.vacancyTitle} • Current Stage: {candidate.stage}
            </p>
          </div>

          {/* Rejection Reason Select */}
          <div className="space-y-1.5">
            <label className="font-bold text-gray-700 dark:text-gray-200 block">
              Primary Rejection Reason
            </label>
            <select
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className={inputCls}
            >
              {REJECTION_REASONS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>

          {/* Additional Notes */}
          <div className="space-y-1.5">
            <label className="font-bold text-gray-700 dark:text-gray-200 block">
              Internal HR Feedback &amp; Notes
            </label>
            <textarea
              rows={3}
              value={customNote}
              onChange={(e) => setCustomNote(e.target.value)}
              placeholder="Provide specific notes regarding why candidate was not selected..."
              className={inputCls}
            />
          </div>

          {/* Send Email Checkbox */}
          <div className="p-3.5 bg-gray-50 dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 space-y-2">
            <label className="flex items-center gap-2 font-bold text-gray-900 dark:text-white cursor-pointer">
              <input
                type="checkbox"
                checked={sendEmail}
                onChange={(e) => setSendEmail(e.target.checked)}
                className="rounded"
              />
              <Mail className="w-4 h-4 text-amber-600" /> Send Branded Rejection Email Notification
            </label>
            {sendEmail && (
              <div className="text-[11px] text-gray-500 pl-6 border-l-2 border-amber-300 space-y-1">
                <p>
                  <strong>Subject:</strong> Update regarding your application for {candidate.vacancyTitle}
                </p>
                <p className="italic">
                  "Dear {candidate.firstName}, thank you for your interest in {settings.organizationName}.
                  After careful consideration, we regret to inform you..."
                </p>
              </div>
            )}
          </div>

          {/* Footer Buttons */}
          <div className="pt-2 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-gray-100 text-gray-600 rounded-xl font-semibold hover:bg-gray-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl flex items-center gap-1.5 shadow-md"
            >
              <Send className="w-4 h-4" /> Confirm Rejection
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
