import { motion, AnimatePresence } from 'framer-motion';
import { X, Download, ExternalLink, CheckCircle2, Clock, AlertCircle } from 'lucide-react';
import { GlassPanel } from '@/components/glass/GlassPanel';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { type ActivityUpdate } from '@/types/performance';

interface ActivityDetailModalProps {
  isOpen: boolean;
  activity?: ActivityUpdate;
  onClose: () => void;
}

export default function ActivityDetailModal({
  isOpen,
  activity,
  onClose,
}: ActivityDetailModalProps) {
  if (!activity || !isOpen) return null;

  const STATUS_COLORS = {
    'Not Started': 'bg-gray-500/20 text-gray-700 dark:text-gray-200',
    'In Progress': 'bg-blue-500/20 text-blue-700 dark:text-blue-200',
    'Completed': 'bg-green-500/20 text-green-700 dark:text-green-200',
    'On Hold': 'bg-yellow-500/20 text-yellow-700 dark:text-yellow-200',
    'Cancelled': 'bg-red-500/20 text-red-700 dark:text-red-200',
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="w-full max-w-3xl max-h-[90vh]"
        >
          <GlassPanel className="h-full flex flex-col">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-white/10 p-6">
              <div>
                <h2 className="text-2xl font-bold">Activity Details</h2>
                <p className="mt-1 text-sm text-muted-foreground">ID: {activity.id}</p>
              </div>
              <button
                onClick={onClose}
                className="rounded-lg p-2 hover:bg-white/10 transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Content */}
            <ScrollArea className="flex-1">
              <div className="p-6 space-y-6">
                {/* Status and Progress */}
                <div className="grid gap-4 md:grid-cols-2">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground mb-2">Status</p>
                    <Badge className={STATUS_COLORS[activity.status]}>
                      {activity.status}
                    </Badge>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-muted-foreground mb-2">Progress</p>
                    <div className="flex items-center gap-2">
                      <span className="text-2xl font-bold">{activity.progress}%</span>
                      <span className="text-muted-foreground">complete</span>
                    </div>
                  </div>
                </div>

                {/* Tabs */}
                <Tabs defaultValue="overview" className="space-y-4">
                  <TabsList className="grid w-full grid-cols-4">
                    <TabsTrigger value="overview">Overview</TabsTrigger>
                    <TabsTrigger value="evidence" badge={activity.evidence.length}>
                      Evidence
                    </TabsTrigger>
                    <TabsTrigger value="comments" badge={activity.comments.length}>
                      Comments
                    </TabsTrigger>
                    <TabsTrigger value="history">History</TabsTrigger>
                  </TabsList>

                  {/* Overview Tab */}
                  <TabsContent value="overview" className="space-y-4">
                    <div className="space-y-4">
                      <div className="rounded-lg bg-white/5 p-4 space-y-2">
                        <p className="text-sm font-medium text-muted-foreground">Notes</p>
                        <p className="text-sm">{activity.notes || 'No notes provided'}</p>
                      </div>

                      <div className="grid gap-4 md:grid-cols-2">
                        <div className="rounded-lg bg-white/5 p-4">
                          <p className="text-sm font-medium text-muted-foreground mb-1">Updated By</p>
                          <p className="text-sm font-medium">{activity.updatedBy}</p>
                        </div>
                        <div className="rounded-lg bg-white/5 p-4">
                          <p className="text-sm font-medium text-muted-foreground mb-1">Updated Date</p>
                          <p className="text-sm font-medium">{activity.updatedDate}</p>
                        </div>
                      </div>

                      {activity.approvalStatus === 'Approved' && (
                        <div className="rounded-lg bg-green-500/10 p-4 flex gap-3">
                          <CheckCircle2 className="h-5 w-5 text-green-600 dark:text-green-400 flex-shrink-0 mt-0.5" />
                          <div>
                            <p className="text-sm font-medium text-green-700 dark:text-green-200">Approved</p>
                            <p className="text-xs text-green-600 dark:text-green-300 mt-1">
                              by {activity.approvedBy} on {activity.approvedDate}
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                  </TabsContent>

                  {/* Evidence Tab */}
                  <TabsContent value="evidence" className="space-y-3">
                    {activity.evidence.length === 0 ? (
                      <div className="rounded-lg bg-white/5 p-8 text-center">
                        <p className="text-muted-foreground">No evidence files uploaded</p>
                      </div>
                    ) : (
                      activity.evidence.map((evidence) => (
                        <div
                          key={evidence.id}
                          className="rounded-lg bg-white/5 p-4 flex items-start justify-between"
                        >
                          <div>
                            <p className="font-medium text-sm">{evidence.fileName}</p>
                            <p className="text-xs text-muted-foreground mt-1">
                              {evidence.type} • {evidence.fileSizeKB} KB
                            </p>
                            {evidence.description && (
                              <p className="text-xs mt-2">{evidence.description}</p>
                            )}
                            {evidence.verified && (
                              <div className="flex items-center gap-1 mt-2 text-xs text-green-600 dark:text-green-400">
                                <CheckCircle2 className="h-3 w-3" />
                                <span>Verified by {evidence.verifiedBy}</span>
                              </div>
                            )}
                          </div>
                          <Button size="sm" variant="ghost">
                            <Download className="h-4 w-4" />
                          </Button>
                        </div>
                      ))
                    )}
                  </TabsContent>

                  {/* Comments Tab */}
                  <TabsContent value="comments" className="space-y-3">
                    {activity.comments.length === 0 ? (
                      <div className="rounded-lg bg-white/5 p-8 text-center">
                        <p className="text-muted-foreground">No comments yet</p>
                      </div>
                    ) : (
                      activity.comments.map((comment) => (
                        <div
                          key={comment.id}
                          className="rounded-lg bg-white/5 p-4 space-y-2"
                        >
                          <div className="flex items-center justify-between">
                            <p className="font-medium text-sm flex items-center gap-2">
                              {comment.author}
                              <Badge variant="outline" className="text-xs">
                                {comment.authorRole}
                              </Badge>
                              {comment.isApprovalComment && (
                                <Badge className="text-xs bg-green-500/20 text-green-700 dark:text-green-200">
                                  Approval
                                </Badge>
                              )}
                            </p>
                            <span className="text-xs text-muted-foreground">
                              {new Date(comment.timestamp).toLocaleDateString()}
                            </span>
                          </div>
                          <p className="text-sm">{comment.text}</p>
                        </div>
                      ))
                    )}
                  </TabsContent>

                  {/* History Tab */}
                  <TabsContent value="history" className="space-y-3">
                    <div className="rounded-lg bg-white/5 p-4 space-y-2">
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm">Last updated on {activity.updatedDate}</span>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        Current progress: {activity.progress}%
                      </p>
                    </div>
                  </TabsContent>
                </Tabs>
              </div>
            </ScrollArea>

            {/* Footer */}
            <div className="border-t border-white/10 px-6 py-4 flex gap-2 justify-end">
              <Button variant="outline" onClick={onClose}>
                Close
              </Button>
              <Button>
                Update Activity
                <ExternalLink className="h-4 w-4 ml-2" />
              </Button>
            </div>
          </GlassPanel>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
