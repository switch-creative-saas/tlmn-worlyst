import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { GlassCard } from '@/components/glass/GlassCard';

interface Step1Props {
  data?: {
    programId: string;
    year: number;
    quarter?: number;
    donor: string;
    budget: number;
  };
  onNext: (data: any) => void;
}

const DONORS = ['USAID', 'World Bank', 'DFID', 'EU', 'African Union', 'Other'];
const PROGRAMS = [
  { id: 'prog-001', name: 'Education Resilience Program' },
  { id: 'prog-002', name: 'Health System Strengthening' },
  { id: 'prog-003', name: 'Livelihoods Enhancement' },
  { id: 'prog-004', name: 'WASH Improvement' },
];
const QUARTERS = ['Q1', 'Q2', 'Q3', 'Q4'];
const YEARS = Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - i);

export default function LogframeStep1({ data, onNext }: Step1Props) {
  const [formData, setFormData] = useState({
    programId: data?.programId || '',
    year: data?.year || new Date().getFullYear(),
    quarter: data?.quarter || undefined,
    donor: data?.donor || '',
    budget: data?.budget || 0,
  });

  const isComplete = formData.programId && formData.year && formData.donor && formData.budget > 0;

  const handleSubmit = () => {
    if (isComplete) {
      onNext({ projectInfo: formData });
    }
  };

  return (
    <div className="space-y-6">
      <p className="text-sm text-muted-foreground">
        Provide basic information about the program logframe you&apos;re uploading.
      </p>

      <GlassCard padding="lg" className="space-y-4">
        {/* Program Selection */}
        <div className="space-y-2">
          <Label htmlFor="program">Select Program *</Label>
          <Select value={formData.programId} onValueChange={(value) => setFormData({ ...formData, programId: value })}>
            <SelectTrigger id="program">
              <SelectValue placeholder="Choose a program" />
            </SelectTrigger>
            <SelectContent>
              {PROGRAMS.map((prog) => (
                <SelectItem key={prog.id} value={prog.id}>
                  {prog.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Year and Quarter */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="year">Year *</Label>
            <Select value={formData.year.toString()} onValueChange={(value) => setFormData({ ...formData, year: parseInt(value) })}>
              <SelectTrigger id="year">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {YEARS.map((year) => (
                  <SelectItem key={year} value={year.toString()}>
                    {year}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="quarter">Quarter (Optional)</Label>
            <Select value={formData.quarter?.toString() || ''} onValueChange={(value) => setFormData({ ...formData, quarter: value ? parseInt(value) : undefined })}>
              <SelectTrigger id="quarter">
                <SelectValue placeholder="Select quarter" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">No specific quarter</SelectItem>
                {QUARTERS.map((q, idx) => (
                  <SelectItem key={q} value={(idx + 1).toString()}>
                    {q}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Donor */}
        <div className="space-y-2">
          <Label htmlFor="donor">Donor Organization *</Label>
          <Select value={formData.donor} onValueChange={(value) => setFormData({ ...formData, donor: value })}>
            <SelectTrigger id="donor">
              <SelectValue placeholder="Choose donor" />
            </SelectTrigger>
            <SelectContent>
              {DONORS.map((donor) => (
                <SelectItem key={donor} value={donor}>
                  {donor}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Budget */}
        <div className="space-y-2">
          <Label htmlFor="budget">Annual Budget (USD) *</Label>
          <Input
            id="budget"
            type="number"
            placeholder="Enter budget amount"
            value={formData.budget || ''}
            onChange={(e) => setFormData({ ...formData, budget: parseFloat(e.target.value) || 0 })}
            className="text-right"
          />
        </div>
      </GlassCard>

      <div className="rounded-lg bg-blue-500/10 p-4 text-sm">
        <p className="font-medium text-blue-700 dark:text-blue-200">Next Step:</p>
        <p className="mt-1 text-blue-600 dark:text-blue-300">
          Upload your logframe file in Excel (.xlsx), Word (.docx), or PDF format.
        </p>
      </div>

      <Button onClick={handleSubmit} disabled={!isComplete} className="w-full">
        Continue to File Upload
      </Button>
    </div>
  );
}
