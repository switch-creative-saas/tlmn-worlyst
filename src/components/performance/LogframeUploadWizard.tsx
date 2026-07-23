import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ChevronRight, ChevronLeft } from 'lucide-react';
import { GlassCard } from '@/components/glass/GlassCard';
import { GlassPanel } from '@/components/glass/GlassPanel';
import { Button } from '@/components/ui/button';
import { useBrandingStore } from '@/stores/useBrandingStore';
import { type LogframeUploadWizardState, type ProgramLogframe } from '@/types/performance';
import LogframeStep1 from './LogframeSteps/Step1ProjectInfo';
import LogframeStep2 from './LogframeSteps/Step2FileUpload';
import LogframeStep3 from './LogframeSteps/Step3Mapping';
import LogframeStep4 from './LogframeSteps/Step4Review';
import LogframeStep5 from './LogframeSteps/Step5Publish';

interface LogframeUploadWizardProps {
  isOpen: boolean;
  onClose: () => void;
  onPublish?: (logframe: ProgramLogframe) => void;
}

export default function LogframeUploadWizard({
  isOpen,
  onClose,
  onPublish,
}: LogframeUploadWizardProps) {
  const branding = useBrandingStore((s) => s.branding);
  const [wizardState, setWizardState] = useState<LogframeUploadWizardState>({
    step: 1,
  });

  const handleNext = useCallback((data: Partial<LogframeUploadWizardState>) => {
    setWizardState((prev) => ({
      ...prev,
      ...data,
      step: (prev.step + 1) as 1 | 2 | 3 | 4 | 5,
    }));
  }, []);

  const handlePrevious = useCallback(() => {
    setWizardState((prev) => ({
      ...prev,
      step: (Math.max(1, prev.step - 1) as 1 | 2 | 3 | 4 | 5),
    }));
  }, []);

  const handlePublish = useCallback(
    (logframe: ProgramLogframe) => {
      setWizardState((prev) => ({
        ...prev,
        publishedLogframe: logframe,
      }));
      onPublish?.(logframe);
    },
    [onPublish]
  );

  const handleClose = useCallback(() => {
    setWizardState({ step: 1 });
    onClose();
  }, [onClose]);

  const steps = [
    { number: 1, title: 'Project Info', completed: wizardState.projectInfo !== undefined },
    { number: 2, title: 'File Upload', completed: wizardState.fileData !== undefined },
    { number: 3, title: 'Column Mapping', completed: wizardState.columnMapping !== undefined },
    { number: 4, title: 'Review', completed: wizardState.previewData !== undefined },
    { number: 5, title: 'Publish', completed: false },
  ];

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="w-full max-w-3xl"
        >
          <GlassPanel className="shadow-2xl">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-white/10 p-6">
              <div>
                <h2 className="text-2xl font-bold">Upload Program Logframe</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Step {wizardState.step} of 5: {steps[wizardState.step - 1].title}
                </p>
              </div>
              <button
                onClick={handleClose}
                className="rounded-lg p-2 hover:bg-white/10 transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Progress Steps */}
            <div className="flex gap-2 border-b border-white/10 px-6 py-4">
              {steps.map((step, idx) => (
                <div key={step.number} className="flex items-center gap-2">
                  <div
                    className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-medium transition-colors ${
                      wizardState.step >= step.number
                        ? 'bg-gradient-to-r text-white'
                        : 'bg-white/10 text-muted-foreground'
                    }`}
                    style={
                      wizardState.step >= step.number
                        ? {
                            background: `linear-gradient(135deg, ${branding.primaryColor || '#8B5CF6'}, ${branding.secondaryColor || '#3B82F6'})`,
                          }
                        : {}
                    }
                  >
                    {step.number}
                  </div>
                  <span className="hidden text-sm font-medium sm:inline">{step.title}</span>
                  {idx < steps.length - 1 && (
                    <div className="mx-1 hidden h-0.5 w-8 bg-white/10 sm:block" />
                  )}
                </div>
              ))}
            </div>

            {/* Content */}
            <div className="min-h-[400px] p-6">
              <AnimatePresence mode="wait">
                {wizardState.step === 1 && (
                  <motion.div
                    key="step1"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                  >
                    <LogframeStep1
                      data={wizardState.projectInfo}
                      onNext={handleNext}
                    />
                  </motion.div>
                )}
                {wizardState.step === 2 && (
                  <motion.div
                    key="step2"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                  >
                    <LogframeStep2
                      data={wizardState.fileData}
                      onNext={handleNext}
                    />
                  </motion.div>
                )}
                {wizardState.step === 3 && (
                  <motion.div
                    key="step3"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                  >
                    <LogframeStep3
                      fileData={wizardState.fileData}
                      data={wizardState.columnMapping}
                      onNext={handleNext}
                    />
                  </motion.div>
                )}
                {wizardState.step === 4 && (
                  <motion.div
                    key="step4"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                  >
                    <LogframeStep4
                      projectInfo={wizardState.projectInfo}
                      previewData={wizardState.previewData}
                      onNext={handleNext}
                    />
                  </motion.div>
                )}
                {wizardState.step === 5 && (
                  <motion.div
                    key="step5"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                  >
                    <LogframeStep5
                      wizardState={wizardState}
                      onPublish={handlePublish}
                      onClose={handleClose}
                    />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between border-t border-white/10 px-6 py-4">
              <Button
                variant="outline"
                onClick={handlePrevious}
                disabled={wizardState.step === 1}
                className="gap-2"
              >
                <ChevronLeft className="h-4 w-4" />
                Previous
              </Button>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={handleClose}
                >
                  Cancel
                </Button>
                {wizardState.step < 5 && (
                  <Button
                    onClick={() => handleNext({})}
                    className="gap-2"
                    disabled={
                      (wizardState.step === 1 && !wizardState.projectInfo) ||
                      (wizardState.step === 2 && !wizardState.fileData) ||
                      (wizardState.step === 3 && !wizardState.columnMapping) ||
                      (wizardState.step === 4 && !wizardState.previewData)
                    }
                  >
                    Next
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                )}
              </div>
            </div>
          </GlassPanel>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
