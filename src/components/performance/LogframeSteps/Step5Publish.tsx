import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { GlassCard } from '@/components/glass/GlassCard';
import { Button } from '@/components/ui/button';
import { CheckCircle2, Clock, AlertCircle } from 'lucide-react';
import { type LogframeUploadWizardState, type ProgramLogframe } from '@/types/performance';

interface Step5Props {
  wizardState: LogframeUploadWizardState;
  onPublish: (logframe: ProgramLogframe) => void;
  onClose: () => void;
}

export default function LogframeStep5({ wizardState, onPublish, onClose }: Step5Props) {
  const [isPublishing, setIsPublishing] = useState(false);
  const [publishComplete, setPublishComplete] = useState(false);

  useEffect(() => {
    // Simulate publishing delay
    if (isPublishing) {
      const timer = setTimeout(() => {
        // Create the logframe object
        const newLogframe: ProgramLogframe = {
          id: `log-${Date.now()}`,
          name: `${wizardState.projectInfo?.programId} Logframe ${wizardState.projectInfo?.year}`,
          programId: wizardState.projectInfo?.programId || '',
          year: wizardState.projectInfo?.year || new Date().getFullYear(),
          quarter: wizardState.projectInfo?.quarter,
          donor: wizardState.projectInfo?.donor || '',
          budget: wizardState.projectInfo?.budget || 0,
          budgetCurrency: 'USD',
          status: 'Published',
          createdBy: 'current-user@org.com',
          createdDate: new Date().toISOString().split('T')[0],
          publishedDate: new Date().toISOString().split('T')[0],
          outcomes: [
            {
              id: 'out-new-001',
              logframeId: `log-${Date.now()}`,
              code: 'OC-1',
              title: 'Improved access to education',
              description: 'Communities have improved access to quality education',
              sequence: 1,
              outputs: [
                {
                  id: 'opt-new-001',
                  outcomeId: 'out-new-001',
                  code: 'OP-1.1',
                  title: 'Infrastructure improved',
                  description: 'School infrastructure rehabilitated',
                  sequence: 1,
                  activities: [
                    {
                      id: 'act-new-001',
                      outputId: 'opt-new-001',
                      code: 'AC-1.1.1',
                      title: 'Assessment',
                      description: 'Conduct facility assessments',
                      responsible: 'Officer 1',
                      startDate: '2024-03-01',
                      endDate: '2024-04-30',
                      budget: 25000,
                      budgetCurrency: 'USD',
                      sequence: 1,
                    },
                  ],
                  progress: 0,
                },
              ],
              progress: 0,
            },
          ],
          overallProgress: 0,
        };

        onPublish(newLogframe);
        setPublishComplete(true);
        setIsPublishing(false);
      }, 2000);

      return () => clearTimeout(timer);
    }
  }, [isPublishing, wizardState, onPublish]);

  const handlePublish = () => {
    setIsPublishing(true);
  };

  return (
    <div className="space-y-6">
      {!publishComplete ? (
        <>
          <p className="text-sm text-muted-foreground">
            {isPublishing
              ? 'Publishing your logframe...'
              : 'Ready to publish? This will create the logframe and make it available to your team.'}
          </p>

          {isPublishing && (
            <GlassCard padding="lg" className="space-y-4">
              <motion.div
                className="flex justify-center"
                animate={{ rotate: 360 }}
                transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
              >
                <Clock className="h-8 w-8 text-blue-500" />
              </motion.div>
              <div className="space-y-2">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <div className="h-2 w-2 rounded-full bg-green-500" />
                    <span className="text-sm">Validating logframe structure</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="h-2 w-2 rounded-full bg-green-500" />
                    <span className="text-sm">Processing activities and outcomes</span>
                  </div>
                  <div className="flex items-center gap-2 opacity-50">
                    <div className="h-2 w-2 rounded-full bg-gray-500" />
                    <span className="text-sm">Publishing to system</span>
                  </div>
                </div>
              </div>
            </GlassCard>
          )}

          {!isPublishing && (
            <GlassCard padding="lg" className="space-y-4">
              <h3 className="font-semibold flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5 text-green-500" />
                Ready to Publish
              </h3>
              <div className="space-y-2 text-sm">
                <div className="flex gap-2">
                  <CheckCircle2 className="h-5 w-5 flex-shrink-0 text-green-500" />
                  <span>Logframe structure validated</span>
                </div>
                <div className="flex gap-2">
                  <CheckCircle2 className="h-5 w-5 flex-shrink-0 text-green-500" />
                  <span>All required fields mapped</span>
                </div>
                <div className="flex gap-2">
                  <CheckCircle2 className="h-5 w-5 flex-shrink-0 text-green-500" />
                  <span>Activities and outcomes extracted</span>
                </div>
              </div>
            </GlassCard>
          )}

          <div className="rounded-lg bg-blue-500/10 p-4 text-sm">
            <div className="flex gap-2">
              <AlertCircle className="h-5 w-5 flex-shrink-0 text-blue-600 dark:text-blue-400" />
              <div>
                <p className="font-medium text-blue-700 dark:text-blue-200">What happens next?</p>
                <ul className="mt-2 space-y-1 list-disc list-inside text-blue-600 dark:text-blue-300 text-sm">
                  <li>Logframe will be activated and visible to your team</li>
                  <li>Activities will be assigned to responsible officers</li>
                  <li>Progress tracking will begin immediately</li>
                  <li>You can edit activities anytime</li>
                </ul>
              </div>
            </div>
          </div>

          <Button
            onClick={handlePublish}
            disabled={isPublishing}
            className="w-full"
            size="lg"
          >
            {isPublishing ? 'Publishing...' : 'Publish Logframe'}
          </Button>
        </>
      ) : (
        <>
          <GlassCard padding="lg" className="space-y-4">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="flex justify-center"
            >
              <div className="rounded-full bg-green-500/20 p-4">
                <CheckCircle2 className="h-12 w-12 text-green-500" />
              </div>
            </motion.div>
            <div className="text-center space-y-2">
              <h3 className="text-xl font-semibold">Logframe Published Successfully!</h3>
              <p className="text-muted-foreground">
                Your logframe is now active and ready for activity tracking.
              </p>
            </div>
          </GlassCard>

          <GlassCard padding="md" className="space-y-2 text-sm">
            <p className="font-medium">Next Steps:</p>
            <ul className="space-y-1 list-disc list-inside">
              <li>Share logframe with your team</li>
              <li>Assign activities to responsible officers</li>
              <li>Begin tracking progress with evidence uploads</li>
              <li>Schedule team check-ins for updates</li>
            </ul>
          </GlassCard>

          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={onClose}
              className="flex-1"
            >
              Close
            </Button>
            <Button
              onClick={onClose}
              className="flex-1"
            >
              View Logframe
            </Button>
          </div>
        </>
      )}
    </div>
  );
}
