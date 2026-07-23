import { useRef, useState } from 'react';
import { Upload, FileType, AlertCircle } from 'lucide-react';
import { GlassCard } from '@/components/glass/GlassCard';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';

interface Step2Props {
  data?: {
    fileName: string;
    fileType: 'xlsx' | 'docx' | 'pdf';
    rawData: unknown[];
  };
  onNext: (data: any) => void;
}

export default function LogframeStep2({ data, onNext }: Step2Props) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);

  const ALLOWED_TYPES = {
    xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    pdf: 'application/pdf',
  };

  const getFileType = (file: File): 'xlsx' | 'docx' | 'pdf' | null => {
    const mimeType = file.type;
    if (mimeType === ALLOWED_TYPES.xlsx) return 'xlsx';
    if (mimeType === ALLOWED_TYPES.docx) return 'docx';
    if (mimeType === ALLOWED_TYPES.pdf) return 'pdf';
    return null;
  };

  const handleFileSelect = (file: File) => {
    setError(null);

    // Validate file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      setError('File size must be less than 10MB');
      return;
    }

    const fileType = getFileType(file);
    if (!fileType) {
      setError('Only Excel (.xlsx), Word (.docx), and PDF files are supported');
      return;
    }

    setSelectedFile(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const file = e.dataTransfer.files[0];
    if (file) handleFileSelect(file);
  };

  const handleContinue = () => {
    if (!selectedFile) return;

    const fileType = getFileType(selectedFile);
    if (!fileType) return;

    // In a real app, parse the file here
    // For now, create mock data
    const mockData = [
      { outcome: 'Improved access to education', output: 'Infrastructure improved', activity: 'Assessment', responsible: 'Officer 1', startDate: '2024-03-01', endDate: '2024-04-30', budget: '25000' },
      { outcome: 'Improved access to education', output: 'Infrastructure improved', activity: 'Rehabilitation', responsible: 'Officer 2', startDate: '2024-05-01', endDate: '2024-08-31', budget: '150000' },
    ];

    onNext({
      fileData: {
        fileName: selectedFile.name,
        fileType,
        rawData: mockData,
      },
    });
  };

  return (
    <div className="space-y-6">
      <p className="text-sm text-muted-foreground">
        Upload your logframe document. The file will be parsed and columns will be mapped in the next step.
      </p>

      {/* File Upload Area */}
      <GlassCard
        padding="lg"
        className="cursor-pointer border-2 border-dashed border-white/20 text-center transition-colors hover:border-white/40"
        onClick={() => fileInputRef.current?.click()}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
      >
        <div className="space-y-4">
          <div className="flex justify-center">
            <div className="rounded-full bg-white/10 p-4">
              <Upload className="h-6 w-6" />
            </div>
          </div>
          <div>
            <p className="font-medium">Drag and drop your file here</p>
            <p className="text-sm text-muted-foreground">or click to browse</p>
          </div>
          <p className="text-xs text-muted-foreground">
            Supported: Excel (.xlsx), Word (.docx), PDF • Max 10MB
          </p>
        </div>
        <input
          ref={fileInputRef}
          type="file"
          className="hidden"
          accept=".xlsx,.docx,.pdf"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) handleFileSelect(file);
          }}
        />
      </GlassCard>

      {/* Selected File */}
      {selectedFile && (
        <GlassCard padding="md" className="space-y-3">
          <div className="flex items-center gap-3">
            <FileType className="h-5 w-5 text-blue-500" />
            <div className="flex-1">
              <p className="font-medium">{selectedFile.name}</p>
              <p className="text-sm text-muted-foreground">
                {(selectedFile.size / 1024).toFixed(1)} KB
              </p>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setSelectedFile(null);
                if (fileInputRef.current) fileInputRef.current.value = '';
              }}
            >
              Remove
            </Button>
          </div>
        </GlassCard>
      )}

      {/* Error Message */}
      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* Info Box */}
      <div className="rounded-lg bg-amber-500/10 p-4 text-sm">
        <p className="font-medium text-amber-700 dark:text-amber-200">File Format Tips:</p>
        <ul className="mt-2 space-y-1 list-disc list-inside text-amber-600 dark:text-amber-300">
          <li>Use Excel for complex logframes with multiple sheets</li>
          <li>Include column headers: Outcome, Output, Activity, Responsible Officer, Start Date, End Date, Budget</li>
          <li>One row per activity in the hierarchy</li>
        </ul>
      </div>

      <Button onClick={handleContinue} disabled={!selectedFile} className="w-full">
        Continue to Column Mapping
      </Button>
    </div>
  );
}
