import { useState } from 'react';
import type { FullCandidate, CandidateStage } from '@/types/recruitment';
import { useRecruitmentTheme } from '@/hooks/useRecruitmentTheme';
import {
  X,
  User,
  FileText,
  Clock,
  MessageSquare,
  Award,
  Send,
  UserCheck,
  Calendar,
  Mail,
  Phone,
  MapPin,
  Briefcase,
  GraduationCap,
  ShieldCheck,
  Plus,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface CandidateProfileModalProps {
  candidate: FullCandidate | null;
  isOpen: boolean;
  onClose: () => void;
  onUpdateStage: (candidateId: string, newStage: CandidateStage) => void;
  onScheduleInterview: (candidate: FullCandidate) => void;
  onGenerateOffer: (candidate: FullCandidate) => void;
  onHireCandidate: (candidate: FullCandidate) => void;
  onRejectCandidate: (candidate: FullCandidate) => void;
  onRequestDocuments: (candidate: FullCandidate) => void;
  onAddNote: (candidateId: string, noteText: string) => void;
}

export function CandidateProfileModal({
  candidate,
  isOpen,
  onClose,
  onUpdateStage,
  onScheduleInterview,
  onGenerateOffer,
  onHireCandidate,
  onRejectCandidate,
  onRequestDocuments,
  onAddNote,
}: CandidateProfileModalProps) {
  const theme = useRecruitmentTheme();
  const [activeTab, setActiveTab] = useState<'profile' | 'documents' | 'timeline' | 'notes' | 'interviews'>('profile');
  const [newNoteText, setNewNoteText] = useState('');

  if (!isOpen || !candidate) return null;

  const handleAddNoteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNoteText.trim()) return;
    onAddNote(candidate.id, newNoteText.trim());
    setNewNoteText('');
  };

  const getStageBadgeColor = (stage: CandidateStage) => {
    switch (stage) {
      case 'Hired':
      case 'Offer Accepted':
        return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'Preboarding':
        return 'bg-teal-100 text-teal-800 border-teal-200';
      case 'Offer Sent':
      case 'Offer Pending':
      case 'Job Offer':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'Interview Scheduled':
      case 'Panel Interview':
      case 'Technical Interview':
      case 'Written Test':
      case 'Shortlisted':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'Rejected':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-md flex items-center justify-end">
      <div className="bg-white dark:bg-gray-900 h-full w-full max-w-4xl shadow-2xl border-l border-gray-100 dark:border-gray-800 flex flex-col overflow-hidden animate-in slide-in-from-right duration-300">
        {/* Top Profile Header */}
        <div className="p-6 border-b border-white/10 text-white flex items-start justify-between gap-4" style={theme.styles.secondarySurface}>
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-xl font-bold text-white border-2 border-white/20 overflow-hidden" style={{ backgroundColor: 'rgba(255,255,255,0.15)' }}>
              {candidate.avatar ? (
                <img src={candidate.avatar} alt={candidate.firstName} className="w-full h-full object-cover" />
              ) : (
                `${candidate.firstName.charAt(0)}${candidate.lastName.charAt(0)}`
              )}
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap mb-1">
                <span className="text-xs font-mono bg-white/15 px-2 py-0.5 rounded text-white/80">
                  {candidate.applicantCode}
                </span>
                <span className={cn('text-xs px-2.5 py-0.5 rounded-full font-bold border', getStageBadgeColor(candidate.stage))}>
                  {candidate.stage}
                </span>
              </div>
              <h2 className="text-2xl font-bold">{candidate.firstName} {candidate.lastName}</h2>
              <p className="text-xs text-white/70 flex items-center gap-2 mt-0.5">
                <Briefcase className="w-3.5 h-3.5" /> Applied for: <span className="font-semibold text-white">{candidate.vacancyTitle}</span>
              </p>
            </div>
          </div>

          <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full transition-colors text-gray-300">
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* HR Quick Action Toolbar */}
        <div className="border-b px-6 py-3 flex items-center justify-between gap-2 overflow-x-auto flex-wrap" style={{ backgroundColor: `${theme.secondary}22`, borderColor: `${theme.secondary}40` }}>
          <div className="flex items-center gap-2">
            <label className="text-xs font-semibold text-white/80">Stage:</label>
            <select
              value={candidate.stage}
              onChange={(e) => onUpdateStage(candidate.id, e.target.value as CandidateStage)}
              className="text-xs px-3 py-1.5 rounded-xl bg-white dark:bg-gray-800 text-gray-900 dark:text-white font-bold border-0"
            >
              <option value="Application Received">Application Received</option>
              <option value="Shortlisted">Shortlisted</option>
              <option value="Interview Scheduled">Interview Scheduled</option>
              <option value="Panel Interview">Panel Interview</option>
              <option value="Technical Interview">Technical Interview</option>
              <option value="Written Test">Written Test</option>
              <option value="Assessment">Assessment</option>
              <option value="Reference Check">Reference Check</option>
              <option value="Offer Sent">Offer Sent</option>
              <option value="Preboarding">Preboarding</option>
              <option value="Hired">Hired</option>
              <option value="Rejected">Rejected</option>
            </select>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => onScheduleInterview(candidate)}
              className="px-3 py-1.5 bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 shadow-sm transition-transform active:scale-95"
            >
              <Calendar className="w-3.5 h-3.5" /> Schedule Interview
            </button>
            <button
              onClick={() => onGenerateOffer(candidate)}
              className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 shadow-sm transition-transform active:scale-95"
            >
              <Send className="w-3.5 h-3.5" /> Send Offer
            </button>
            <button
              onClick={() => onRequestDocuments(candidate)}
              className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 shadow-sm transition-transform active:scale-95"
            >
              <FileText className="w-3.5 h-3.5" /> Request Docs
            </button>
            <button
              onClick={() => onHireCandidate(candidate)}
              className="px-3 py-1.5 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 shadow-sm transition-opacity hover:opacity-90 active:scale-95"
              style={theme.styles.primaryBtn}
            >
              <UserCheck className="w-3.5 h-3.5" /> Hire &amp; Transfer
            </button>
            <button
              onClick={() => onRejectCandidate(candidate)}
              className="px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 shadow-sm transition-transform active:scale-95"
            >
              <X className="w-3.5 h-3.5" /> Reject
            </button>
          </div>
        </div>

        {/* Tab Selection */}
        <div className="bg-gray-50 dark:bg-gray-800 border-b border-gray-100 dark:border-gray-800 px-6">
          <div className="flex items-center gap-4 text-xs font-bold">
            {[
              { id: 'profile', label: 'Candidate Profile', icon: User },
              { id: 'documents', label: `Documents (${candidate.uploadedDocuments.length})`, icon: FileText },
              { id: 'timeline', label: 'Timeline & Logs', icon: Clock },
              { id: 'notes', label: `Notes (${candidate.notes.length})`, icon: MessageSquare },
              { id: 'interviews', label: `Interview Scores (${candidate.interviewScores.length})`, icon: Award },
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={cn(
                    'py-3.5 flex items-center gap-2 border-b-2 transition-all',
                    activeTab === tab.id
                      ? 'font-extrabold'
                      : 'border-transparent text-gray-500 hover:text-gray-700'
                  )}
                  style={activeTab === tab.id ? { borderColor: theme.primary, color: theme.primary } : {}}
                >
                  <Icon className="w-4 h-4" /> {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Tab Body Contents */}
        <div className="p-6 overflow-y-auto flex-1 space-y-6">
          {/* PROFILE TAB */}
          {activeTab === 'profile' && (
            <div className="space-y-6 text-xs">
              {/* Contact & Personal Card */}
              <div className="bg-white dark:bg-gray-800 p-5 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm space-y-4">
                <h3 className="font-bold text-sm text-gray-900 dark:text-white flex items-center gap-2">
                  <User className="w-4 h-4 text-emerald-600" /> Personal Details
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-gray-700 dark:text-gray-300">
                  <div>
                    <span className="text-gray-400 font-semibold block text-[11px]">Email Address</span>
                    <span className="font-semibold flex items-center gap-1 mt-0.5"><Mail className="w-3.5 h-3.5 text-gray-400" /> {candidate.email}</span>
                  </div>
                  <div>
                    <span className="text-gray-400 font-semibold block text-[11px]">Phone Number</span>
                    <span className="font-semibold flex items-center gap-1 mt-0.5"><Phone className="w-3.5 h-3.5 text-gray-400" /> {candidate.phone}</span>
                  </div>
                  <div>
                    <span className="text-gray-400 font-semibold block text-[11px]">State / Location</span>
                    <span className="font-semibold flex items-center gap-1 mt-0.5"><MapPin className="w-3.5 h-3.5 text-gray-400" /> {candidate.state}</span>
                  </div>
                  <div>
                    <span className="text-gray-400 font-semibold block text-[11px]">Date of Birth</span>
                    <span className="font-semibold">{candidate.dob}</span>
                  </div>
                  <div>
                    <span className="text-gray-400 font-semibold block text-[11px]">Gender</span>
                    <span className="font-semibold">{candidate.gender}</span>
                  </div>
                  <div>
                    <span className="text-gray-400 font-semibold block text-[11px]">Nationality</span>
                    <span className="font-semibold">{candidate.nationality}</span>
                  </div>
                </div>
              </div>

              {/* Professional Experience Card */}
              <div className="bg-white dark:bg-gray-800 p-5 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm space-y-4">
                <h3 className="font-bold text-sm text-gray-900 dark:text-white flex items-center gap-2">
                  <Briefcase className="w-4 h-4 text-emerald-600" /> Professional Overview
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <span className="text-gray-400 font-semibold block text-[11px]">Current Employer</span>
                    <span className="font-bold text-gray-900 dark:text-white">{candidate.currentEmployer}</span>
                  </div>
                  <div>
                    <span className="text-gray-400 font-semibold block text-[11px]">Current Position</span>
                    <span className="font-bold text-gray-900 dark:text-white">{candidate.currentPosition}</span>
                  </div>
                  <div>
                    <span className="text-gray-400 font-semibold block text-[11px]">Years of Experience</span>
                    <span className="font-bold text-emerald-600">{candidate.yearsExperience} Years</span>
                  </div>
                  <div>
                    <span className="text-gray-400 font-semibold block text-[11px]">Salary Expectation</span>
                    <span className="font-bold text-gray-900 dark:text-white">{candidate.salaryExpectation?.toLocaleString()} NGN / month</span>
                  </div>
                  <div>
                    <span className="text-gray-400 font-semibold block text-[11px]">Notice Period</span>
                    <span className="font-bold text-gray-900 dark:text-white">{candidate.noticePeriod}</span>
                  </div>
                </div>
              </div>

              {/* Education & Certifications */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-white dark:bg-gray-800 p-5 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm space-y-3">
                  <h3 className="font-bold text-sm text-gray-900 dark:text-white flex items-center gap-2">
                    <GraduationCap className="w-4 h-4 text-emerald-600" /> Education
                  </h3>
                  {candidate.education.map((edu, i) => (
                    <div key={i} className="border-l-2 border-emerald-500 pl-3 space-y-0.5">
                      <p className="font-bold text-gray-900 dark:text-white">{edu.degree} ({edu.fieldOfStudy})</p>
                      <p className="text-gray-500">{edu.institution} • Graduated {edu.graduationYear}</p>
                    </div>
                  ))}
                </div>

                <div className="bg-white dark:bg-gray-800 p-5 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm space-y-3">
                  <h3 className="font-bold text-sm text-gray-900 dark:text-white flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-emerald-600" /> Professional Certifications
                  </h3>
                  {candidate.certifications.map((cert, i) => (
                    <div key={i} className="border-l-2 border-purple-500 pl-3 space-y-0.5">
                      <p className="font-bold text-gray-900 dark:text-white">{cert.title}</p>
                      <p className="text-gray-500">{cert.issuingOrganization} ({cert.year})</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Screening Answers Card */}
              {Object.keys(candidate.screeningAnswers).length > 0 && (
                <div className="bg-emerald-50/50 dark:bg-emerald-950/20 p-5 rounded-2xl border border-emerald-100 dark:border-emerald-900/40 space-y-3">
                  <h3 className="font-bold text-sm text-emerald-900 dark:text-emerald-300">Screening Questions & Responses</h3>
                  <div className="space-y-3">
                    {Object.entries(candidate.screeningAnswers).map(([, v], i) => (
                      <div key={i} className="bg-white dark:bg-gray-800 p-3 rounded-xl border border-emerald-100 dark:border-gray-700">
                        <span className="text-[11px] font-bold text-gray-500 block mb-1">Question {i + 1}</span>
                        <p className="font-bold text-gray-900 dark:text-white">{String(v)}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* DOCUMENTS TAB */}
          {activeTab === 'documents' && (
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-gray-900 dark:text-white">Uploaded Candidate Documents</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {candidate.uploadedDocuments.map((doc) => (
                  <div key={doc.id} className="bg-white dark:bg-gray-800 p-4 rounded-xl border border-gray-100 dark:border-gray-700 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="p-2.5 bg-emerald-50 text-emerald-700 rounded-xl">
                        <FileText className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-gray-900 dark:text-white">{doc.documentType}</p>
                        <p className="text-[11px] text-gray-400">{doc.fileName} • {doc.fileSize}</p>
                      </div>
                    </div>
                    <button className="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg">
                      View File
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TIMELINE TAB */}
          {activeTab === 'timeline' && (
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-gray-900 dark:text-white">Recruitment Stage Activity Trail</h3>
              <div className="relative border-l-2 ml-4 space-y-6 pl-6 py-2" style={{ borderColor: `${theme.primary}40` }}>
                {candidate.activityLogs.map((log) => (
                  <div key={log.id} className="relative">
                    <div className="absolute -left-[31px] top-0 w-4 h-4 rounded-full border-2 border-white dark:border-gray-900" style={{ backgroundColor: theme.primary }} />
                    <div>
                      <span className="text-[11px] font-bold text-gray-400">{log.timestamp} • {log.author}</span>
                      <p className="text-xs font-bold text-gray-900 dark:text-white">{log.action}</p>
                      <p className="text-xs text-gray-500">{log.details}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* NOTES TAB */}
          {activeTab === 'notes' && (
            <div className="space-y-6">
              <form onSubmit={handleAddNoteSubmit} className="space-y-2">
                <label className="text-xs font-bold text-gray-700 dark:text-gray-200">Add Internal HR Team Note</label>
                <div className="flex gap-2">
                  <textarea
                    rows={2}
                    value={newNoteText}
                    onChange={(e) => setNewNoteText(e.target.value)}
                    placeholder="Type feedback, interview impressions, or background check findings..."
                    className="flex-1 p-3 text-xs border border-gray-200 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                  <button type="submit" className="px-4 py-2 text-white text-xs font-bold rounded-xl flex items-center gap-1 self-end transition-opacity hover:opacity-90" style={theme.styles.primaryBtn}>
                    <Plus className="w-4 h-4" /> Add Note
                  </button>
                </div>
              </form>

              <div className="space-y-3">
                {candidate.notes.map((note) => (
                  <div key={note.id} className="bg-white dark:bg-gray-800 p-4 rounded-xl border border-gray-100 dark:border-gray-700 space-y-1">
                    <div className="flex items-center justify-between text-[11px] text-gray-400 font-bold">
                      <span>{note.author}</span>
                      <span>{note.timestamp}</span>
                    </div>
                    <p className="text-xs text-gray-800 dark:text-gray-200">{note.content}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* INTERVIEW SCORES TAB */}
          {activeTab === 'interviews' && (
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-gray-900 dark:text-white">Panel Interview Evaluations</h3>
              <div className="space-y-3">
                {candidate.interviewScores.map((score) => (
                  <div key={score.id} className="bg-white dark:bg-gray-800 p-4 rounded-xl border border-gray-100 dark:border-gray-700 space-y-2">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-xs font-bold text-gray-900 dark:text-white">{score.interviewerName} ({score.interviewerRole})</p>
                        <p className="text-[11px] text-gray-400">{score.date}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-amber-500 font-bold text-sm">★ {score.rating} / 5</span>
                        <span className={cn('px-2 py-0.5 rounded text-[10px] font-bold', score.recommendation === 'Hire' ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800')}>
                          {score.recommendation}
                        </span>
                      </div>
                    </div>
                    <p className="text-xs text-gray-600 dark:text-gray-300 bg-gray-50 dark:bg-gray-900 p-2.5 rounded-lg">{score.notes}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
