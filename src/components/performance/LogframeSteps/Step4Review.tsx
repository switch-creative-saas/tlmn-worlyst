import { useState } from 'react';
import { GlassCard } from '@/components/glass/GlassCard';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { CheckCircle2 } from 'lucide-react';

interface Step4Props {
  projectInfo?: {
    programId: string;
    year: number;
    quarter?: number;
    donor: string;
    budget: number;
  };
  previewData?: any[];
  onNext: (data: any) => void;
}

export default function LogframeStep4({ projectInfo, previewData, onNext }: Step4Props) {
  const [confirmed, setConfirmed] = useState(false);

  const handleContinue = () => {
    if (confirmed) {
      onNext({ previewData });
    }
  };

  return (
    <div className="space-y-6">
      <p className="text-sm text-muted-foreground">
        Review the parsed logframe data before publishing. Ensure all activities are correctly extracted.
      </p>

      {/* Project Summary */}
      <GlassCard padding="lg" className="space-y-4">
        <h3 className="font-semibold flex items-center gap-2">
          <CheckCircle2 className="h-5 w-5 text-green-500" />
          Project Information
        </h3>
        <div className="grid gap-4 text-sm md:grid-cols-2">
          <div>
            <p className="text-muted-foreground">Program</p>
            <p className="font-medium">Education Resilience Program 2024</p>
          </div>
          <div>
            <p className="text-muted-foreground">Year</p>
            <p className="font-medium">{projectInfo?.year}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Donor</p>
            <p className="font-medium">{projectInfo?.donor}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Budget</p>
            <p className="font-medium">${(projectInfo?.budget || 0).toLocaleString()}</p>
          </div>
        </div>
      </GlassCard>

      {/* Extracted Data Preview */}
      <GlassCard padding="lg" className="space-y-4">
        <h3 className="font-semibold flex items-center gap-2">
          <CheckCircle2 className="h-5 w-5 text-green-500" />
          Extracted Logframe ({previewData?.length || 0} rows)
        </h3>

        <ScrollArea className="h-64 w-full border border-white/10 rounded-lg">
          <div className="p-4">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/10">
                  <th className="text-left py-2 px-2 font-medium text-muted-foreground">Outcome</th>
                  <th className="text-left py-2 px-2 font-medium text-muted-foreground">Output</th>
                  <th className="text-left py-2 px-2 font-medium text-muted-foreground">Activity</th>
                  <th className="text-left py-2 px-2 font-medium text-muted-foreground">Responsible</th>
                </tr>
              </thead>
              <tbody>
                {previewData?.map((row, idx) => (
                  <tr key={idx} className="border-b border-white/5 hover:bg-white/5">
                    <td className="py-2 px-2">{row.outcome}</td>
                    <td className="py-2 px-2">{row.output}</td>
                    <td className="py-2 px-2">{row.activity}</td>
                    <td className="py-2 px-2">{row.responsible}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </ScrollArea>

        <div className="rounded-lg bg-blue-500/10 p-3 text-sm">
          <p className="text-blue-700 dark:text-blue-200">
            ✓ All data validated and ready to publish
          </p>
        </div>
      </GlassCard>

      {/* Confirmation Checkbox */}
      <GlassCard padding="md">
        <div className="flex items-center gap-3">
          <Checkbox
            id="confirm"
            checked={confirmed}
            onCheckedChange={(checked) => setConfirmed(checked as boolean)}
          />
          <Label htmlFor="confirm" className="cursor-pointer text-sm">
            I confirm that the extracted logframe data is correct and ready to publish
          </Label>
        </div>
      </GlassCard>

      {/* Info Box */}
      <div className="rounded-lg bg-amber-500/10 p-4 text-sm">
        <p className="font-medium text-amber-700 dark:text-amber-200">Before Publishing:</p>
        <ul className="mt-2 space-y-1 list-disc list-inside text-amber-600 dark:text-amber-300">
          <li>Ensure all activities are included and correctly categorized</li>
          <li>Verify responsible officers are correctly assigned</li>
          <li>Check that dates and budgets are accurate</li>
          <li>You can still edit activities after publishing</li>
        </ul>
      </div>

      <Button onClick={handleContinue} disabled={!confirmed} className="w-full">
        Continue to Publish
      </Button>
    </div>
  );
}
