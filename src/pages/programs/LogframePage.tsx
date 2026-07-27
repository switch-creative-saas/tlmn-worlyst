import { useState, useEffect, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogClose,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar } from '@/components/ui/avatar';
import {
  Upload,
  FileText,
  Download,
  ChevronRight,
  ChevronLeft,
  ChevronDown,
  Calendar,
  Users,
  Target,
  Activity,
  CheckCircle2,
  Clock,
  AlertCircle,
  Trash2,
  Plus,
  Edit3,
  Image as ImageIcon,
  File,
  MessageSquare,
  X,
} from 'lucide-react';
import { useBrandingStore } from '@/stores/useBrandingStore';
import { useAuthStore } from '@/stores/useAuthStore';
import { ModulePage } from '@/components/layout/ModulePage';
import { toast } from 'sonner';

// --- Types ---

interface LogframeEvidence {
  id: string;
  name: string;
  type: 'image' | 'document' | 'pdf' | 'other';
  url: string;
  uploadedAt: string;
  uploadedBy: string;
}

interface LogframeActivity {
  id: string;
  title: string;
  description: string;
  relatedOutputId: string;
  responsibleOfficer: string;
  timeline: { start: string; end: string };
  progress: number;
  status: 'Not Started' | 'In Progress' | 'Completed' | 'On Hold' | 'At Risk';
  evidence: LogframeEvidence[];
  notes: string[];
}

interface LogframeOutput {
  id: string;
  title: string;
  description: string;
  relatedOutcomeId: string;
  progress: number;
  status: 'Not Started' | 'In Progress' | 'Completed' | 'On Hold' | 'At Risk';
}

interface LogframeOutcome {
  id: string;
  title: string;
  description: string;
  progress: number;
  status: 'Not Started' | 'In Progress' | 'Completed' | 'On Hold' | 'At Risk';
}

interface LogframeTimelineEvent {
  id: string;
  type: 'logframe_uploaded' | 'activity_started' | 'progress_updated' | 'evidence_uploaded' | 'supervisor_reviewed' | 'logframe_approved';
  title: string;
  description: string;
  timestamp: string;
  user: string;
}

interface Logframe {
  id: string;
  year: number;
  projectName: string;
  thematicArea: string;
  donor: string;
  status: 'Draft' | 'Uploaded' | 'Validation' | 'Submitted' | 'Approved' | 'Published';
  createdAt: string;
  updatedAt: string;
  activities: LogframeActivity[];
  outputs: LogframeOutput[];
  outcomes: LogframeOutcome[];
  timeline: LogframeTimelineEvent[];
}

// --- Demo Data Generator ---

