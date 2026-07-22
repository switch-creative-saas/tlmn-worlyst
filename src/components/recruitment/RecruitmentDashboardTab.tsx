import { kpiMetrics } from '@/data/recruitmentData';
import { useRecruitmentTheme } from '@/hooks/useRecruitmentTheme';
import {
  Briefcase,
  Users,
  Calendar,
  Send,
  UserCheck,
  Clock,
  TrendingUp,
  Award,
} from 'lucide-react';

export function RecruitmentDashboardTab() {
  const theme = useRecruitmentTheme();

  const cards = [
    { title: 'Active Vacancies',       value: kpiMetrics.activeVacancies,          icon: Briefcase,  change: '+2 this month' },
    { title: 'Total Candidates',        value: kpiMetrics.totalCandidates,           icon: Users,      change: '+18% vs last month' },
    { title: 'Interviews Today',        value: kpiMetrics.interviewsToday,           icon: Calendar,   change: 'Scheduled' },
    { title: 'Offers Sent',             value: kpiMetrics.offersSent,                icon: Send,       change: '2 pending sign' },
    { title: 'Hires This Quarter',      value: kpiMetrics.hires,                     icon: UserCheck,  change: '92% target met' },
    { title: 'Time-to-Hire (Avg)',      value: `${kpiMetrics.timeToHireDays} Days`,  icon: Clock,      change: '-4 days faster' },
    { title: 'Applications this Month', value: kpiMetrics.applicationsThisMonth,     icon: TrendingUp, change: '+24 new today' },
  ];

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
        {cards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <div
              key={idx}
              className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-md p-4 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  {card.title}
                </span>
                <div
                  className="p-2 rounded-lg border"
                  style={{ backgroundColor: theme.primaryAlpha12, borderColor: theme.primaryAlpha20, color: theme.primary }}
                >
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white tracking-tight">{card.value}</p>
                <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-1 font-medium">{card.change}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Analytics Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Applications per Vacancy Bar Chart */}
        <div className="lg:col-span-2 bg-white/80 dark:bg-gray-800/80 backdrop-blur-md p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-base font-bold text-gray-900 dark:text-white">Applications per Vacancy</h3>
              <p className="text-xs text-gray-500">Distribution of total applicant volume by active &amp; recent job openings</p>
            </div>
            <span
              className="px-3 py-1 text-xs font-semibold rounded-full border"
              style={theme.styles.badge}
            >
              Live Feed
            </span>
          </div>

          <div className="space-y-4">
            {kpiMetrics.applicationsPerVacancy.map((item, index) => {
              const max = 80;
              const percentage = Math.round((item.count / max) * 100);
              return (
                <div key={index} className="space-y-1.5">
                  <div className="flex justify-between text-xs font-medium">
                    <span className="text-gray-700 dark:text-gray-300 font-semibold">{item.vacancy}</span>
                    <span className="font-bold" style={{ color: theme.primary }}>{item.count} applicants</span>
                  </div>
                  <div className="w-full bg-gray-100 dark:bg-gray-700 h-3 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{ width: `${percentage}%`, backgroundColor: theme.primary }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Source of Applicants */}
        <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-md p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
          <div className="mb-6">
            <h3 className="text-base font-bold text-gray-900 dark:text-white">Source of Applicants</h3>
            <p className="text-xs text-gray-500">Channels yielding highest candidate conversion</p>
          </div>
          <div className="space-y-4">
            {kpiMetrics.sources.map((src, i) => (
              <div key={i} className="flex items-center justify-between p-2.5 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                <div className="flex items-center gap-3">
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: theme.primary, opacity: 1 - i * 0.18 }}
                  />
                  <span className="text-xs font-semibold text-gray-700 dark:text-gray-200">{src.name}</span>
                </div>
                <div className="text-right">
                  <span className="text-xs font-bold text-gray-900 dark:text-white">{src.count}</span>
                  <span className="text-[11px] text-gray-400 ml-1.5 font-medium">({src.percentage}%)</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Hiring Funnel */}
      <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-md p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-base font-bold text-gray-900 dark:text-white">Recruitment Hiring Funnel</h3>
            <p className="text-xs text-gray-500">Candidate drop-off rates across stages from application to final offer acceptance</p>
          </div>
          <div className="flex items-center gap-2 text-xs font-semibold text-gray-500">
            <Award className="w-4 h-4" style={{ color: theme.primary }} />
            <span>Overall Conversion Rate: 3.4%</span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-6 gap-3">
          {kpiMetrics.hiringFunnel.map((stage, idx) => (
            <div
              key={idx}
              className="relative p-4 rounded-xl text-center space-y-1"
              style={{ backgroundColor: theme.primaryAlpha12, border: `1px solid ${theme.primaryAlpha20}` }}
            >
              <span
                className="text-xs font-semibold uppercase tracking-wider"
                style={{ color: theme.primary }}
              >
                {stage.stage}
              </span>
              <p className="text-2xl font-extrabold text-gray-900 dark:text-white">{stage.count}</p>
              <span
                className="inline-block px-2 py-0.5 rounded text-[11px] font-bold"
                style={theme.styles.badge}
              >
                {stage.percentage}%
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
