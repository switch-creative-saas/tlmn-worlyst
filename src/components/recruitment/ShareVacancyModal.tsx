import { useState } from 'react';
import type { Vacancy } from '@/types/recruitment';
import { useRecruitmentTheme } from '@/hooks/useRecruitmentTheme';
import { useBrandingStore } from '@/stores/useBrandingStore';
import {
  X,
  Copy,
  Check,
  QrCode,
  Mail,
  Share2,
  Globe,
} from 'lucide-react';

interface ShareVacancyModalProps {
  vacancy: Vacancy | null;
  isOpen: boolean;
  onClose: () => void;
  onOpenPublicPortal: (vacancy: Vacancy) => void;
}

export function ShareVacancyModal({
  vacancy,
  isOpen,
  onClose,
  onOpenPublicPortal,
}: ShareVacancyModalProps) {
  const theme = useRecruitmentTheme();
  const { settings } = useBrandingStore();
  const [copied, setCopied] = useState<boolean>(false);

  if (!isOpen || !vacancy) return null;

  // Build public URL from org branding, not hardcoded domain
  const orgSlug = settings.organizationAcronym?.toLowerCase() || 'org';
  const publicUrl = `https://careers.${orgSlug}.org/jobs/${vacancy.slug}`;

  const handleCopy = () => {
    navigator.clipboard.writeText(publicUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-white dark:bg-gray-900 rounded-3xl border border-gray-100 dark:border-gray-800 shadow-2xl w-full max-w-lg overflow-hidden">
        {/* Header */}
        <div
          className="px-6 py-5 border-b border-white/10 text-white flex items-center justify-between"
          style={theme.styles.secondarySurface}
        >
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl" style={{ backgroundColor: 'rgba(255,255,255,0.15)' }}>
              <Share2 className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="text-xs font-semibold text-white/70 uppercase tracking-widest">Share Public Vacancy</span>
              <h3 className="text-lg font-bold truncate max-w-xs">{vacancy.title}</h3>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full transition-colors text-white/80">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Public Link */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-gray-700 dark:text-gray-200">Public Application Link</label>
            <div className="flex items-center gap-2">
              <div className="flex-1 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl px-3 py-2.5 text-xs text-gray-800 dark:text-gray-200 font-mono truncate">
                {publicUrl}
              </div>
              <button
                onClick={handleCopy}
                className="px-4 py-2.5 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 shadow-sm transition-opacity hover:opacity-90 whitespace-nowrap"
                style={theme.styles.primaryBtn}
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                <span>{copied ? 'Copied!' : 'Copy Link'}</span>
              </button>
            </div>
          </div>

          {/* QR Code */}
          <div
            className="p-5 rounded-2xl border flex items-center gap-5"
            style={{ backgroundColor: theme.primaryAlpha12, borderColor: theme.primaryAlpha20 }}
          >
            <div className="bg-white p-3 rounded-2xl shadow-md border border-gray-100 flex items-center justify-center">
              <div className="w-24 h-24 bg-gray-900 rounded-lg p-2 flex flex-col justify-between">
                <div className="flex justify-between">
                  <div className="w-6 h-6 border-2 border-white bg-black flex items-center justify-center">
                    <div className="w-2 h-2 bg-white" />
                  </div>
                  <div className="w-6 h-6 border-2 border-white bg-black flex items-center justify-center">
                    <div className="w-2 h-2 bg-white" />
                  </div>
                </div>
                <div className="flex justify-between items-end">
                  <div className="w-6 h-6 border-2 border-white bg-black flex items-center justify-center">
                    <div className="w-2 h-2 bg-white" />
                  </div>
                  <div className="w-4 h-4 rounded-sm" style={{ backgroundColor: theme.primary }} />
                </div>
              </div>
            </div>
            <div className="space-y-1.5 flex-1">
              <span className="text-xs font-bold text-gray-900 dark:text-white flex items-center gap-1.5">
                <QrCode className="w-4 h-4" style={{ color: theme.primary }} /> Printable QR Code
              </span>
              <p className="text-xs text-gray-500">
                Scan to open the mobile application form directly in the {settings.organizationName} Careers portal.
              </p>
              <button
                onClick={handleCopy}
                className="text-xs font-bold underline pt-1 block transition-opacity hover:opacity-70"
                style={{ color: theme.primary }}
              >
                Download QR Code Image
              </button>
            </div>
          </div>

          {/* Share Buttons */}
          <div className="grid grid-cols-2 gap-3 pt-2">
            <a
              href={`mailto:?subject=Job Opening: ${vacancy.title}&body=Check out this position at ${settings.organizationName}: ${publicUrl}`}
              className="p-3 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-xl text-xs font-semibold text-gray-700 dark:text-gray-200 flex items-center justify-center gap-2 transition-colors"
            >
              <Mail className="w-4 h-4 text-amber-600" /> Email Share
            </a>
            <button
              onClick={() => { onOpenPublicPortal(vacancy); onClose(); }}
              className="p-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-opacity hover:opacity-80"
              style={theme.styles.badge}
            >
              <Globe className="w-4 h-4" style={{ color: theme.primary }} /> Preview Public Portal
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
