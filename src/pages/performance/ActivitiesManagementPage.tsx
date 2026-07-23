import { useState } from 'react';
import { Plus, Search, Filter } from 'lucide-react';
import { GlassCard } from '@/components/glass/GlassCard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import ActivityCard from '@/components/performance/ActivityCard';
import ActivityDetailModal from '@/components/performance/ActivityDetailModal';
import { sampleActivityUpdates } from '@/data/ngo/activities';
import { type ActivityUpdate } from '@/types/performance';

export default function ActivitiesManagementPage() {
  const [selectedActivity, setSelectedActivity] = useState<ActivityUpdate | undefined>();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string | null>(null);

  const filteredActivities = sampleActivityUpdates.filter((activity) => {
    const matchesSearch =
      activity.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      activity.activityId.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = !statusFilter || activity.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="min-h-screen space-y-6 p-6">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-3xl font-bold">Activity Management</h1>
        <p className="text-muted-foreground">
          Track and manage program activities, upload evidence, and approve progress updates
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <GlassCard padding="md">
          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">Total Activities</p>
            <p className="text-2xl font-bold">{sampleActivityUpdates.length}</p>
          </div>
        </GlassCard>
        <GlassCard padding="md">
          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">In Progress</p>
            <p className="text-2xl font-bold">
              {sampleActivityUpdates.filter((a) => a.status === 'In Progress').length}
            </p>
          </div>
        </GlassCard>
        <GlassCard padding="md">
          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">Pending Approval</p>
            <p className="text-2xl font-bold">
              {sampleActivityUpdates.filter((a) => a.approvalStatus === 'Pending').length}
            </p>
          </div>
        </GlassCard>
        <GlassCard padding="md">
          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">Avg Progress</p>
            <p className="text-2xl font-bold">
              {Math.round(
                sampleActivityUpdates.reduce((sum, a) => sum + a.progress, 0) /
                  sampleActivityUpdates.length
              )}
              %
            </p>
          </div>
        </GlassCard>
      </div>

      {/* Filters and Search */}
      <GlassCard padding="md" className="space-y-4">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search activities..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" className="gap-2">
              <Filter className="h-4 w-4" />
              Filters
            </Button>
            <Button size="sm" className="gap-2">
              <Plus className="h-4 w-4" />
              New Activity
            </Button>
          </div>
        </div>

        {/* Status Filter */}
        <div className="flex gap-2 flex-wrap">
          <Button
            variant={statusFilter === null ? 'default' : 'outline'}
            size="sm"
            onClick={() => setStatusFilter(null)}
          >
            All Activities
          </Button>
          {['Not Started', 'In Progress', 'Completed', 'On Hold'].map((status) => (
            <Button
              key={status}
              variant={statusFilter === status ? 'default' : 'outline'}
              size="sm"
              onClick={() => setStatusFilter(status)}
            >
              {status}
            </Button>
          ))}
        </div>
      </GlassCard>

      {/* Activities List */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filteredActivities.map((activity) => (
          <ActivityCard
            key={activity.id}
            activity={activity}
            onViewDetails={() => setSelectedActivity(activity)}
            onUpdateProgress={(activityId) => {
              console.log('Update progress for:', activityId);
            }}
          />
        ))}
      </div>

      {filteredActivities.length === 0 && (
        <GlassCard padding="lg" className="text-center py-12">
          <p className="text-muted-foreground">No activities found matching your search</p>
        </GlassCard>
      )}

      {/* Detail Modal */}
      <ActivityDetailModal
        isOpen={selectedActivity !== undefined}
        activity={selectedActivity}
        onClose={() => setSelectedActivity(undefined)}
      />
    </div>
  );
}
