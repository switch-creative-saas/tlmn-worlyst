import { useState, useMemo } from 'react';
import { GlassCard } from '@/components/glass/GlassCard';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { CheckCircle2, AlertCircle } from 'lucide-react';

interface Step3Props {
  fileData?: {
    fileName: string;
    fileType: 'xlsx' | 'docx' | 'pdf';
    rawData: unknown[];
  };
  data?: Record<string, string>;
  onNext: (data: any) => void;
}

const LOGFRAME_FIELDS = [
  'outcome',
  'output',
  'activity',
  'responsible',
  'startDate',
  'endDate',
  'budget',
  'indicator',
];

const SAMPLE_COLUMNS = [
  'Outcome',
  'Output',
  'Activity',
  'Responsible Officer',
  'Start Date',
  'End Date',
  'Budget',
  'Indicator',
  'Notes',
];

export default function LogframeStep3({ fileData, data, onNext }: Step3Props) {
  const [columnMapping, setColumnMapping] = useState<Record<string, string>>(
    data || {
      outcome: 'Outcome',
      output: 'Output',
      activity: 'Activity',
      responsible: 'Responsible Officer',
      startDate: 'Start Date',
      endDate: 'End Date',
      budget: 'Budget',
    }
  );

  const requiredFieldsMapped = useMemo(
    () => LOGFRAME_FIELDS.slice(0, 7).every((field) => columnMapping[field]),
    [columnMapping]
  );

  const handleMappingChange = (field: string, column: string) => {
    setColumnMapping((prev) => ({
      ...prev,
      [field]: column,
    }));
  };

  const handleContinue = () => {
    if (requiredFieldsMapped) {
      // In a real app, process the file with the mapping
      const previewData = [
        {
          outcome: 'Improved access to education',
          output: 'Infrastructure improved',
          activity: 'Assessment',
          responsible: 'Officer 1',
          startDate: '2024-03-01',
          endDate: '2024-04-30',
          budget: '25000',
          indicator: 'Number of schools assessed',
        },
        {
          outcome: 'Improved access to education',
          output: 'Infrastructure improved',
          activity: 'Rehabilitation',
          responsible: 'Officer 2',
          startDate: '2024-05-01',
          endDate: '2024-08-31',
          budget: '150000',
          indicator: 'Number of schools rehabilitated',
        },
      ];

      onNext({ columnMapping, previewData });
    }
  };

  return (
    <div className="space-y-6">
      <p className="text-sm text-muted-foreground">
        Map the columns from your file to the logframe fields. Identified columns are pre-filled.
      </p>

      {/* Preview of detected columns */}
      <GlassCard padding="md" className="space-y-2">
        <p className="text-sm font-medium">Sample columns detected from file:</p>
        <div className="flex flex-wrap gap-2">
          {SAMPLE_COLUMNS.map((col) => (
            <span key={col} className="rounded-full bg-white/10 px-3 py-1 text-xs">
              {col}
            </span>
          ))}
        </div>
      </GlassCard>

      {/* Column Mapping */}
      <div className="space-y-4">
        <p className="font-medium text-sm">Map Required Fields *</p>

        {LOGFRAME_FIELDS.map((field) => (
          <GlassCard key={field} padding="md" className="space-y-2">
            <Label htmlFor={field} className="flex items-center gap-2">
              <span className="capitalize">{field === 'startDate' ? 'Start Date' : field === 'endDate' ? 'End Date' : field}</span>
              {columnMapping[field] && <CheckCircle2 className="h-4 w-4 text-green-500" />}
            </Label>
            <Select value={columnMapping[field] || ''} onValueChange={(value) => handleMappingChange(field, value)}>
              <SelectTrigger id={field}>
                <SelectValue placeholder={`Select column for ${field}`} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">None</SelectItem>
                {SAMPLE_COLUMNS.map((col) => (
                  <SelectItem key={col} value={col}>
                    {col}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {field === 'startDate' || field === 'endDate' ? (
              <p className="text-xs text-muted-foreground">Format: YYYY-MM-DD</p>
            ) : field === 'budget' ? (
              <p className="text-xs text-muted-foreground">Numeric values in USD</p>
            ) : null}
          </GlassCard>
        ))}
      </div>

      {/* Status */}
      <div className={`rounded-lg p-4 ${requiredFieldsMapped ? 'bg-green-500/10' : 'bg-yellow-500/10'}`}>
        <div className="flex gap-2">
          {requiredFieldsMapped ? (
            <CheckCircle2 className="h-5 w-5 flex-shrink-0 text-green-600 dark:text-green-400" />
          ) : (
            <AlertCircle className="h-5 w-5 flex-shrink-0 text-yellow-600 dark:text-yellow-400" />
          )}
          <div>
            <p className={`font-medium ${requiredFieldsMapped ? 'text-green-700 dark:text-green-200' : 'text-yellow-700 dark:text-yellow-200'}`}>
              {requiredFieldsMapped ? 'All required fields mapped' : 'Map all required fields to continue'}
            </p>
            {!requiredFieldsMapped && (
              <p className="mt-1 text-sm text-yellow-600 dark:text-yellow-300">
                Fields marked with * are required
              </p>
            )}
          </div>
        </div>
      </div>

      <Button onClick={handleContinue} disabled={!requiredFieldsMapped} className="w-full">
        Continue to Review
      </Button>
    </div>
  );
}
