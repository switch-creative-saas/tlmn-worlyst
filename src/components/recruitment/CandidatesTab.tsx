import { useState } from 'react';
import type { FullCandidate, CandidateStage, Vacancy } from '@/types/recruitment';
import { useRecruitmentTheme } from '@/hooks/useRecruitmentTheme';
import {
  Search,
  Download,
  Kanban,
  Table as TableIcon,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface CandidatesTabProps {
  candidates: FullCandidate[];
  vacancies: Vacancy[];
  selectedVacancyFilter: string;
  onSelectVacancyFilter: (vacancyTitle: string) => void;
  onSelectCandidate: (candidate: FullCandidate) => void;
  onUpdateStage: (candidateId: string, newStage: CandidateStage) => void;
}

const STAGE_BADGE: Record<string, string> = {
  'Hired':              'bg-green-100 text-green-800',
  'Offer Accepted':     'bg-green-100 text-green-800',
  'Preboarding':        'bg-teal-100 text-teal-800',
  'Offer Sent':         'bg-blue-100 text-blue-800',
  'Offer Pending':      'bg-blue-100 text-blue-800',
  'Job Offer':          'bg-blue-100 text-blue-800',
  'Panel Interview':    'bg-purple-100 text-purple-800',
  'Written Test':       'bg-purple-100 text-purple-800',
  'Shortlisted':        'bg-purple-100 text-purple-800',
  'Rejected':           'bg-red-100 text-red-800',
};

export function CandidatesTab({
  candidates,
  vacancies,
  selectedVacancyFilter,
  onSelectVacancyFilter,
  onSelectCandidate,
  onUpdateStage,
}: CandidatesTabProps) {
  const theme = useRecruitmentTheme();
  const [viewMode, setViewMode] = useState<'table' | 'kanban'>('table');
  const [selectedStageFilter, setSelectedStageFilter] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const stageOptions: CandidateStage[] = [
    'Application Received',
    'Shortlisted',
    'Written Test',
    'Panel Interview',
    'Reference Check',
    'Offer Sent',
    'Preboarding',
    'Hired',
    'Rejected',
  ];

  const filteredCandidates = candidates.filter((c) => {
    const matchesVacancy = selectedVacancyFilter === 'All' || c.vacancyTitle === selectedVacancyFilter;
    const matchesStage   = selectedStageFilter === 'All' || c.stage === selectedStageFilter;
    const matchesSearch  =
      `${c.firstName} ${c.lastName}`.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.vacancyTitle.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesVacancy && matchesStage && matchesSearch;
  });

  const getBadgeClass = (stage: CandidateStage) =>
    STAGE_BADGE[stage] ?? 'bg-gray-100 text-gray-700';

  const isViewActive = (mode: 'table' | 'kanban') => viewMode === mode;

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-white/80 dark:bg-gray-800/80 backdrop-blur-md p-4 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
        <div className="flex items-center gap-3 w-full md:w-auto">
          <select
            value={selectedVacancyFilter}
            onChange={(e) => onSelectVacancyFilter(e.target.value)}
            className="text-xs p-2.5 font-semibold border border-gray-200 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-900 text-gray-900 dark:text-white"
          >
            <option value="All">All Vacancies ({candidates.length})</option>
            {vacancies.map((v) => (
              <option key={v.id} value={v.title}>{v.title}</option>
            ))}
          </select>

          <select
            value={selectedStageFilter}
            onChange={(e) => setSelectedStageFilter(e.target.value)}
            className="text-xs p-2.5 font-semibold border border-gray-200 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-900 text-gray-900 dark:text-white"
          >
            <option value="All">All Pipeline Stages</option>
            {stageOptions.map((stg) => (
              <option key={stg} value={stg}>{stg} ({candidates.filter((c) => c.stage === stg).length})</option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto justify-end">
          <div className="relative flex-1 md:flex-initial">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search candidate name or email..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full md:w-56 pl-9 pr-3 py-2 text-xs border border-gray-200 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-900 text-gray-900 dark:text-white"
            />
          </div>

          {/* Table / Kanban Toggle */}
          <div className="flex items-center bg-gray-100 dark:bg-gray-700 p-1 rounded-xl">
            {(['table', 'kanban'] as const).map((mode) => (
              <button
                key={mode}
                onClick={() => setViewMode(mode)}
                className={cn('p-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1', {
                  'bg-white dark:bg-gray-800 shadow-sm': isViewActive(mode),
                  'text-gray-500': !isViewActive(mode),
                })}
                style={isViewActive(mode) ? { color: theme.primary } : {}}
              >
                {mode === 'table' ? <TableIcon className="w-4 h-4" /> : <Kanban className="w-4 h-4" />}
              </button>
            ))}
          </div>

          <button className="px-3 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 text-xs font-semibold rounded-xl flex items-center gap-1.5 hover:bg-gray-200">
            <Download className="w-4 h-4" /> Export CSV
          </button>
        </div>
      </div>

      {/* TABLE VIEW */}
      {viewMode === 'table' && (
        <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-md rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm overflow-hidden">
          <table className="w-full text-left text-xs">
            <thead className="bg-gray-50 dark:bg-gray-900 text-gray-600 dark:text-gray-400 font-bold border-b border-gray-100 dark:border-gray-700">
              <tr>
                <th className="px-4 py-3.5">Candidate Name</th>
                <th className="px-4 py-3.5">Applied Role</th>
                <th className="px-4 py-3.5">Contact Details</th>
                <th className="px-4 py-3.5">Date Applied</th>
                <th className="px-4 py-3.5">Pipeline Stage</th>
                <th className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
              {filteredCandidates.map((candidate) => (
                <tr
                  key={candidate.id}
                  onClick={() => onSelectCandidate(candidate)}
                  className="hover:bg-gray-50/60 dark:hover:bg-gray-700/50 cursor-pointer transition-colors group"
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-8 h-8 rounded-full font-bold flex items-center justify-center text-xs overflow-hidden"
                        style={{ backgroundColor: theme.primaryAlpha12, color: theme.primary }}
                      >
                        {candidate.avatar ? (
                          <img src={candidate.avatar} alt={candidate.firstName} className="w-full h-full object-cover" />
                        ) : (
                          `${candidate.firstName.charAt(0)}${candidate.lastName.charAt(0)}`
                        )}
                      </div>
                      <div>
                        <p className="font-bold text-gray-900 dark:text-white group-hover:opacity-70 transition-opacity">
                          {candidate.firstName} {candidate.lastName}
                        </p>
                        <p className="text-[11px] text-gray-400 font-mono">{candidate.applicantCode}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 font-semibold text-gray-800 dark:text-gray-200">{candidate.vacancyTitle}</td>
                  <td className="px-4 py-3 text-gray-600 dark:text-gray-300">
                    <p className="font-medium">{candidate.email}</p>
                    <p className="text-[11px] text-gray-400">{candidate.phone}</p>
                  </td>
                  <td className="px-4 py-3 text-gray-600 dark:text-gray-300 font-medium">{candidate.dateApplied}</td>
                  <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                    <select
                      value={candidate.stage}
                      onChange={(e) => onUpdateStage(candidate.id, e.target.value as CandidateStage)}
                      className={cn('text-xs font-bold px-2.5 py-1 rounded-full border-0 cursor-pointer', getBadgeClass(candidate.stage))}
                    >
                      {stageOptions.map((stg) => (
                        <option key={stg} value={stg}>{stg}</option>
                      ))}
                    </select>
                  </td>
                  <td className="px-4 py-3 text-right" onClick={(e) => e.stopPropagation()}>
                    <button
                      onClick={() => onSelectCandidate(candidate)}
                      className="px-3 py-1 rounded-lg text-xs font-bold transition-opacity hover:opacity-80"
                      style={theme.styles.badge}
                    >
                      View Dossier
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* KANBAN VIEW */}
      {viewMode === 'kanban' && (
        <div className="flex gap-4 overflow-x-auto pb-4">
          {stageOptions.slice(0, 6).map((stage) => {
            const stageCandidates = filteredCandidates.filter((c) => c.stage === stage);
            return (
              <div key={stage} className="w-72 flex-shrink-0 bg-gray-50 dark:bg-gray-800/60 p-3 rounded-2xl border border-gray-100 dark:border-gray-700 space-y-3">
                <div className="flex items-center justify-between px-1">
                  <span className="text-xs font-bold text-gray-800 dark:text-gray-200">{stage}</span>
                  <span
                    className="w-5 h-5 rounded-full text-[11px] font-bold flex items-center justify-center"
                    style={theme.styles.badge}
                  >
                    {stageCandidates.length}
                  </span>
                </div>

                <div className="space-y-3">
                  {stageCandidates.map((cand) => (
                    <div
                      key={cand.id}
                      onClick={() => onSelectCandidate(cand)}
                      className="bg-white dark:bg-gray-800 p-3.5 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm hover:shadow-md cursor-pointer transition-all space-y-2"
                    >
                      <div className="flex items-center justify-between">
                        <p className="text-xs font-bold text-gray-900 dark:text-white">{cand.firstName} {cand.lastName}</p>
                        <span className="text-[10px] text-gray-400 font-mono">{cand.applicantCode}</span>
                      </div>
                      <p className="text-[11px] font-semibold truncate" style={{ color: theme.primary }}>{cand.vacancyTitle}</p>
                      <div className="flex items-center justify-between text-[10px] text-gray-400 pt-1 border-t border-gray-50 dark:border-gray-700">
                        <span>Exp: {cand.yearsExperience} yrs</span>
                        <span>{cand.dateApplied}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
