import { useState } from 'react';
import type { FullCandidate } from '@/types/recruitment';
import { useRecruitmentTheme } from '@/hooks/useRecruitmentTheme';
import { useBrandingStore } from '@/stores/useBrandingStore';
import { X, FileUp, Send, CheckSquare } from 'lucide-react';
import { toast } from 'sonner';

interface RequestDocumentsModalProps {
  candidate: FullCandidate | null;
  isOpen: boolean;
  onClose: () => void;
  onRequestDocuments: (candidateId: string, requestedDocs: string[], instructions: string) => void;
}

const AVAILABLE_DOCUMENTS = [
  'NYSC Discharge Certificate',
  'Medical Practice License / Registration',
  'Academic Transcripts & Degree Certificate',
  'Guarantor & Reference Verification Form',
  'National ID / NIN Proof',
  'Passport Photograph',
  'Police Character Clearance',
];

export function RequestDocumentsModal({
  candidate,
  isOpen,
  onClose,
  onRequestDocuments,
}: RequestDocumentsModalProps) {
  const theme = useRecruitmentTheme();
  const { settings } = useBrandingStore();

  const [selectedDocs, setSelectedDocs] = useState<string[]>([
    'NYSC Discharge Certificate',
    'Medical Practice License / Registration',
  ]);
  const [instructions, setInstructions] = useState<string>(
    'Please upload clear PDF scans of the selected documents to complete your recruitment dossier.'
  );
  const [dueDate, setDueDate] = useState<string>('2026-08-05');

  if (!isOpen || !candidate) return null;

  const toggleDoc = (docName: string) => {
    if (selectedDocs.includes(docName)) {
      if (selectedDocs.length === 1) {
        toast.error('Select at least one document to request.');
        return;
      }
      setSelectedDocs(selectedDocs.filter((d) => d !== docName));
    } else {
      setSelectedDocs([...selectedDocs, docName]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onRequestDocuments(candidate.id, selectedDocs, instructions);
    toast.success(`Document upload request sent to ${candidate.email}!`);
    onClose();
  };

  const inputCls =
    'w-full text-xs p-2.5 border border-gray-200 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none';

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-white dark:bg-gray-900 rounded-3xl border border-gray-100 dark:border-gray-800 shadow-2xl w-full max-w-lg overflow-hidden">
        {/* Header */}
        <div
          className="px-6 py-5 border-b border-white/10 text-white flex items-center justify-between"
          style={theme.styles.secondarySurface}
        >
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white/15 rounded-xl text-white">
              <FileUp className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xs font-semibold text-white/70 uppercase tracking-widest">
                Document Verification
              </span>
              <h3 className="text-lg font-bold">Request Candidate Documents</h3>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full text-white/80">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5 text-xs">
          <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700">
            <p className="font-bold text-gray-900 dark:text-white">
              Candidate: {candidate.firstName} {candidate.lastName} ({candidate.email})
            </p>
            <p className="text-[11px] text-gray-500">Vacancy: {candidate.vacancyTitle}</p>
          </div>

          {/* Documents Selection */}
          <div className="space-y-2">
            <label className="font-bold text-gray-700 dark:text-gray-200 block">
              Select Missing Documents Needed
            </label>
            <div className="space-y-1.5">
              {AVAILABLE_DOCUMENTS.map((doc) => {
                const checked = selectedDocs.includes(doc);
                return (
                  <div
                    key={doc}
                    onClick={() => toggleDoc(doc)}
                    className={`p-2.5 rounded-xl border cursor-pointer transition-all flex items-center justify-between ${
                      checked
                        ? 'bg-white dark:bg-gray-800 border-2 shadow-sm font-semibold'
                        : 'bg-gray-50 dark:bg-gray-900/50 border-gray-100 dark:border-gray-800 text-gray-500'
                    }`}
                    style={checked ? { borderColor: theme.primary } : {}}
                  >
                    <div className="flex items-center gap-2">
                      <CheckSquare
                        className="w-4 h-4"
                        style={checked ? { color: theme.primary } : { color: '#9CA3AF' }}
                      />
                      <span>{doc}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Due Date & Instructions */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="font-bold text-gray-700 dark:text-gray-200 block">
                Submission Deadline
              </label>
              <input
                type="date"
                required
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className={inputCls}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="font-bold text-gray-700 dark:text-gray-200 block">
              Instructions to Candidate
            </label>
            <textarea
              rows={3}
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              className={inputCls}
            />
          </div>

          {/* Submit Buttons */}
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
              className="px-5 py-2.5 text-white font-bold rounded-xl flex items-center gap-1.5 shadow-md transition-opacity hover:opacity-90"
              style={theme.styles.primaryBtn}
            >
              <Send className="w-4 h-4" /> Send Upload Request Email
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