const generateDemoLogframe = (projectName: string, thematicArea: string, donor: string, year: number): Logframe => {
  const now = new Date();
  const demoOutcomes: LogframeOutcome[] = [
    { id: 'outcome-1', title: 'Increased access to leprosy treatment services', description: 'Improved availability and utilization of MDT services in target communities', progress: 65, status: 'In Progress' },
    { id: 'outcome-2', title: 'Reduced stigma and discrimination', description: 'Enhanced community awareness and acceptance of persons affected by leprosy', progress: 40, status: 'In Progress' }
  ];

  const demoOutputs: LogframeOutput[] = [
    { id: 'output-1', title: '500 new cases detected and enrolled', description: 'Active case finding campaigns conducted in 10 LGAs', relatedOutcomeId: 'outcome-1', progress: 72, status: 'In Progress' },
    { id: 'output-2', title: 'Community awareness materials distributed', description: 'IEC materials developed and disseminated', relatedOutcomeId: 'outcome-2', progress: 50, status: 'In Progress' },
    { id: 'output-3', title: 'Health workers trained', description: 'Refresher training for 50 health workers on leprosy diagnosis', relatedOutcomeId: 'outcome-1', progress: 100, status: 'Completed' }
  ];

  const demoActivities: LogframeActivity[] = [
    {
      id: 'activity-1', title: 'Conduct active case finding in Kano', description: 'Door-to-door surveys and skin camps in 5 selected wards', relatedOutputId: 'output-1',
      responsibleOfficer: 'Program Officer 1',
      timeline: { start: '2024-01-15', end: '2024-06-30' },
      progress: 75,
      status: 'In Progress',
      evidence: [
        { id: 'evi-1', name: 'Case Finding Report Q1.pdf', type: 'pdf', url: '#', uploadedAt: '2024-04-01', uploadedBy: 'User' },
        { id: 'evi-2', name: 'Skin Camp Photo.jpg', type: 'image', url: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=400&h=300&fit=crop', uploadedAt: '2024-03-15', uploadedBy: 'User' }
      ],
      notes: ['Good progress in the first quarter', 'Need to coordinate with LGA officials for Q2']
    },
    {
      id: 'activity-2', title: 'Develop IEC materials', description: 'Design and print posters, flyers, and radio jingles', relatedOutputId: 'output-2',
      responsibleOfficer: 'Communications Officer',
      timeline: { start: '2024-02-01', end: '2024-04-30' },
      progress: 100,
      status: 'Completed',
      evidence: [{ id: 'evi-3', name: 'Poster Draft v2.pdf', type: 'pdf', url: '#', uploadedAt: '2024-03-01', uploadedBy: 'User' }],
      notes: ['Finalized and sent to printer']
    },
    {
      id: 'activity-3', title: 'Training workshop for health workers', description: '3-day training on clinical diagnosis and MDT management', relatedOutputId: 'output-3',
      responsibleOfficer: 'M&E Officer',
      timeline: { start: '2024-01-10', end: '2024-01-12' },
      progress: 100,
      status: 'Completed',
      evidence: [
        { id: 'evi-4', name: 'Training Participants List.xlsx', type: 'document', url: '#', uploadedAt: '2024-01-15', uploadedBy: 'User' },
        { id: 'evi-5', name: 'Training Photo.jpg', type: 'image', url: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=400&h=300&fit=crop', uploadedAt: '2024-01-13', uploadedBy: 'User' }
      ],
      notes: ['All 50 participants attended', 'Feedback was very positive']
    },
    {
      id: 'activity-4', title: 'Follow-up visits to treatment centers', description: 'Monthly monitoring visits to ensure MDT stock and adherence', relatedOutputId: 'output-1',
      responsibleOfficer: 'Program Officer 1',
      timeline: { start: '2024-01-01', end: '2024-12-31' },
      progress: 30,
      status: 'At Risk',
      evidence: [],
      notes: ['Stock levels are low in some centers']
    }
  ];

  const timeline: LogframeTimelineEvent[] = [
    { id: 'tl-1', type: 'logframe_uploaded', title: 'Logframe Uploaded', description: 'Annual workplan and logframe submitted', timestamp: now.toISOString(), user: 'Current User' },
    { id: 'tl-2', type: 'activity_started', title: 'Training Started', description: 'Health worker training commenced', timestamp: new Date(now.getTime() - 86400000 * 10).toISOString(), user: 'M&E Officer' },
    { id: 'tl-3', type: 'evidence_uploaded', title: 'Report Attached', description: 'Q1 case finding report uploaded', timestamp: new Date(now.getTime() - 86400000 * 5).toISOString(), user: 'Current User' },
  ];

  return {
    id: `lf-${Date.now()}`,
    year,
    projectName,
    thematicArea,
    donor,
    status: 'Published',
    createdAt: now.toISOString(),
    updatedAt: now.toISOString(),
    activities: demoActivities,
    outputs: demoOutputs,
    outcomes: demoOutcomes,
    timeline
  };
};

// --- Helper: Load/Save State ---

const STORAGE_KEY = 'tlmn_logframe_demo';

const loadLogframeState = (): Logframe | null => {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) { /* ignore */ }
  return null;
};

const saveLogframeState = (logframe: Logframe) => {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(logframe));
};

// --- Components ---

const StatusBadge = ({ status }: { status: string }) => {
  const variants: Record<string, string> = {
    'Not Started': 'bg-gray-100 text-gray-700',
    'In Progress': 'bg-blue-100 text-blue-700',
    'Completed': 'bg-green-100 text-green-700',
    'At Risk': 'bg-red-100 text-red-700',
    'On Hold': 'bg-yellow-100 text-yellow-700',
    'Draft': 'bg-gray-100 text-gray-700',
    'Uploaded': 'bg-blue-100 text-blue-700',
    'Validation': 'bg-purple-100 text-purple-700',
    'Submitted': 'bg-yellow-100 text-yellow-700',
    'Approved': 'bg-green-100 text-green-700',
    'Published': 'bg-emerald-100 text-emerald-700',
  };
  return (
    <Badge className={variants[status] || 'bg-gray-100'}>
      {status}
    </Badge>
  );
};

