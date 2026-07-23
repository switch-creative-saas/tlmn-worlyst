import { GlassCard } from '@/components/glass/GlassCard';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Calendar, FileText, User, AlertCircle, CheckCircle2, Clock, ChevronRight } from 'lucide-react';
import { type ActivityUpdate } from '@/types/performance';

interface ActivityCardProps {
  activity: ActivityUpdate;
  onViewDetails?: (activityId: string) => void;
  onUpdateProgress?: (activityId: string) => void;
}

const STATUS_COLORS = {
  'Not Started': 'bg-gray-500/20 text-gray-700 dark:text-gray-200',
  'In Progress': 'bg-blue-500/20 text-blue-700 dark:text-blue-200',
  'Completed': 'bg-green-500/20 text-green-700 dark:text-green-200',
  'On Hold': 'bg-yellow-500/20 text-yellow-700 dark:text-yellow-200',
  'Cancelled': 'bg-red-500/20 text-red-700 dark:text-red-200',
};

const APPROVAL_COLORS = {
  'Pending': 'bg-yellow-500/20 text-yellow-700 dark:text-yellow-200',
  'Approved': 'bg-green-500/20 text-green-700 dark:text-green-200',
  'Rejected': 'bg-red-500/20 text-red-700 dark:text-red-200',
  'Needs Revision': 'bg-orange-500/20 text-orange-700 dark:text-orange-200',
};

export default function ActivityCard({
  activity,
  onViewDetails,
  onUpdateProgress,
}: ActivityCardProps) {
  const statusColor = STATUS_COLORS[activity.status];
  const approvalColor = APPROVAL_COLORS[activity.approvalStatus];
  const hasEvidence = activity.evidence.length > 0;
  const unverifiedEvidence = activity.evidence.filter((e) => !e.verified).length;

  return (
    <GlassCard hoverable className="space-y-4 transition-all">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1">
          <h3 className="font-semibold line-clamp-2">Activity #{activity.id}</h3>
          <p className="mt-1 text-xs text-muted-foreground">Updated {activity.updatedDate}</p>
        </div>
        <div className="flex flex-col gap-1 text-right">
          <Badge variant="secondary" className={statusColor}>
            {activity.status}
          </Badge>
          <Badge variant="secondary" className={approvalColor}>
            {activity.approvalStatus}
          </Badge>
        </div>
      </div>

      {/* Progress */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-muted-foreground">Progress</span>
          <span className="text-sm font-semibold">{activity.progress}%</span>
        </div>
        <Progress value={activity.progress} className="h-2" />
      </div>

      {/* Notes */}
      {activity.notes && (
        <div className="rounded-lg bg-white/5 p-3">
          <p className="text-sm line-clamp-2">{activity.notes}</p>
        </div>
      )}

      {/* Details Grid */}
      <div className="grid gap-3 text-sm">
        <div className="flex items-center gap-2">
          <User className="h-4 w-4 text-muted-foreground flex-shrink-0" />
          <span className="truncate text-muted-foreground">Updated by {activity.updatedBy}</span>
        </div>

        <div className="flex items-center gap-2">
          <FileText className="h-4 w-4 text-muted-foreground flex-shrink-0" />
          <span className="text-muted-foreground">
            {hasEvidence ? `${activity.evidence.length} evidence files` : 'No evidence'}
          </span>
          {unverifiedEvidence > 0 && (
            <Badge variant="outline" className="text-yellow-600 dark:text-yellow-400">
              {unverifiedEvidence} pending
            </Badge>
          )}
        </div>
      </div>

      {/* Alerts */}
      {activity.approvalStatus === 'Needs Revision' && activity.rejectionReason && (
        <div className="rounded-lg bg-red-500/10 p-3 flex gap-2">
          <AlertCircle className="h-4 w-4 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-xs font-medium text-red-700 dark:text-red-200">Revision Needed</p>
            <p className="text-xs text-red-600 dark:text-red-300 mt-0.5">{activity.rejectionReason}</p>
          </div>
        </div>
      )}

      {activity.approvalStatus === 'Approved' && (
        <div className="rounded-lg bg-green-500/10 p-3 flex gap-2">
          <CheckCircle2 className="h-4 w-4 text-green-600 dark:text-green-400 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-xs font-medium text-green-700 dark:text-green-200">Approved</p>
            <p className="text-xs text-green-600 dark:text-green-300 mt-0.5">
              by {activity.approvedBy} on {activity.approvedDate}
            </p>
          </div>
        </div>
      )}

      {/* Comments Count */}
      {activity.comments.length > 0 && (
        <div className="rounded-lg bg-blue-500/10 p-3 flex gap-2">
          <Clock className="h-4 w-4 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
          <p className="text-xs text-blue-700 dark:text-blue-200">
            {activity.comments.length} {activity.comments.length === 1 ? 'comment' : 'comments'}
          </p>
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-2 pt-2">
        <Button
          variant="outline"
          size="sm"
          onClick={() => onViewDetails?.(activity.activityId)}
          className="flex-1 gap-2"
        >
          View Details
          <ChevronRight className="h-4 w-4" />
        </Button>
        {activity.status !== 'Completed' && activity.approvalStatus !== 'Rejected' && (
          <Button
            size="sm"
            onClick={() => onUpdateProgress?.(activity.activityId)}
            className="flex-1"
          >
            Update Progress
          </Button>
        )}
      </div>
    </GlassCard>
  );
}
