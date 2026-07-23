import { GlassCard } from '@/components/glass/GlassCard';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { sampleActivityUpdates } from '@/data/ngo/activities';
import { samplePerformanceGoals } from '@/data/performance/goals';
import { sampleLogframes } from '@/data/ngo/logframes';

export default function HRPerformanceDashboard() {
  const completionData = [
    { name: 'Not Started', value: 20, color: '#8b5cf6' },
    { name: 'In Progress', value: 45, color: '#3b82f6' },
    { name: 'Completed', value: 35, color: '#10b981' },
  ];

  const officerPerformance = [
    { name: 'Sarah Johnson', completion: 85, activities: 12 },
    { name: 'Michael Chen', completion: 72, activities: 15 },
    { name: 'Maria Santos', completion: 90, activities: 10 },
    { name: 'David Okafor', completion: 65, activities: 14 },
  ];

  const totalActivities = sampleActivityUpdates.length;
  const completedActivities = sampleActivityUpdates.filter((a) => a.status === 'Completed').length;
  const overdueActivities = sampleActivityUpdates.filter((a) => a.status === 'In Progress').length;

  return (
    <div className="min-h-screen space-y-6 p-6">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-3xl font-bold">Performance Analytics</h1>
        <p className="text-muted-foreground">Organization-wide performance metrics and analytics</p>
      </div>

      {/* Key Metrics */}
      <div className="grid gap-4 md:grid-cols-4">
        <GlassCard padding="md">
          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">Total Activities</p>
            <p className="text-2xl font-bold">{totalActivities}</p>
            <p className="text-xs text-green-600 dark:text-green-400">
              {((completedActivities / totalActivities) * 100).toFixed(0)}% completed
            </p>
          </div>
        </GlassCard>
        <GlassCard padding="md">
          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">Completed This Month</p>
            <p className="text-2xl font-bold">{completedActivities}</p>
          </div>
        </GlassCard>
        <GlassCard padding="md">
          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">Avg Completion Rate</p>
            <p className="text-2xl font-bold">
              {Math.round(sampleActivityUpdates.reduce((sum, a) => sum + a.progress, 0) / totalActivities)}%
            </p>
          </div>
        </GlassCard>
        <GlassCard padding="md">
          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">In Progress</p>
            <p className="text-2xl font-bold">{overdueActivities}</p>
          </div>
        </GlassCard>
      </div>

      {/* Activity Status */}
      <div className="grid gap-4 md:grid-cols-2">
        <GlassCard padding="lg" className="space-y-4">
          <h2 className="text-xl font-semibold">Activity Status Distribution</h2>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={completionData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, value }) => `${name} (${value}%)`}
                outerRadius={100}
                fill="#8884d8"
                dataKey="value"
              >
                {completionData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </GlassCard>

        <GlassCard padding="lg" className="space-y-4">
          <h2 className="text-xl font-semibold">Officer Performance</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={officerPerformance}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} stroke="rgba(255,255,255,0.5)" />
              <YAxis tick={{ fontSize: 12 }} stroke="rgba(255,255,255,0.5)" />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'rgba(0,0,0,0.8)',
                  border: '1px solid rgba(255,255,255,0.2)',
                }}
              />
              <Bar dataKey="completion" fill="#8b5cf6" />
            </BarChart>
          </ResponsiveContainer>
        </GlassCard>
      </div>

      {/* Officer Performance Table */}
      <GlassCard padding="lg" className="space-y-4">
        <h2 className="text-xl font-semibold">Officer Performance Details</h2>
        <div className="space-y-3">
          {officerPerformance.map((officer, idx) => (
            <div key={idx} className="rounded-lg bg-white/5 p-4">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <p className="font-medium">{officer.name}</p>
                  <p className="text-xs text-muted-foreground">{officer.activities} activities assigned</p>
                </div>
                <Badge variant="secondary">{officer.completion}%</Badge>
              </div>
              <Progress value={officer.completion} className="h-2" />
            </div>
          ))}
        </div>
      </GlassCard>

      {/* Evidence Status */}
      <div className="grid gap-4 md:grid-cols-2">
        <GlassCard padding="lg" className="space-y-4">
          <h2 className="text-xl font-semibold">Evidence Submission Status</h2>
          <div className="space-y-3">
            {[
              { label: 'Verified Evidence', count: 18, color: 'bg-green-500/20' },
              { label: 'Pending Review', count: 12, color: 'bg-yellow-500/20' },
              { label: 'Rejected', count: 3, color: 'bg-red-500/20' },
            ].map((item, idx) => (
              <div key={idx} className={`rounded-lg ${item.color} p-3`}>
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium">{item.label}</p>
                  <p className="text-2xl font-bold">{item.count}</p>
                </div>
              </div>
            ))}
          </div>
        </GlassCard>

        <GlassCard padding="lg" className="space-y-4">
          <h2 className="text-xl font-semibold">Budget Utilization</h2>
          <div className="space-y-3">
            {sampleLogframes.slice(0, 3).map((program, idx) => (
              <div key={idx} className="rounded-lg bg-white/5 p-4">
                <div className="flex items-center justify-between mb-2">
                  <p className="font-medium text-sm">{program.name.split(' ').slice(0, 2).join(' ')}</p>
                  <span className="text-sm font-bold">65%</span>
                </div>
                <Progress value={65} className="h-2" />
              </div>
            ))}
          </div>
        </GlassCard>
      </div>

      {/* Program Performance */}
      <GlassCard padding="lg" className="space-y-4">
        <h2 className="text-xl font-semibold">Program Performance</h2>
        <div className="grid gap-4">
          {sampleLogframes.map((program) => (
            <div key={program.id} className="rounded-lg bg-white/5 p-4">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <p className="font-medium">{program.name}</p>
                  <p className="text-xs text-muted-foreground">Budget: ${program.budget.toLocaleString()}</p>
                </div>
                <Badge variant="secondary">{program.status}</Badge>
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Overall Progress</span>
                  <span className="font-medium">{program.overallProgress}%</span>
                </div>
                <Progress value={program.overallProgress} className="h-2" />
              </div>
            </div>
          ))}
        </div>
      </GlassCard>
    </div>
  );
}
