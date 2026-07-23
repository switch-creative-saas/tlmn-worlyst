import { GlassCard } from '@/components/glass/GlassCard';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { TrendingUp, AlertTriangle } from 'lucide-react';
import { sampleLogframes } from '@/data/ngo/logframes';
import { sampleActivityUpdates } from '@/data/ngo/activities';

export default function ExecutivePerformanceDashboard() {
  const totalBudget = sampleLogframes.reduce((sum, p) => sum + p.budget, 0);
  const portfolioProgress = Math.round(
    sampleLogframes.reduce((sum, p) => sum + p.overallProgress, 0) / sampleLogframes.length
  );

  const quarterlyData = [
    { quarter: 'Q1', progress: 35, activities: 45, budget: 125000 },
    { quarter: 'Q2', progress: 52, activities: 68, budget: 185000 },
    { quarter: 'Q3', progress: 68, activities: 92, budget: 220000 },
    { quarter: 'Q4', progress: 75, activities: 105, budget: 250000 },
  ];

  const atRiskPrograms = sampleLogframes.filter((p) => p.overallProgress < 50);

  return (
    <div className="min-h-screen space-y-6 p-6">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-3xl font-bold">Executive Dashboard</h1>
        <p className="text-muted-foreground">Portfolio overview and strategic performance indicators</p>
      </div>

      {/* Executive KPIs */}
      <div className="grid gap-4 md:grid-cols-4">
        <GlassCard padding="md">
          <div className="space-y-2">
            <p className="text-sm text-muted-foreground flex items-center gap-1">
              <TrendingUp className="h-4 w-4" /> Portfolio Progress
            </p>
            <p className="text-3xl font-bold">{portfolioProgress}%</p>
            <Progress value={portfolioProgress} className="h-2 mt-2" />
          </div>
        </GlassCard>
        <GlassCard padding="md">
          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">Active Programs</p>
            <p className="text-2xl font-bold">{sampleLogframes.length}</p>
          </div>
        </GlassCard>
        <GlassCard padding="md">
          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">Total Budget</p>
            <p className="text-2xl font-bold">${(totalBudget / 1000000).toFixed(1)}M</p>
          </div>
        </GlassCard>
        <GlassCard padding="md">
          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">At-Risk Programs</p>
            <p className="text-2xl font-bold text-red-600 dark:text-red-400">{atRiskPrograms.length}</p>
          </div>
        </GlassCard>
      </div>

      {/* Program Overview Cards */}
      <GlassCard padding="lg" className="space-y-4">
        <h2 className="text-xl font-semibold">Program Portfolio</h2>
        <div className="grid gap-4 md:grid-cols-2">
          {sampleLogframes.map((program) => {
            const riskLevel = program.overallProgress < 30 ? 'High' : program.overallProgress < 60 ? 'Medium' : 'Low';
            const riskColor = {
              High: 'bg-red-500/20 text-red-700 dark:text-red-200',
              Medium: 'bg-yellow-500/20 text-yellow-700 dark:text-yellow-200',
              Low: 'bg-green-500/20 text-green-700 dark:text-green-200',
            }[riskLevel];

            return (
              <div key={program.id} className="rounded-lg bg-white/5 p-4 space-y-3">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-medium">{program.name}</p>
                    <p className="text-xs text-muted-foreground">{program.donor}</p>
                  </div>
                  <Badge variant="secondary" className={riskColor}>
                    {riskLevel} Risk
                  </Badge>
                </div>
                <div className="grid gap-2 text-sm">
                  <div>
                    <p className="text-muted-foreground text-xs">Progress</p>
                    <p className="font-bold">{program.overallProgress}%</p>
                    <Progress value={program.overallProgress} className="h-2 mt-1" />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <p className="text-muted-foreground text-xs">Budget</p>
                      <p className="font-bold text-sm">${(program.budget / 1000).toFixed(0)}K</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground text-xs">Activities</p>
                      <p className="font-bold text-sm">{program.outcomes.length * 2}</p>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </GlassCard>

      {/* Quarterly Trends */}
      <div className="grid gap-4 md:grid-cols-2">
        <GlassCard padding="lg" className="space-y-4">
          <h2 className="text-xl font-semibold">Progress Trend</h2>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={quarterlyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
              <XAxis dataKey="quarter" tick={{ fontSize: 12 }} stroke="rgba(255,255,255,0.5)" />
              <YAxis tick={{ fontSize: 12 }} stroke="rgba(255,255,255,0.5)" />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'rgba(0,0,0,0.8)',
                  border: '1px solid rgba(255,255,255,0.2)',
                }}
              />
              <Legend />
              <Line
                type="monotone"
                dataKey="progress"
                stroke="#8b5cf6"
                strokeWidth={2}
                dot={{ fill: '#8b5cf6' }}
              />
            </LineChart>
          </ResponsiveContainer>
        </GlassCard>

        <GlassCard padding="lg" className="space-y-4">
          <h2 className="text-xl font-semibold">Activity Delivery</h2>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={quarterlyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
              <XAxis dataKey="quarter" tick={{ fontSize: 12 }} stroke="rgba(255,255,255,0.5)" />
              <YAxis tick={{ fontSize: 12 }} stroke="rgba(255,255,255,0.5)" />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'rgba(0,0,0,0.8)',
                  border: '1px solid rgba(255,255,255,0.2)',
                }}
              />
              <Bar dataKey="activities" fill="#3b82f6" />
            </BarChart>
          </ResponsiveContainer>
        </GlassCard>
      </div>

      {/* At-Risk Programs Alert */}
      {atRiskPrograms.length > 0 && (
        <GlassCard padding="lg" className="space-y-4 border-l-4 border-red-500">
          <h2 className="text-xl font-semibold flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-red-500" />
            Programs Requiring Attention
          </h2>
          <div className="space-y-3">
            {atRiskPrograms.map((program) => (
              <div key={program.id} className="rounded-lg bg-red-500/10 p-4">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <p className="font-medium">{program.name}</p>
                    <p className="text-xs text-muted-foreground">Progress: {program.overallProgress}%</p>
                  </div>
                  <Badge variant="destructive">Action Required</Badge>
                </div>
                <p className="text-sm text-red-700 dark:text-red-200">
                  Below target progress. Recommend immediate intervention and resource review.
                </p>
              </div>
            ))}
          </div>
        </GlassCard>
      )}

      {/* Performance Scorecard */}
      <GlassCard padding="lg" className="space-y-4">
        <h2 className="text-xl font-semibold">Performance Scorecard</h2>
        <div className="space-y-4">
          {[
            { metric: 'Overall Portfolio Progress', value: portfolioProgress, target: 80 },
            { metric: 'Activity Completion Rate', value: 65, target: 75 },
            { metric: 'Budget Utilization', value: 72, target: 85 },
            { metric: 'Evidence Verification Rate', value: 88, target: 90 },
          ].map((item, idx) => (
            <div key={idx} className="rounded-lg bg-white/5 p-4">
              <div className="flex items-center justify-between mb-2">
                <p className="font-medium">{item.metric}</p>
                <div className="text-right">
                  <p className="font-bold">{item.value}%</p>
                  <p className="text-xs text-muted-foreground">Target: {item.target}%</p>
                </div>
              </div>
              <Progress value={item.value} className="h-2" />
            </div>
          ))}
        </div>
      </GlassCard>
    </div>
  );
}
