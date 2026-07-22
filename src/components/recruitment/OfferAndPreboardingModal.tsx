import { useState } from 'react';
import type { FullCandidate, OfferDetails } from '@/types/recruitment';
import { useRecruitmentTheme } from '@/hooks/useRecruitmentTheme';
import { useBrandingStore } from '@/stores/useBrandingStore';
import {
  X,
  FileCheck,
  Send,
  UserCheck,
  CheckCircle2,
  Sparkles,
  FileText,
} from 'lucide-react';

interface OfferAndPreboardingModalProps {
  candidate: FullCandidate | null;
  isOpen: boolean;
  onClose: () => void;
  onSendOffer: (candidateId: string, offer: Partial<OfferDetails>) => void;
  onConvertPreboarding: (candidate: FullCandidate) => void;
}

export function OfferAndPreboardingModal({
  candidate,
  isOpen,
  onClose,
  onSendOffer,
  onConvertPreboarding,
}: OfferAndPreboardingModalProps) {
  const theme = useRecruitmentTheme();
  const { settings } = useBrandingStore();
  const [salaryOffered, setSalaryOffered] = useState<number>(candidate?.salaryExpectation || 550000);
  const [currency, setCurrency] = useState<string>('NGN');
  const [startDate, setStartDate] = useState<string>('2026-09-01');
  const [offerSent, setOfferSent] = useState<boolean>(candidate?.stage === 'Offer Sent');

  if (!isOpen || !candidate) return null;

  const handleSendOfferSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSendOffer(candidate.id, {
      salaryOffered,
      currency,
      startDate,
      status: 'Sent',
      sentDate: new Date().toISOString().split('T')[0],
    });
    setOfferSent(true);
  };

  const handleHireAndConvert = () => {
    onConvertPreboarding(candidate);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-white dark:bg-gray-900 rounded-3xl border border-gray-100 dark:border-gray-800 shadow-2xl w-full max-w-xl overflow-hidden">
        {/* Header */}
        <div
          className="px-6 py-5 border-b border-white/10 text-white flex items-center justify-between"
          style={theme.styles.secondarySurface}
        >
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl" style={{ backgroundColor: 'rgba(255,255,255,0.15)' }}>
              <FileCheck className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xs font-semibold text-white/70 uppercase tracking-widest">
                Offer &amp; Preboarding Management
              </span>
              <h3 className="text-lg font-bold">{candidate.firstName} {candidate.lastName}</h3>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full text-white/80">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-6 text-xs">
          {!offerSent ? (
            <form onSubmit={handleSendOfferSubmit} className="space-y-4">
              <div
                className="p-4 rounded-2xl border space-y-1"
                style={{ backgroundColor: theme.primaryAlpha12, borderColor: theme.primaryAlpha20 }}
              >
                <p className="font-bold" style={{ color: theme.primary }}>Generate Official Employment Offer</p>
                <p className="text-[11px] text-gray-500">Configure salary terms, start date, and generate digital signature link.</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="font-bold text-gray-700 dark:text-gray-200 block mb-1">Monthly Salary Offered</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      value={salaryOffered}
                      onChange={(e) => setSalaryOffered(parseInt(e.target.value) || 0)}
                      className="w-full p-2.5 border border-gray-200 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-900 font-bold text-gray-900 dark:text-white"
                    />
                    <select
                      value={currency}
                      onChange={(e) => setCurrency(e.target.value)}
                      className="p-2.5 border border-gray-200 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-900 font-bold text-gray-900 dark:text-white"
                    >
                      <option value="NGN">NGN</option>
                      <option value="USD">USD</option>
                      <option value="GBP">GBP</option>
                      <option value="EUR">EUR</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="font-bold text-gray-700 dark:text-gray-200 block mb-1">Expected Start Date</label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full p-2.5 border border-gray-200 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-900 font-bold text-gray-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 space-y-2">
                <p className="font-bold text-gray-900 dark:text-white flex items-center gap-1.5">
                  <FileText className="w-4 h-4" style={{ color: theme.primary }} /> Digital Contract &amp; Code of Conduct
                </p>
                <p className="text-[11px] text-gray-500">
                  Includes {settings.organizationName} Standard Employee Health Hazards Allowance, Medical Insurance Coverage, and 10% Employer Pension Match.
                </p>
              </div>

              <div className="pt-2 flex justify-end gap-3">
                <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-100 text-gray-600 rounded-xl font-semibold">
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 text-white font-bold rounded-xl flex items-center gap-2 shadow-md transition-opacity hover:opacity-90"
                  style={{ backgroundColor: '#2563EB' }}
                >
                  <Send className="w-4 h-4" /> Send Offer Letter to Candidate
                </button>
              </div>
            </form>
          ) : (
            <div className="space-y-6">
              <div
                className="p-4 rounded-2xl border flex items-center gap-3"
                style={{ backgroundColor: theme.primaryAlpha12, borderColor: theme.primaryAlpha20 }}
              >
                <CheckCircle2 className="w-6 h-6 flex-shrink-0" style={{ color: theme.primary }} />
                <div>
                  <p className="font-bold text-sm" style={{ color: theme.primary }}>Offer Letter Sent Successfully!</p>
                  <p className="text-[11px] text-gray-600">
                    Offer of {salaryOffered.toLocaleString()} {currency}/month sent to {candidate.email}. Candidate has accepted offer.
                  </p>
                </div>
              </div>

              {/* Preboarding Transition */}
              <div className="bg-white dark:bg-gray-800 p-5 rounded-2xl border border-gray-100 dark:border-gray-700 space-y-3">
                <h4 className="font-bold text-sm text-gray-900 dark:text-white flex items-center gap-2">
                  <Sparkles className="w-4 h-4" style={{ color: theme.primary }} />
                  Automatic Preboarding &amp; Employee Profile Creation
                </h4>
                <p className="text-gray-500">
                  Clicking <span className="font-bold" style={{ color: theme.primary }}>"Hire Candidate"</span> will convert this candidate without recreation:
                </p>
                <ul className="list-disc pl-5 space-y-1 text-gray-600 dark:text-gray-300">
                  <li>Generate Employee Number (e.g. <span className="font-mono font-bold">{settings.organizationAcronym}-2026-092</span>)</li>
                  <li>Initialize Preboarding Record &amp; Document Checklists</li>
                  <li>Transfer candidate bio to {settings.organizationName} Employee Profile &amp; Attendance roster</li>
                </ul>
              </div>

              <div className="pt-2 flex justify-end gap-3">
                <button onClick={onClose} className="px-4 py-2 bg-gray-100 text-gray-600 rounded-xl font-semibold">
                  Close
                </button>
                <button
                  onClick={handleHireAndConvert}
                  className="px-6 py-2.5 text-white font-bold rounded-xl flex items-center gap-2 shadow-lg transition-opacity hover:opacity-90"
                  style={theme.styles.primaryBtn}
                >
                  <UserCheck className="w-4 h-4" /> Finalize Hire &amp; Create Employee Record
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
