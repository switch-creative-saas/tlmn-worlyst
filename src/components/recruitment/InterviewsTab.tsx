import { useState } from 'react';
import type { ScheduledInterview, InterviewEvaluation, CandidateStage } from '@/types/recruitment';
import { useRecruitmentTheme } from '@/hooks/useRecruitmentTheme';
import {
  Calendar as CalendarIcon,
  MapPin,
  Users,
  Award,
  Plus,
  Video,
  Building,
  Phone,
  Paperclip,
  ExternalLink,
  Edit,
  Trash2,
  Send,
  Eye,
  FileText,
  X,
  ArrowRight,
  Search,
  RotateCcw,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface InterviewsTabProps {
  interviews: ScheduledInterview[];
  onOpenScheduleModal: (interview?: ScheduledInterview) => void;
  onCancelInterview: (interview: ScheduledInterview) => void;
  onOpenDossier: (candidateId: string) => void;
  onSendReminder: (interview: ScheduledInterview) => void;
  onAddEvaluation: (
    interviewId: string,
    evalData: Omit<InterviewEvaluation, 'id'>,
    nextAction?: 'Next Stage' | 'Offer' | 'Reject'
  ) => void;
}

type InterviewFilterTab = 'All' | 'Today' | 'Upcoming' | 'Completed' | 'Cancelled' | 'Needs Feedback';

export function InterviewsTab({
  interviews,
  onOpenScheduleModal,
  onCancelInterview,
  onOpenDossier,
  onSendReminder,
  onAddEvaluation,
}: InterviewsTabProps) {
  const theme = useRecruitmentTheme();
  const [activeTabFilter, setActiveTabFilter] = useState<InterviewFilterTab>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedInterviewForScorecard, setSelectedInterviewForScorecard] = useState<ScheduledInterview | null>(null);

  // Scorecard state
  const [catComm, setCatComm] = useState<number>(4);
  const [catTech, setCatTech] = useState<number>(4);
  const [catExp, setCatExp] = useState<number>(5);
  const [catLead, setCatLead] = useState<number>(4);
  const [catCulture, setCatCulture] = useState<number>(5);
  const [evalNotes, setEvalNotes] = useState<string>('');
  const [evalRec, setEvalRec] = useState<'Hire' | 'Next Stage' | 'Reject' | 'Hold'>('Next Stage');

  const todayStr = new Date().toISOString().split('T')[0];

  const filteredInterviews = interviews.filter((int) => {
    const matchesSearch =
      int.candidateName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      int.vacancyTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
      int.stageName.toLowerCase().includes(searchQuery.toLowerCase());

    if (!matchesSearch) return false;

    if (activeTabFilter === 'Today') return int.scheduledDate === todayStr;
    if (activeTabFilter === 'Upcoming') return (int.status === 'Scheduled' || int.status === 'Rescheduled') && int.scheduledDate >= todayStr;
    if (activeTabFilter === 'Completed') return int.status === 'Completed';
    if (activeTabFilter === 'Cancelled') return int.status === 'Cancelled';
    if (activeTabFilter === 'Needs Feedback') return int.evaluations.length === 0 && int.status !== 'Cancelled';
    return true;
  });

  const handleScoreSubmit = (e: React.FormEvent, directAction?: 'Next Stage' | 'Offer' | 'Reject') => {
    e.preventDefault();
    if (!selectedInterviewForScorecard) return;

    const overallRating = Math.round(
      (catComm + catTech + catExp + catLead + catCulture) / 5
    );

    onAddEvaluation(
      selectedInterviewForScorecard.id,
      {
        interviewId: selectedInterviewForScorecard.id,
        interviewerName: 'Dr. Aminu Bello',
        interviewerRole: 'Health Director / Panel Chair',
        rating: overallRating,
        categoryScores: {
          communication: catComm,
          technicalKnowledge: catTech,
          experience: catExp,
          leadership: catLead,
          cultureFit: catCulture,
        },
        notes: evalNotes || 'Candidate performed exceptionally during technical scenario defense.',
        recommendation: evalRec,
        date: new Date().toISOString().split('T')[0],
      },
      directAction
    );

    setSelectedInterviewForScorecard(null);
    setEvalNotes('');
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Scheduled':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'Rescheduled':
        return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'Completed':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'Cancelled':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'No Show':
        return 'bg-slate-100 text-slate-800 border-slate-200';
      default:
        return 'bg-blue-100 text-blue-800 border-blue-200';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Actions & Filter Toolbar */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-white/80 dark:bg-gray-800/80 backdrop-blur-md p-4 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
        <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto pb-2 md:pb-0">
          {(
            [
              { key: 'All', label: 'All Interviews', count: interviews.length },
              { key: 'Today', label: "Today's", count: interviews.filter((i) => i.scheduledDate === todayStr).length },
              { key: 'Upcoming', label: 'Upcoming', count: interviews.filter((i) => i.status === 'Scheduled' || i.status === 'Rescheduled').length },
              { key: 'Needs Feedback', label: 'Needs Scorecard', count: interviews.filter((i) => i.evaluations.length === 0 && i.status !== 'Cancelled').length },
              { key: 'Completed', label: 'Completed', count: interviews.filter((i) => i.status === 'Completed').length },
              { key: 'Cancelled', label: 'Cancelled', count: interviews.filter((i) => i.status === 'Cancelled').length },
            ] as { key: InterviewFilterTab; label: string; count: number }[]
          ).map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTabFilter(tab.key)}
              className="px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-1.5"
              style={
                activeTabFilter === tab.key
                  ? theme.styles.primaryBtn
                  : { backgroundColor: '#F3F4F6', color: '#4B5563' }
              }
            >
              <span>{tab.label}</span>
              <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-black/10">
                {tab.count}
              </span>
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto justify-end">
          <div className="relative flex-1 md:flex-initial">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search interview..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full md:w-48 pl-9 pr-3 py-2 text-xs border border-gray-200 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-900 text-gray-900 dark:text-white"
            />
          </div>

          <button
            onClick={() => onOpenScheduleModal()}
            className="px-4 py-2 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 shadow-sm transition-opacity hover:opacity-90 whitespace-nowrap"
            style={theme.styles.primaryBtn}
          >
            <Plus className="w-4 h-4" /> Schedule New Interview
          </button>
        </div>
      </div>

      {/* Interviews Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredInterviews.length === 0 ? (
          <div className="col-span-full py-16 text-center text-gray-400 bg-white/50 dark:bg-gray-800/50 rounded-2xl border border-gray-100 dark:border-gray-800">
            <CalendarIcon className="w-10 h-10 mx-auto mb-2 opacity-30" />
            <p className="font-semibold text-sm">No scheduled interviews match this filter.</p>
          </div>
        ) : (
          filteredInterviews.map((int) => {
            const isOnline = int.location.includes('http') || int.location.includes('meet');
            const TypeIcon = isOnline ? Video : Building;

            return (
              <div
                key={int.id}
                className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-md p-5 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm hover:shadow-md transition-all flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  {/* Top Badges */}
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <span
                          className="px-2.5 py-0.5 rounded-full text-[10px] font-bold border"
                          style={{ backgroundColor: `${theme.secondary}20`, color: theme.secondary }}
                        >
                          {int.stageName}
                        </span>
                        <span
                          className={cn(
                            'px-2.5 py-0.5 rounded-full text-[10px] font-bold border',
                            getStatusBadge(int.status)
                          )}
                        >
                          {int.status}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold border bg-slate-100 text-slate-700 border-slate-200">
                          <TypeIcon className="w-3 h-3 inline mr-1" />
                          {int.interviewType || (isOnline ? 'Online' : 'Physical')}
                        </span>
                      </div>
                      <h4
                        onClick={() => onOpenDossier(int.candidateId)}
                        className="text-base font-bold text-gray-900 dark:text-white mt-1 cursor-pointer transition-opacity hover:opacity-75"
                      >
                        {int.candidateName}
                      </h4>
                      <p className="text-xs font-semibold" style={{ color: theme.primary }}>
                        {int.vacancyTitle}
                      </p>
                    </div>
                  </div>

                  {/* Date & Time Card */}
                  <div className="space-y-2 text-xs text-gray-600 dark:text-gray-300 bg-gray-50 dark:bg-gray-900 p-3.5 rounded-xl border border-gray-100 dark:border-gray-800">
                    <div className="flex items-center gap-2 font-bold text-gray-900 dark:text-white">
                      <CalendarIcon className="w-4 h-4" style={{ color: theme.primary }} />
                      <span>
                        {int.scheduledDate} at {int.scheduledTime} ({int.durationMinutes} mins)
                      </span>
                    </div>

                    {/* Venue / Link */}
                    <div className="flex items-center justify-between gap-2 pt-1 border-t border-gray-200/50 dark:border-gray-800">
                      <span className="truncate text-gray-700 dark:text-gray-300 font-mono text-[11px]">
                        {int.location}
                      </span>
                      {isOnline && (
                        <a
                          href={int.location}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-2.5 py-1 rounded-lg text-[10px] font-bold text-white flex items-center gap-1 shrink-0"
                          style={theme.styles.primaryBtn}
                        >
                          Join <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>

                    <div className="flex items-center gap-2 text-gray-500 pt-1">
                      <Users className="w-3.5 h-3.5 text-gray-400" />
                      <span>Panel: {int.interviewers.join(', ')}</span>
                    </div>
                  </div>
                </div>

                {/* Card Actions Bar */}
                <div className="space-y-2 pt-2 border-t border-gray-100 dark:border-gray-800">
                  <div className="grid grid-cols-2 gap-1.5 text-[11px]">
                    <button
                      onClick={() => onOpenDossier(int.candidateId)}
                      className="px-2.5 py-1.5 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 text-gray-700 dark:text-gray-200 font-bold rounded-lg flex items-center justify-center gap-1 transition-colors"
                    >
                      <FileText className="w-3 h-3 text-blue-600" /> Dossier
                    </button>
                    <button
                      onClick={() => onOpenScheduleModal(int)}
                      className="px-2.5 py-1.5 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 text-gray-700 dark:text-gray-200 font-bold rounded-lg flex items-center justify-center gap-1 transition-colors"
                    >
                      <Edit className="w-3 h-3 text-indigo-600" /> Reschedule
                    </button>
                    <button
                      onClick={() => onSendReminder(int)}
                      className="px-2.5 py-1.5 bg-amber-50 dark:bg-amber-950/30 text-amber-800 dark:text-amber-300 font-bold rounded-lg flex items-center justify-center gap-1 transition-colors"
                    >
                      <Send className="w-3 h-3" /> Send Invite
                    </button>
                    <button
                      onClick={() => onCancelInterview(int)}
                      className="px-2.5 py-1.5 bg-red-50 dark:bg-red-950/30 text-red-700 dark:text-red-300 font-bold rounded-lg flex items-center justify-center gap-1 transition-colors"
                    >
                      <Trash2 className="w-3 h-3" /> Cancel
                    </button>
                  </div>

                  <button
                    onClick={() => setSelectedInterviewForScorecard(int)}
                    className="w-full py-2 text-white text-xs font-bold rounded-xl flex items-center justify-center gap-2 shadow-sm transition-opacity hover:opacity-90"
                    style={theme.styles.primaryBtn}
                  >
                    <Award className="w-4 h-4" />
                    {int.evaluations.length > 0 ? 'View Scorecard' : 'Submit Evaluation Scorecard'}
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* ══════════════════════════════════════════════════════
          ── SCORECARD MODAL ──
          ══════════════════════════════════════════════════════ */}
      {selectedInterviewForScorecard && (
        <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white dark:bg-gray-900 rounded-3xl border border-gray-100 dark:border-gray-800 shadow-2xl w-full max-w-xl overflow-hidden flex flex-col max-h-[92vh]">
            <div
              className="px-6 py-5 border-b border-white/10 text-white flex items-center justify-between"
              style={theme.styles.secondarySurface}
            >
              <div>
                <span className="text-xs font-semibold text-white/70 uppercase tracking-wider">
                  Panel Evaluation Scorecard
                </span>
                <h3 className="text-lg font-bold">{selectedInterviewForScorecard.candidateName}</h3>
                <p className="text-xs text-white/80">
                  Stage: {selectedInterviewForScorecard.stageName} • Vacancy:{' '}
                  {selectedInterviewForScorecard.vacancyTitle}
                </p>
              </div>
              <button
                onClick={() => setSelectedInterviewForScorecard(null)}
                className="p-2 text-white/80 hover:bg-white/10 rounded-full"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={(e) => handleScoreSubmit(e)} className="p-6 space-y-5 text-xs overflow-y-auto">
              <div className="space-y-3 bg-gray-50 dark:bg-gray-900/50 p-4 rounded-2xl border border-gray-100 dark:border-gray-800">
                <h4 className="font-bold text-gray-900 dark:text-white">Structured Star Ratings (1-5 Stars)</h4>

                {[
                  { label: '1. Communication & Clarity', value: catComm, setter: setCatComm },
                  { label: '2. Technical Knowledge', value: catTech, setter: setCatTech },
                  { label: '3. Relevant Experience', value: catExp, setter: setCatExp },
                  { label: '4. Leadership & Problem Solving', value: catLead, setter: setCatLead },
                  { label: '5. Culture & Values Fit', value: catCulture, setter: setCatCulture },
                ].map((item) => (
                  <div key={item.label} className="flex items-center justify-between gap-4">
                    <span className="font-semibold text-gray-700 dark:text-gray-300">{item.label}</span>
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => item.setter(star)}
                          className={cn(
                            'p-1 text-sm font-bold transition-all',
                            item.value >= star ? 'text-amber-500' : 'text-gray-300'
                          )}
                        >
                          ★
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              <div className="space-y-2">
                <label className="font-bold text-gray-700 dark:text-gray-200">Panel Recommendation</label>
                <div className="grid grid-cols-4 gap-2">
                  {(['Hire', 'Next Stage', 'Hold', 'Reject'] as const).map((rec) => (
                    <button
                      key={rec}
                      type="button"
                      onClick={() => setEvalRec(rec)}
                      className={cn('py-2.5 rounded-xl font-bold border transition-all text-center', {
                        'text-white border-transparent': evalRec === rec,
                        'bg-gray-100 text-gray-600 border-gray-200': evalRec !== rec,
                      })}
                      style={evalRec === rec ? theme.styles.primaryBtn : {}}
                    >
                      {rec}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="font-bold text-gray-700 dark:text-gray-200">
                  Interviewer Notes &amp; Technical Feedback
                </label>
                <textarea
                  rows={3}
                  value={evalNotes}
                  onChange={(e) => setEvalNotes(e.target.value)}
                  placeholder="Enter detailed feedback on technical competency, scenario handling..."
                  className="w-full p-3 border border-gray-200 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-900 text-gray-900 dark:text-white"
                />
              </div>

              {/* HR Direct Next Step Actions */}
              <div className="p-3.5 bg-purple-50 dark:bg-purple-950/20 border border-purple-100 dark:border-purple-900/40 rounded-2xl space-y-2">
                <p className="font-bold text-purple-900 dark:text-purple-300 flex items-center gap-1.5">
                  <ArrowRight className="w-4 h-4 text-purple-600" /> Direct Pipeline Progression
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={(e) => handleScoreSubmit(e, 'Next Stage')}
                    className="px-3 py-1.5 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-xl text-xs"
                  >
                    Move to Assessment / Next Stage
                  </button>
                  <button
                    type="button"
                    onClick={(e) => handleScoreSubmit(e, 'Offer')}
                    className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs"
                  >
                    Generate Job Offer
                  </button>
                  <button
                    type="button"
                    onClick={(e) => handleScoreSubmit(e, 'Reject')}
                    className="px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl text-xs"
                  >
                    Reject Candidate
                  </button>
                </div>
              </div>

              <div className="pt-2 flex items-center justify-end gap-3 border-t border-gray-100 dark:border-gray-800">
                <button
                  type="button"
                  onClick={() => setSelectedInterviewForScorecard(null)}
                  className="px-4 py-2 bg-gray-100 text-gray-600 rounded-xl font-semibold hover:bg-gray-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 text-white font-bold rounded-xl shadow-md transition-opacity hover:opacity-90"
                  style={theme.styles.primaryBtn}
                >
                  Save Scorecard Only
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
