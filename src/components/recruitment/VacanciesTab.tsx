import { useState } from 'react';
import type { Vacancy, VacancyStatus } from '@/types/recruitment';
import { useRecruitmentTheme } from '@/hooks/useRecruitmentTheme';
import {
  Plus,
  Search,
  SlidersHorizontal,
  Share2,
  Users,
  Eye,
  Building2,
  MapPin,
  Calendar,
  CheckCircle2,
  Lock,
  Pause,
  Trash2,
  Copy,
  MoreVertical,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface VacanciesTabProps {
  vacancies: Vacancy[];
  onOpenConfigureWizard: (vacancy?: Vacancy) => void;
  onOpenShareModal: (vacancy: Vacancy) => void;
  onViewApplicants: (vacancyTitle: string) => void;
  onPreviewPublicPortal: (vacancy: Vacancy) => void;
  onUpdateVacancyStatus: (id: string, status: VacancyStatus) => void;
  onDuplicateVacancy: (vacancy: Vacancy) => void;
}

const STATUS_BADGE: Record<VacancyStatus, { bg: string; text: string; border: string }> = {
  Open:     { bg: 'bg-green-50',  text: 'text-green-800',  border: 'border-green-200' },
  Draft:    { bg: 'bg-amber-50',  text: 'text-amber-800',  border: 'border-amber-200' },
  Paused:   { bg: 'bg-blue-50',   text: 'text-blue-800',   border: 'border-blue-200' },
  Closed:   { bg: 'bg-gray-100',  text: 'text-gray-800',   border: 'border-gray-200' },
  Filled:   { bg: 'bg-purple-50', text: 'text-purple-800', border: 'border-purple-200' },
  Archived: { bg: 'bg-red-50',    text: 'text-red-800',    border: 'border-red-200' },
};

export function VacanciesTab({
  vacancies,
  onOpenConfigureWizard,
  onOpenShareModal,
  onViewApplicants,
  onPreviewPublicPortal,
  onUpdateVacancyStatus,
  onDuplicateVacancy,
}: VacanciesTabProps) {
  const theme = useRecruitmentTheme();
  const [selectedStatus, setSelectedStatus] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);

  const statusFilters = ['All', 'Open', 'Draft', 'Paused', 'Closed', 'Filled', 'Archived'];

  const filteredVacancies = vacancies.filter((v) => {
    const matchesStatus = selectedStatus === 'All' || v.status === selectedStatus;
    const matchesSearch =
      v.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.department.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.dutyStation.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  const badgeFor = (status: VacancyStatus) => {
    const s = STATUS_BADGE[status] ?? { bg: 'bg-gray-100', text: 'text-gray-700', border: 'border-gray-200' };
    return `${s.bg} ${s.text} ${s.border}`;
  };

  return (
    <div className="space-y-6">
      {/* Header Actions Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white/80 dark:bg-gray-800/80 backdrop-blur-md p-4 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
        <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto pb-2 sm:pb-0">
          {statusFilters.map((st) => (
            <button
              key={st}
              onClick={() => setSelectedStatus(st)}
              className="px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all"
              style={
                selectedStatus === st
                  ? theme.styles.primaryBtn
                  : { backgroundColor: '#F3F4F6', color: '#4B5563' }
              }
            >
              {st}
              <span className="ml-1.5 px-1.5 py-0.5 rounded-full text-[10px] bg-black/10">
                {st === 'All' ? vacancies.length : vacancies.filter((v) => v.status === st).length}
              </span>
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
          <div className="relative flex-1 sm:flex-initial">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search vacancy title..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full sm:w-60 pl-9 pr-3 py-2 text-xs border border-gray-200 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none"
              style={{ outlineColor: theme.primary }}
            />
          </div>
          <button
            onClick={() => onOpenConfigureWizard()}
            className="px-4 py-2 text-white text-xs font-semibold rounded-xl flex items-center gap-2 shadow-sm transition-opacity hover:opacity-90 whitespace-nowrap"
            style={theme.styles.primaryBtn}
          >
            <Plus className="w-4 h-4" /> Create &amp; Configure Vacancy
          </button>
        </div>
      </div>

      {/* Vacancy Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredVacancies.map((vacancy) => (
          <div
            key={vacancy.id}
            className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-md p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm hover:shadow-md transition-all flex flex-col justify-between relative"
          >
            <div>
              {/* Top Row */}
              <div className="flex items-start justify-between gap-4 mb-3">
                <div>
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <span className={cn('px-2.5 py-0.5 rounded-full text-[11px] font-bold border', badgeFor(vacancy.status))}>
                      {vacancy.status}
                    </span>
                    <span className="text-xs text-gray-500 dark:text-gray-400 font-medium">Grade: {vacancy.grade}</span>
                    <span className="text-xs text-gray-500 dark:text-gray-400 font-medium">• {vacancy.positionsCount} Position(s)</span>
                  </div>
                  <h3
                    onClick={() => onPreviewPublicPortal(vacancy)}
                    className="text-lg font-bold text-gray-900 dark:text-white cursor-pointer transition-colors hover:opacity-70"
                    style={{ '--hover-color': theme.primary } as React.CSSProperties}
                  >
                    {vacancy.title}
                  </h3>
                </div>

                {/* Actions Dropdown */}
                <div className="relative">
                  <button
                    onClick={() => setActiveMenuId(activeMenuId === vacancy.id ? null : vacancy.id)}
                    className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg text-gray-500 transition-colors"
                  >
                    <MoreVertical className="w-5 h-5" />
                  </button>

                  {activeMenuId === vacancy.id && (
                    <div className="absolute right-0 top-8 z-20 w-52 bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-xl shadow-xl py-2 space-y-0.5 text-xs">
                      {[
                        { label: 'Configure Wizard', icon: SlidersHorizontal, action: () => { onOpenConfigureWizard(vacancy); setActiveMenuId(null); }, color: theme.primary },
                        { label: `View Applicants (${vacancy.metrics.applicationsCount})`, icon: Users, action: () => { onViewApplicants(vacancy.title); setActiveMenuId(null); }, color: '#2563EB' },
                        { label: 'Share Link & QR', icon: Share2, action: () => { onOpenShareModal(vacancy); setActiveMenuId(null); }, color: '#7C3AED' },
                        { label: 'Public Portal View', icon: Eye, action: () => { onPreviewPublicPortal(vacancy); setActiveMenuId(null); }, color: '#D97706' },
                        { label: 'Duplicate Vacancy', icon: Copy, action: () => { onDuplicateVacancy(vacancy); setActiveMenuId(null); }, color: '#4F46E5' },
                      ].map(({ label, icon: Icon, action, color }) => (
                        <button key={label} onClick={action} className="w-full text-left px-4 py-2 hover:bg-gray-50 dark:hover:bg-gray-700 flex items-center gap-2 text-gray-700 dark:text-gray-200 font-medium">
                          <Icon className="w-4 h-4" style={{ color }} /> {label}
                        </button>
                      ))}

                      <hr className="my-1 border-gray-100 dark:border-gray-700" />

                      {vacancy.status === 'Draft' && (
                        <button
                          onClick={() => { onUpdateVacancyStatus(vacancy.id, 'Open'); setActiveMenuId(null); }}
                          className="w-full text-left px-4 py-2 flex items-center gap-2 font-semibold hover:opacity-90"
                          style={{ color: theme.primary }}
                        >
                          <CheckCircle2 className="w-4 h-4" /> Publish Vacancy
                        </button>
                      )}
                      {vacancy.status === 'Open' && (
                        <button
                          onClick={() => { onUpdateVacancyStatus(vacancy.id, 'Paused'); setActiveMenuId(null); }}
                          className="w-full text-left px-4 py-2 hover:bg-blue-50 text-blue-600 font-semibold flex items-center gap-2"
                        >
                          <Pause className="w-4 h-4" /> Pause Applications
                        </button>
                      )}
                      {vacancy.status !== 'Closed' && (
                        <button
                          onClick={() => { onUpdateVacancyStatus(vacancy.id, 'Closed'); setActiveMenuId(null); }}
                          className="w-full text-left px-4 py-2 hover:bg-gray-100 text-gray-600 font-medium flex items-center gap-2"
                        >
                          <Lock className="w-4 h-4" /> Close Vacancy
                        </button>
                      )}
                      <button
                        onClick={() => { onUpdateVacancyStatus(vacancy.id, 'Archived'); setActiveMenuId(null); }}
                        className="w-full text-left px-4 py-2 hover:bg-red-50 text-red-600 font-medium flex items-center gap-2"
                      >
                        <Trash2 className="w-4 h-4" /> Archive
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Meta grid */}
              <div className="grid grid-cols-2 gap-y-2 gap-x-4 text-xs text-gray-600 dark:text-gray-300 my-4 bg-gray-50 dark:bg-gray-900/50 p-3 rounded-xl">
                <div className="flex items-center gap-2">
                  <Building2 className="w-3.5 h-3.5 text-gray-400" />
                  <span className="truncate">{vacancy.department}</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="w-3.5 h-3.5 text-gray-400" />
                  <span>{vacancy.dutyStation}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="w-3.5 h-3.5 text-gray-400" />
                  <span>Closing: {vacancy.dates.closingDate}</span>
                </div>
                <div className="flex items-center gap-2 font-semibold" style={{ color: theme.primary }}>
                  <span>
                    Salary: {vacancy.salary.min.toLocaleString()} - {vacancy.salary.max.toLocaleString()} {vacancy.salary.currency}
                  </span>
                </div>
              </div>

              <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-2 mb-4">
                {vacancy.description.aboutRole}
              </p>
            </div>

            {/* Footer */}
            <div className="pt-4 border-t border-gray-100 dark:border-gray-700 flex items-center justify-between">
              <div className="flex items-center gap-4 text-xs font-semibold text-gray-500">
                <span className="flex items-center gap-1.5" style={{ color: theme.primary }}>
                  <Users className="w-4 h-4" /> {vacancy.metrics.applicationsCount} Applicants
                </span>
                <span className="flex items-center gap-1.5">
                  <Eye className="w-4 h-4 text-gray-400" /> {vacancy.metrics.viewsCount} Views
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => onOpenConfigureWizard(vacancy)}
                  className="px-3 py-1.5 bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" /> Configure
                </button>
                <button
                  onClick={() => onViewApplicants(vacancy.title)}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold transition-opacity hover:opacity-80"
                  style={theme.styles.badge}
                >
                  Applicants
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