export function LogframePage() {
  const appName = useBrandingStore((s) => s.config.branding.appName);
  const { user } = useAuthStore();
  const [logframe, setLogframe] = useState<Logframe | null>(loadLogframeState);
  const [isWizardOpen, setIsWizardOpen] = useState(false);
  const [wizardStep, setWizardStep] = useState(1);
  const [wizardData, setWizardData] = useState({
    projectName: '',
    year: new Date().getFullYear().toString(),
    donor: '',
    thematicArea: '',
    file: null as File | null,
  });

  // Calculate aggregate stats for dashboard
  const stats = useMemo(() => {
    if (!logframe) return null;
    const totalActivities = logframe.activities.length;
    const completedActivities = logframe.activities.filter(a => a.status === 'Completed').length;
    const totalOutputs = logframe.outputs.length;
    const totalOutcomes = logframe.outcomes.length;
    const overallProgress = Math.round(
      logframe.activities.reduce((sum, a) => sum + a.progress, 0) / totalActivities
    ) || 0;
    const upcomingDeadlines = logframe.activities.filter(a => 
      new Date(a.timeline.end) > new Date() && new Date(a.timeline.end) < new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
    ).length;

    return {
      totalActivities,
      completedActivities,
      totalOutputs,
      totalOutcomes,
      overallProgress,
      upcomingDeadlines
    };
  }, [logframe]);

  // --- Upload Wizard Handlers ---

  const handleNextStep = () => {
    if (wizardStep === 1) {
      if (!wizardData.projectName || !wizardData.thematicArea) {
        toast.error('Please fill in all required fields');
        return;
      }
    }
    setWizardStep(prev => Math.min(prev + 1, 5));
  };

  const handlePrevStep = () => setWizardStep(prev => Math.max(prev - 1, 1));

  const handlePublishLogframe = () => {
    const newLf = generateDemoLogframe(
      wizardData.projectName,
      wizardData.thematicArea,
      wizardData.donor,
      parseInt(wizardData.year)
    );
    setLogframe(newLf);
    saveLogframeState(newLf);
    setIsWizardOpen(false);
    setWizardStep(1);
    toast.success('Logframe published successfully!');
  };

  // --- Dashboard Actions ---

  const updateActivityProgress = (activityId: string, newProgress: number) => {
    if (!logframe) return;
    const updatedActivities = logframe.activities.map(a => 
      a.id === activityId ? { ...a, progress: Math.min(100, Math.max(0, newProgress)) } : a
    );
    const newLf = { ...logframe, activities: updatedActivities, updatedAt: new Date().toISOString() };
    setLogframe(newLf);
    saveLogframeState(newLf);
    toast.success('Progress updated');
  };

  const addActivityNote = (activityId: string, note: string) => {
    if (!logframe) return;
    const updatedActivities = logframe.activities.map(a =>
      a.id === activityId ? { ...a, notes: [...a.notes, note] } : a
    );
    const newLf = { ...logframe, activities: updatedActivities };
    setLogframe(newLf);
    saveLogframeState(newLf);
  };

  const uploadEvidenceToActivity = (activityId: string, fileName: string) => {
    if (!logframe) return;
    const newEvidence: LogframeEvidence = {
      id: `evi-${Date.now()}`,
      name: fileName,
      type: fileName.endsWith('.pdf') ? 'pdf' : fileName.match(/\.(jpg|jpeg|png)$/) ? 'image' : 'document',
      url: '#',
      uploadedAt: new Date().toISOString(),
      uploadedBy: user?.employeeName || 'User',
    };
    const updatedActivities = logframe.activities.map(a =>
      a.id === activityId ? { ...a, evidence: [...a.evidence, newEvidence] } : a
    );
    const newLf = { ...logframe, activities: updatedActivities };
    setLogframe(newLf);
    saveLogframeState(newLf);
    toast.success('Evidence uploaded');
  };

  const downloadTemplate = () => {
    toast.success('Downloading Excel template...');
  };

  // --- Render Empty State ---
  if (!logframe) {
    return (
      <ModulePage
        title="My Logframe"
        breadcrumbs={[
          { label: 'Programs', href: '#' },
          { label: 'My Logframe' }
        ]}
        actions={
          <div className="flex gap-2">
            <Button variant="outline" onClick={downloadTemplate}>
              <Download className="h-4 w-4 mr-2" />
              Download Template
            </Button>
            <Button onClick={() => setIsWizardOpen(true)}>
              <Upload className="h-4 w-4 mr-2" />
              Upload Logframe
            </Button>
          </div>
        }
      >
        <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
          <div className="mb-6 rounded-full bg-brand-primary/10 p-6">
            <Target className="h-12 w-12 text-brand-primary" />
          </div>
          <h2 className="mb-2 text-2xl font-bold text-gray-900">Set up your annual logframe</h2>
          <p className="mb-8 max-w-md text-gray-500">
            Upload your annual workplan logframe to track activities, outputs, outcomes, and performance.
            Once published, this will become your operational plan for the year.
          </p>

          <div className="grid w-full max-w-4xl gap-4 md:grid-cols-3">
            <Card className="text-left">
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base">1. Upload Data</CardTitle>
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-gray-100 text-xs font-medium">1</span>
                </div>
              </CardHeader>
              <CardContent className="text-sm text-gray-500">
                Import your logframe from Excel, Word, or PDF.
              </CardContent>
            </Card>
            <Card className="text-left">
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base">2. Review Mapping</CardTitle>
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-gray-100 text-xs font-medium">2</span>
                </div>
              </CardHeader>
              <CardContent className="text-sm text-gray-500">
                Verify the structure of your outcomes, outputs, and activities.
              </CardContent>
            </Card>
            <Card className="text-left">
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base">3. Publish</CardTitle>
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-gray-100 text-xs font-medium">3</span>
                </div>
              </CardHeader>
              <CardContent className="text-sm text-gray-500">
                Submit for approval and start tracking progress.
              </CardContent>
            </Card>
          </div>

          <div className="mt-8">
            <Button size="lg" onClick={() => setIsWizardOpen(true)}>
              <Upload className="h-4 w-4 mr-2" />
              Get Started
            </Button>
          </div>
        </div>

        {/* Upload Wizard Dialog */}
        <Dialog open={isWizardOpen} onOpenChange={setIsWizardOpen}>
          <DialogContent className="sm:max-w-2xl">
            <DialogHeader>
              <DialogTitle>Upload Logframe</DialogTitle>
              <DialogDescription>
                Step {wizardStep} of 5. Follow the steps to publish your annual plan.
              </DialogDescription>
            </DialogHeader>

            <div className="mt-2 flex gap-1">
              {[1, 2, 3, 4, 5].map(step => (
                <div key={step} className="h-1 flex-1 rounded-full bg-gray-200">
                  <div
                    className="h-full rounded-full bg-brand-primary transition-all"
                    style={{ width: wizardStep >= step ? '100%' : '0%' }}
                  />
                </div>
              ))}
            </div>

            <div className="py-6">
              {/* Step 1: Project Details */}
              {wizardStep === 1 && (
                <div className="grid gap-4">
                  <div className="grid gap-2">
                    <Label>Project Name <span className="text-red-500">*</span></Label>
                    <Input
                      placeholder="e.g., Leprosy Elimination Program 2024"
                      value={wizardData.projectName}
                      onChange={e => setWizardData({ ...wizardData, projectName: e.target.value })}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="grid gap-2">
                      <Label>Reporting Year <span className="text-red-500">*</span></Label>
                      <Select
                        value={wizardData.year}
                        onValueChange={val => setWizardData({ ...wizardData, year: val })}
                      >
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                          {[2023, 2024, 2025, 2026].map(y => (
                            <SelectItem key={y} value={String(y)}>{y}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="grid gap-2">
                      <Label>Donor</Label>
                      <Input
                        placeholder="e.g., WHO, DFID"
                        value={wizardData.donor}
                        onChange={e => setWizardData({ ...wizardData, donor: e.target.value })}
                      />
                    </div>
                  </div>
                  <div className="grid gap-2">
                    <Label>Thematic Area <span className="text-red-500">*</span></Label>
                    <Select
                      value={wizardData.thematicArea}
                      onValueChange={val => setWizardData({ ...wizardData, thematicArea: val })}
                    >
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Leprosy">Leprosy</SelectItem>
                        <SelectItem value="NTDs">NTDs (Neglected Tropical Diseases)</SelectItem>
                        <SelectItem value="Disabilities">Disabilities</SelectItem>
                        <SelectItem value="Mental Health">Mental Health</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              )}

              {/* Step 2: File Upload */}
              {wizardStep === 2 && (
                <div className="grid gap-4">
                  <div
                    className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 p-8 cursor-pointer hover:border-brand-primary hover:bg-brand-primary/5 transition-colors"
                    onClick={() => document.getElementById('file-upload')?.click()}
                  >
                    <input
                      id="file-upload"
                      type="file"
                      accept=".xlsx,.xls,.docx,.pdf"
                      className="hidden"
                      onChange={(e) => {
                        if (e.target.files && e.target.files[0]) {
                          setWizardData({ ...wizardData, file: e.target.files[0] });
                        }
                      }}
                    />
                    {wizardData.file ? (
                      <div className="flex items-center gap-3">
                        <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-white shadow-sm">
                          <FileText className="h-6 w-6 text-brand-primary" />
                        </div>
                        <div className="text-left">
                          <p className="font-medium">{wizardData.file.name}</p>
                          <p className="text-xs text-gray-500">{(wizardData.file.size / 1024).toFixed(1)} KB</p>
                        </div>
                      </div>
                    ) : (
                      <>
                        <Upload className="mb-3 h-10 w-10 text-gray-400" />
                        <p className="font-medium">Drag and drop your file here, or click to browse</p>
                        <p className="text-sm text-gray-500">Supports Excel (.xlsx), Word (.docx), and PDF</p>
                      </>
                    )}
                  </div>
                  {!wizardData.file && (
                    <div className="flex justify-center">
                      <Button variant="link" onClick={downloadTemplate}>
                        <Download className="h-4 w-4 mr-1" />
                        Download Excel Template
                      </Button>
                    </div>
                  )}
                </div>
              )}

              {/* Step 3: Mapping Preview (Simulated) */}
              {wizardStep === 3 && (
                <div className="space-y-4">
                  <p className="text-sm text-gray-600">We have detected the following sections in your document:</p>
                  <div className="grid gap-2">
                    {['Outcomes', 'Outputs', 'Activities', 'Indicators', 'Targets', 'Timelines', 'Responsible Officer', 'Budget'].map((item, i) => (
                      <div key={i} className="flex items-center justify-between rounded-lg border p-3">
                        <span>{item}</span>
                        <Badge className="bg-green-100 text-green-700">Matched</Badge>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Step 4: Data Preview */}
              {wizardStep === 4 && (
                <div className="space-y-4">
                  <p className="text-sm text-gray-600">Review the imported data before publishing:</p>
                  <div className="rounded-lg border bg-gray-50 p-4">
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div><span className="text-gray-500">Project:</span> <span className="font-medium">{wizardData.projectName}</span></div>
                      <div><span className="text-gray-500">Year:</span> <span className="font-medium">{wizardData.year}</span></div>
                      <div><span className="text-gray-500">Outcomes:</span> <span className="font-medium">2</span></div>
                      <div><span className="text-gray-500">Outputs:</span> <span className="font-medium">3</span></div>
                      <div><span className="text-gray-500">Activities:</span> <span className="font-medium">4</span></div>
                      <div><span className="text-gray-500">Donor:</span> <span className="font-medium">{wizardData.donor || '-'}</span></div>
                    </div>
                  </div>
                </div>
              )}

              {/* Step 5: Review & Approval Stage */}
              {wizardStep === 5 && (
                <div className="space-y-6">
                  <div className="rounded-xl border border-gray-200 bg-blue-50 p-4">
                    <h4 className="font-medium text-blue-900 mb-2">Approval Workflow</h4>
                    <div className="flex items-center gap-2 text-sm text-blue-800">
                      <div className="flex flex-col items-center">
                        <div className="h-8 w-8 rounded-full bg-blue-200 flex items-center justify-center">
                          <FileText className="h-4 w-4" />
                        </div>
                        <span className="mt-1 text-xs">Draft</span>
                      </div>
                      <ChevronRight className="h-4 w-4" />
                      <div className="flex flex-col items-center">
                        <div className="h-8 w-8 rounded-full bg-blue-200 flex items-center justify-center">
                          <Upload className="h-4 w-4" />
                        </div>
                        <span className="mt-1 text-xs">Uploaded</span>
                      </div>
                      <ChevronRight className="h-4 w-4" />
                      <div className="flex flex-col items-center">
                        <div className="h-8 w-8 rounded-full bg-blue-200 flex items-center justify-center">
                          <CheckCircle2 className="h-4 w-4" />
                        </div>
                        <span className="mt-1 text-xs">Validation</span>
                      </div>
                      <ChevronRight className="h-4 w-4" />
                      <div className="flex flex-col items-center">
                        <div className="h-8 w-8 rounded-full bg-gray-200 flex items-center justify-center">
                          <Users className="h-4 w-4" />
                        </div>
                        <span className="mt-1 text-xs text-gray-500">Program Lead</span>
                      </div>
                      <ChevronRight className="h-4 w-4 text-gray-300" />
                      <div className="flex flex-col items-center">
                        <div className="h-8 w-8 rounded-full bg-gray-200 flex items-center justify-center">
                          <CheckCircle2 className="h-4 w-4 text-gray-400" />
                        </div>
                        <span className="mt-1 text-xs text-gray-500">Published</span>
                      </div>
                    </div>
                  </div>
                  <p className="text-sm text-gray-600">
                    By clicking "Publish Demo", we will bypass approvals for now and activate the logframe immediately with demo data.
                  </p>
                </div>
              )}
            </div>

            <DialogFooter className="flex justify-between">
              {wizardStep > 1 ? (
                <Button variant="outline" onClick={handlePrevStep}>
                  <ChevronLeft className="h-4 w-4 mr-2" />
                  Back
                </Button>
              ) : <div />}
              {wizardStep < 5 ? (
                <Button onClick={handleNextStep}>
                  Next
                  <ChevronRight className="h-4 w-4 ml-2" />
                </Button>
              ) : (
                <Button onClick={handlePublishLogframe}>
                  Publish Demo
                </Button>
              )}
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </ModulePage>
    );
  }

  // --- Render Dashboard ---
  return (
    <ModulePage
      title="My Logframe"
      breadcrumbs={[
        { label: 'Programs', href: '#' },
        { label: 'My Logframe' }
      ]}
      actions={
        <div className="flex items-center gap-2">
          <Select defaultValue={String(logframe.year)}>
            <SelectTrigger className="w-[120px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {[2023, 2024, 2025, 2026].map(y => (
                <SelectItem key={y} value={String(y)}>{y}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <StatusBadge status={logframe.status} />
          <Button variant="outline" onClick={downloadTemplate}>
            <Download className="h-4 w-4 mr-2" />
            Export Progress
          </Button>
        </div>
      }
    >
      <div className="space-y-6">
        {/* Project Header */}
        <Card>
          <CardHeader className="flex flex-row items-start justify-between pb-2">
            <div>
              <CardTitle className="text-xl">{logframe.projectName}</CardTitle>
              <p className="text-sm text-gray-500 mt-1">
                Thematic Area: {logframe.thematicArea} • Donor: {logframe.donor || 'Not specified'} • Last updated: {new Date(logframe.updatedAt).toLocaleDateString()}
              </p>
            </div>
          </CardHeader>
        </Card>

        {/* Stats Overview */}
        <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-6">
          <Card>
            <CardContent className="p-4">
              <p className="text-xs text-gray-500 mb-1">Activities</p>
              <p className="text-2xl font-bold">{stats?.totalActivities}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <p className="text-xs text-gray-500 mb-1">Outputs</p>
              <p className="text-2xl font-bold">{stats?.totalOutputs}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <p className="text-xs text-gray-500 mb-1">Outcomes</p>
              <p className="text-2xl font-bold">{stats?.totalOutcomes}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <p className="text-xs text-gray-500 mb-1">Overall Progress</p>
              <div className="flex items-end gap-2">
                <p className="text-2xl font-bold">{stats?.overallProgress}%</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <p className="text-xs text-gray-500 mb-1">Completed</p>
              <p className="text-2xl font-bold text-green-600">{stats?.completedActivities}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <p className="text-xs text-gray-500 mb-1">Upcoming Deadlines</p>
              <p className="text-2xl font-bold text-amber-600">{stats?.upcomingDeadlines}</p>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="activities" className="w-full">
          <TabsList className="mb-4">
            <TabsTrigger value="activities">Activities</TabsTrigger>
            <TabsTrigger value="outputs">Outputs</TabsTrigger>
            <TabsTrigger value="outcomes">Outcomes</TabsTrigger>
            <TabsTrigger value="timeline">Timeline</TabsTrigger>
          </TabsList>

          {/* Activities Tab */}
          <TabsContent value="activities">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Activities List</CardTitle>
                  <Button variant="outline" size="sm"><Plus className="h-4 w-4 mr-2" /> Add Activity</Button>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <div className="border-t">
                  {logframe.activities.map(activity => {
                    const output = logframe.outputs.find(o => o.id === activity.relatedOutputId);
                    return (
                      <Collapsible key={activity.id} className="border-b">
                        <CollapsibleTrigger className="flex w-full items-center justify-between p-4 text-left hover:bg-gray-50 transition-colors">
                          <div className="flex items-center gap-4">
                            <div className="text-gray-400"><ChevronDown className="h-4 w-4" /></div>
                            <div>
                              <p className="font-medium">{activity.title}</p>
                              <div className="flex items-center gap-2 text-sm text-gray-500 mt-1">
                                <span>Output: {output?.title}</span>
                                <span>•</span>
                                <span>Due: {new Date(activity.timeline.end).toLocaleDateString()}</span>
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-4">
                            <div className="w-32 text-right">
                              <Progress value={activity.progress} className="h-2" />
                              <span className="text-xs text-gray-500">{activity.progress}%</span>
                            </div>
                            <StatusBadge status={activity.status} />
                          </div>
                        </CollapsibleTrigger>
                        <CollapsibleContent className="bg-gray-50 p-4 pt-0 border-t">
                          <div className="grid gap-6 md:grid-cols-2 mt-4">
                            {/* Details */}
                            <div className="space-y-4">
                              <div>
                                <h4 className="text-sm font-medium mb-2">Description</h4>
                                <p className="text-sm text-gray-600">{activity.description}</p>
                              </div>
                              <div>
                                <h4 className="text-sm font-medium mb-2">Update Progress</h4>
                                <div className="flex items-center gap-2">
                                  <Input
                                    type="number"
                                    value={activity.progress}
                                    min={0}
                                    max={100}
                                    onChange={(e) => updateActivityProgress(activity.id, parseInt(e.target.value) || 0)}
                                    className="w-20"
                                  />
                                  <span className="text-sm">%</span>
                                </div>
                              </div>
                              <div>
                                <h4 className="text-sm font-medium mb-2">Evidence ({activity.evidence.length})</h4>
                                <div className="flex flex-wrap gap-2">
                                  {activity.evidence.map(evi => (
                                    <div key={evi.id} className="flex items-center gap-2 rounded-lg border bg-white px-3 py-2 text-sm">
                                      {evi.type === 'image' ? <ImageIcon className="h-4 w-4 text-purple-500" /> : <File className="h-4 w-4 text-blue-500" />}
                                      <span className="truncate max-w-[150px]">{evi.name}</span>
                                    </div>
                                  ))}
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => uploadEvidenceToActivity(activity.id, `Evidence_${Date.now()}.pdf`)}
                                  >
                                    <Upload className="h-4 w-4 mr-1" /> Upload
                                  </Button>
                                </div>
                              </div>
                            </div>

                            {/* Notes */}
                            <div className="space-y-4">
                              <div className="flex items-center justify-between">
                                <h4 className="text-sm font-medium">Notes</h4>
                              </div>
                              <div className="space-y-2 max-h-48 overflow-y-auto pr-2">
                                {activity.notes.map((note, i) => (
                                  <div key={i} className="rounded-lg bg-white border p-3 text-sm">
                                    {note}
                                  </div>
                                ))}
                              </div>
                              <div className="flex gap-2">
                                <Input
                                  placeholder="Add a note..."
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter' && e.currentTarget.value) {
                                      addActivityNote(activity.id, e.currentTarget.value);
                                      e.currentTarget.value = '';
                                    }
                                  }}
                                />
                              </div>
                            </div>
                          </div>
                        </CollapsibleContent>
                      </Collapsible>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Outputs Tab */}
          <TabsContent value="outputs">
            <div className="grid gap-4 md:grid-cols-2">
              {logframe.outputs.map(output => {
                const relatedActivities = logframe.activities.filter(a => a.relatedOutputId === output.id);
                const avgProgress = Math.round(
                  relatedActivities.reduce((s, a) => s + a.progress, 0) / (relatedActivities.length || 1)
                );
                return (
                  <Card key={output.id}>
                    <CardHeader>
                      <div className="flex justify-between items-start">
                        <div>
                          <StatusBadge status={output.status} />
                          <CardTitle className="text-lg mt-2">{output.title}</CardTitle>
                        </div>
                      </div>
                      <p className="text-sm text-gray-500 mt-1">{output.description}</p>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div>
                        <div className="flex justify-between text-sm mb-1">
                          <span>Progress</span>
                          <span className="font-medium">{avgProgress}%</span>
                        </div>
                        <Progress value={avgProgress} />
                      </div>
                      <Separator />
                      <div>
                        <h4 className="text-sm font-medium mb-2">Linked Activities ({relatedActivities.length})</h4>
                        <div className="space-y-2">
                          {relatedActivities.map(a => (
                            <div key={a.id} className="flex items-center justify-between text-sm">
                              <span>{a.title}</span>
                              <span className="text-gray-500">{a.progress}%</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </TabsContent>

          {/* Outcomes Tab */}
          <TabsContent value="outcomes">
            <div className="grid gap-4">
              {logframe.outcomes.map(outcome => {
                const relatedOutputs = logframe.outputs.filter(o => o.relatedOutcomeId === outcome.id);
                const relatedActivities = logframe.activities.filter(a => relatedOutputs.some(o => o.id === a.relatedOutputId));
                const avgProgress = Math.round(
                  relatedActivities.reduce((s, a) => s + a.progress, 0) / (relatedActivities.length || 1)
                );
                return (
                  <Card key={outcome.id} className="overflow-hidden">
                    <div className="flex">
                      <div className="w-1 bg-brand-primary" />
                      <CardHeader className="flex-1">
                        <div className="flex justify-between items-start">
                          <div>
                            <StatusBadge status={outcome.status} />
                            <CardTitle className="text-lg mt-2">{outcome.title}</CardTitle>
                          </div>
                          <div className="text-right">
                            <p className="text-3xl font-bold text-brand-primary">{avgProgress}%</p>
                            <p className="text-xs text-gray-500">Progress</p>
                          </div>
                        </div>
                        <p className="text-sm text-gray-500 mt-2">{outcome.description}</p>
                      </CardHeader>
                    </div>
                    <CardContent>
                      <Progress value={avgProgress} className="mb-4" />
                      <h4 className="text-sm font-medium mb-2">Contributing Outputs</h4>
                      <div className="grid gap-2 md:grid-cols-2">
                        {relatedOutputs.map(output => (
                          <div key={output.id} className="flex items-center justify-between rounded-lg border p-3">
                            <span className="text-sm font-medium">{output.title}</span>
                            <Badge variant="secondary">{output.progress}%</Badge>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </TabsContent>

          {/* Timeline Tab */}
          <TabsContent value="timeline">
            <Card>
              <CardHeader>
                <CardTitle>Activity Timeline</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  {logframe.timeline.map((event, idx) => (
                    <div key={event.id} className="relative pl-8">
                      {idx !== logframe.timeline.length - 1 && (
                        <div className="absolute left-3 top-6 w-0.5 h-full bg-gray-200" />
                      )}
                      <div className="absolute left-0 top-1 h-6 w-6 rounded-full bg-white border-2 border-brand-primary flex items-center justify-center">
                        {event.type === 'logframe_uploaded' && <Upload className="h-3 w-3 text-brand-primary" />}
                        {event.type === 'progress_updated' && <Activity className="h-3 w-3 text-brand-primary" />}
                        {event.type === 'evidence_uploaded' && <FileText className="h-3 w-3 text-brand-primary" />}
                        {event.type === 'supervisor_reviewed' && <Users className="h-3 w-3 text-brand-primary" />}
                      </div>
                      <div>
                        <p className="font-medium">{event.title}</p>
                        <p className="text-sm text-gray-600">{event.description}</p>
                        <p className="text-xs text-gray-400 mt-1">
                          {new Date(event.timestamp).toLocaleString()} • {event.user}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </ModulePage>
  );
}
