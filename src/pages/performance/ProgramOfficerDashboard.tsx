import { GlassCard } from '@/components/glass/GlassCard';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { AlertCircle, CheckCircle2, Clock, TrendingUp } from 'lucide-react';
import { sampleActivityUpdates } from '@/data/ngo/activities';
import { samplePerformanceGoals } from '@/data/performance/goals';
import { sampleLogframes } from '@/data/ngo/logframes';

export default function ProgramOfficerDashboard() {
  const myActivities = sampleActivityUpdates.slice(0, 3);
  const inProgressCount = myActivities.filter((a) => a.status === 'In Progress').length;
  const completedCount = myActivities.filter((a) => a.status === 'Completed').length;
  const myGoals = samplePerformanceGoals.slice(0, 3);
  const avgGoalProgress = Math.round(myGoals.reduce((sum, g) => sum + g.progress, 0) / myGoals.length);

  return (
    <div className="min-h-screen space-y-6 p-6">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-3xl font-bold">My Dashboard</h1>
        <p className="text-muted-foreground">Track your activities, goals, and upcoming deadlines</p>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <GlassCard padding="md">
          <div className="space-y-2">
            <p className="text-sm text-muted-foreground flex items-center gap-1">
              <TrendingUp className="h-4 w-4" /> Active Activities
            </p>
            <p className="text-2xl font-bold">{inProgressCount}</p>
          </div>
        </GlassCard>
        <GlassCard padding="md">
          <div className="space-y-2">
            <p className="text-sm text-muted-foreground flex items-center gap-1">
              <CheckCircle2 className="h-4 w-4" /> Completed
            </p>
            <p className="text-2xl font-bold">{completedCount}</p>
          </div>
        </GlassCard>
        <GlassCard padding="md">
          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">Performance Goals</p>
            <p className="text-2xl font-bold">{myGoals.length}</p>
          </div>
        </GlassCard>
        <GlassCard padding="md">
          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">Goal Progress</p>
            <p className="text-2xl font-bold">{avgGoalProgress}%</p>
          </div>
        </GlassCard>
      </div>

      {/* My Program */}
      <GlassCard padding="lg" className="space-y-4">
        <h2 className="text-xl font-semibold">My Program</h2>
        <div className="grid gap-4 md:grid-cols-2">
          {sampleLogframes.slice(0, 2).map((program) => (
            <div key={program.id} className="rounded-lg bg-white/5 p-4 space-y-3">
              <div>
                <p className="font-medium">{program.name}</p>
                <p className="text-xs text-muted-foreground mt-1">{program.donor}</p>
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Progress</span>
                  <span className="font-medium">{program.overallProgress}%</span>
                </div>
                <Progress value={program.overallProgress} className="h-2" />
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div>
                  <p className="text-muted-foreground">Budget</p>
                  <p className="font-medium">${program.budget.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Status</p>
                  <Badge variant="secondary" className="text-xs mt-1">
                    {program.status}
                  </Badge>
                </div>
              </div>
            </div>
          ))}
        </div>
      </GlassCard>

      {/* My Activities */}
      <GlassCard padding="lg" className="space-y-4">
        <h2 className="text-xl font-semibold">My Activities</h2>
        <div className="space-y-3">
          {myActivities.map((activity) => (
            <div key={activity.id} className="rounded-lg bg-white/5 p-4 space-y-3">
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-medium">Activity {activity.id}</p>
                  <p className="text-xs text-muted-foreground mt-1">{activity.notes?.slice(0, 50)}</p>
                </div>
                <Badge variant="secondary">{activity.status}</Badge>
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Progress</span>
                  <span className="font-medium">{activity.progress}%</span>
                </div>
                <Progress value={activity.progress} className="h-2" />
              </div>
              <div className="flex items-center gap-4 text-xs text-muted-foreground">
                {activity.evidence.length > 0 && (
                  <span>📄 {activity.evidence.length} evidence files</span>
                )}
                {activity.approvalStatus === 'Pending' && (
                  <span className="flex items-center gap-1">
                    <Clock className="h-3 w-3" /> Awaiting approval
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </GlassCard>

      {/* Performance Goals */}
      <GlassCard padding="lg" className="space-y-4">
        <h2 className="text-xl font-semibold">Performance Goals</h2>
        <div className="space-y-3">
          {myGoals.map((goal) => (
            <div key={goal.id} className="rounded-lg bg-white/5 p-4 space-y-3">
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-medium">{goal.title}</p>
                  <p className="text-xs text-muted-foreground mt-1">{goal.description}</p>
                </div>
                <Badge variant="secondary">{goal.status}</Badge>
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Progress</span>
                  <span className="font-medium">{goal.progress}%</span>
                </div>
                <Progress value={goal.progress} className="h-2" />
              </div>
              {goal.supervisorFeedback && (
                <div className="rounded bg-blue-500/10 p-2 text-xs">
                  <p className="font-medium text-blue-700 dark:text-blue-200">Supervisor Feedback</p>
                  <p className="text-blue-600 dark:text-blue-300 mt-1">{goal.supervisorFeedback}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      </GlassCard>

      {/* Upcoming Deadlines */}
      <GlassCard padding="lg" className="space-y-4">
        <h2 className="text-xl font-semibold flex items-center gap-2">
          <AlertCircle className="h-5 w-5 text-yellow-500" />
          Upcoming Deadlines
        </h2>
        <div className="space-y-2 text-sm">
          {[
            { name: 'Activity Assessment Due', date: 'Aug 15, 2024', days: 3 },
            { name: 'Quarterly Report', date: 'Sep 30, 2024', days: 38 },
            { name: 'Evidence Submission', date: 'Aug 25, 2024', days: 13 },
          ].map((deadline, idx) => (
            <div key={idx} className="flex items-center justify-between rounded-lg bg-white/5 p-3">
              <div>
                <p className="font-medium">{deadline.name}</p>
                <p className="text-xs text-muted-foreground">{deadline.date}</p>
              </div>
              <span className="font-medium text-amber-600 dark:text-amber-400">
                {deadline.days} days
              </span>
            </div>
          ))}
        </div>
      </GlassCard>
    </div>
  );
}
