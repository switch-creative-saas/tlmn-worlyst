import { useState } from 'react';
import { motion } from 'framer-motion';
import { Upload, Activity, BarChart3, Users, TrendingUp, Settings } from 'lucide-react';
import { GlassCard } from '@/components/glass/GlassCard';
import { Button } from '@/components/ui/button';
import LogframeUploadWizard from '@/components/performance/LogframeUploadWizard';
import { useBrandingStore } from '@/stores/useBrandingStore';
import { sampleLogframes } from '@/data/ngo/logframes';
import { sampleActivityUpdates } from '@/data/ngo/activities';

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 },
};

export default function PerformanceHub() {
  const branding = useBrandingStore((s) => s.branding);
  const [showUploadWizard, setShowUploadWizard] = useState(false);

  const activePrograms = sampleLogframes.filter((lf) => lf.status === 'Active' || lf.status === 'Published');
  const avgProgress = Math.round(
    sampleLogframes.reduce((sum, lf) => sum + lf.overallProgress, 0) / sampleLogframes.length
  );
  const pendingApprovals = sampleActivityUpdates.filter((a) => a.approvalStatus === 'Pending').length;

  const features = [
    {
      id: 'logframes',
      icon: Upload,
      title: 'Upload Logframe',
      description: 'Import program logframes from Excel, Word, or PDF',
      action: () => setShowUploadWizard(true),
    },
    {
      id: 'activities',
      icon: Activity,
      title: 'Manage Activities',
      description: 'Track activities, upload evidence, and get approvals',
      action: () => console.log('Navigate to activities'),
    },
    {
      id: 'goals',
      icon: TrendingUp,
      title: 'Performance Goals',
      description: 'Set and track staff performance goals',
      action: () => console.log('Navigate to goals'),
    },
    {
      id: 'analytics',
      icon: BarChart3,
      title: 'View Analytics',
      description: 'Executive dashboards and performance reports',
      action: () => console.log('Navigate to analytics'),
    },
    {
      id: 'team',
      icon: Users,
      title: 'Team Performance',
      description: 'Monitor team members and their progress',
      action: () => console.log('Navigate to team'),
    },
    {
      id: 'settings',
      icon: Settings,
      title: 'Settings',
      description: 'Configure performance tracking settings',
      action: () => console.log('Navigate to settings'),
    },
  ];

  return (
    <div className="min-h-screen space-y-8 p-6">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="space-y-2">
        <h1 className="text-4xl font-bold">Performance Management</h1>
        <p className="text-lg text-muted-foreground">
          Monitor program progress, track activities, and manage performance across your organization
        </p>
      </motion.div>

      {/* Key Stats */}
      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="grid gap-4 md:grid-cols-4"
      >
        {[
          { label: 'Active Programs', value: activePrograms.length },
          { label: 'Total Activities', value: sampleActivityUpdates.length },
          { label: 'Pending Approvals', value: pendingApprovals },
          { label: 'Avg Progress', value: `${avgProgress}%` },
        ].map((stat, idx) => (
          <motion.div key={idx} variants={item}>
            <GlassCard padding="md">
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">{stat.label}</p>
                <p
                  className="text-3xl font-bold"
                  style={
                    idx === 0
                      ? { color: branding.primaryColor }
                      : {}
                  }
                >
                  {stat.value}
                </p>
              </div>
            </GlassCard>
          </motion.div>
        ))}
      </motion.div>

      {/* Quick Actions */}
      <motion.div variants={container} initial="hidden" animate="show" className="space-y-4">
        <h2 className="text-2xl font-bold">Quick Actions</h2>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => {
            const Icon = feature.icon;
            return (
              <motion.div key={feature.id} variants={item}>
                <GlassCard
                  padding="lg"
                  hoverable
                  onClick={feature.action}
                  className="cursor-pointer h-full flex flex-col space-y-4"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="rounded-lg p-2"
                      style={{
                        backgroundColor: `${branding.primaryColor}20`,
                      }}
                    >
                      <Icon
                        className="h-6 w-6"
                        style={{ color: branding.primaryColor }}
                      />
                    </div>
                    <div>
                      <h3 className="font-semibold">{feature.title}</h3>
                      <p className="text-xs text-muted-foreground">{feature.description}</p>
                    </div>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    className="mt-auto self-start"
                    onClick={(e) => {
                      e.stopPropagation();
                      feature.action();
                    }}
                  >
                    Access
                  </Button>
                </GlassCard>
              </motion.div>
            );
          })}
        </div>
      </motion.div>

      {/* Recent Programs */}
      <motion.div variants={container} initial="hidden" animate="show" className="space-y-4">
        <h2 className="text-2xl font-bold">Recent Programs</h2>
        <div className="grid gap-4">
          {activePrograms.slice(0, 3).map((program) => (
            <motion.div key={program.id} variants={item}>
              <GlassCard padding="md" hoverable className="flex items-center justify-between">
                <div className="space-y-1">
                  <p className="font-semibold">{program.name}</p>
                  <p className="text-xs text-muted-foreground">
                    Donor: {program.donor} • Budget: ${program.budget.toLocaleString()}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold">{program.overallProgress}%</p>
                  <p className="text-xs text-muted-foreground">Progress</p>
                </div>
              </GlassCard>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Upload Wizard Modal */}
      <LogframeUploadWizard
        isOpen={showUploadWizard}
        onClose={() => setShowUploadWizard(false)}
        onPublish={(logframe) => {
          console.log('Logframe published:', logframe);
          setShowUploadWizard(false);
        }}
      />
    </div>
  );
}
