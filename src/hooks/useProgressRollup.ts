import { useMemo } from 'react';
import { type ProgramLogframe, type ProgressRollup } from '@/types/performance';

export function useProgressRollup(logframe: ProgramLogframe): ProgressRollup {
  return useMemo(() => {
    if (!logframe.outcomes || logframe.outcomes.length === 0) {
      return {
        activityProgress: 0,
        outputProgress: 0,
        outcomeProgress: 0,
        logframeProgress: 0,
      };
    }

    // Calculate activity progress (average of all activities)
    const allActivities = logframe.outcomes.flatMap((o) =>
      o.outputs.flatMap((op) => op.activities)
    );
    const activityProgress =
      allActivities.length > 0
        ? allActivities.reduce((sum, a) => sum + (a.progress || 0), 0) / allActivities.length
        : 0;

    // Calculate output progress (average of outputs within each outcome)
    const allOutputs = logframe.outcomes.flatMap((o) => o.outputs);
    const outputProgress =
      allOutputs.length > 0
        ? allOutputs.reduce((sum, o) => sum + (o.progress || 0), 0) / allOutputs.length
        : 0;

    // Calculate outcome progress (average of outcomes)
    const outcomeProgress =
      logframe.outcomes.length > 0
        ? logframe.outcomes.reduce((sum, o) => sum + (o.progress || 0), 0) /
          logframe.outcomes.length
        : 0;

    // Overall logframe progress (weighted average)
    const logframeProgress = (activityProgress * 0.4 + outputProgress * 0.3 + outcomeProgress * 0.3);

    return {
      activityProgress: Math.round(activityProgress),
      outputProgress: Math.round(outputProgress),
      outcomeProgress: Math.round(outcomeProgress),
      logframeProgress: Math.round(logframeProgress),
    };
  }, [logframe]);
}

export function useActivityProgress(activities: any[]) {
  return useMemo(() => {
    if (!activities || activities.length === 0) return 0;
    return Math.round(
      activities.reduce((sum, a) => sum + (a.progress || 0), 0) / activities.length
    );
  }, [activities]);
}

export function useGoalProgress(goals: any[]) {
  return useMemo(() => {
    if (!goals || goals.length === 0) return 0;
    return Math.round(
      goals.reduce((sum, g) => sum + (g.progress || 0), 0) / goals.length
    );
  }, [goals]);
}
