import { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import {
  BarChart3,
  Calendar,
  CheckCircle,
  Clock,
  CreditCard,
  Folder,
  Home,
  IdCard,
  LogOut,
  QrCode,
  Send,
  Upload,
  User,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { EmployeeVoiceWidget } from '@/components/safeguarding/EmployeeVoiceWidget';
import { useAuthStore, demoUsers } from '@/stores/useAuthStore';
import { useAuth } from '@/contexts/AuthContext';
import { qrPayloadForEmployee, useAttendanceStore } from '@/stores/useAttendanceStore';
import {
  useWorkflowStore,
  type WorkflowItem,
  workflowLabels,
  type WorkflowStatus,
  type WorkflowType,
} from '@/stores/useWorkflowStore';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

const TLMN_PURPLE = '#82154F';
const TLMN_GREEN = '#247833';
const TLMN_BLUE = '#00578A';
const TLMN_RED = '#E1332A';

const navItems = [
  ['dashboard', 'Dashboard', Home],
  ['timesheet', 'My Timesheet', Clock],
  ['attendance', 'Attendance (QR)', QrCode],
  ['leave', 'Leave Request', Calendar],
  ['requests', 'My Requests', CreditCard],
  ['activity', 'My Reports', BarChart3],
  ['documents', 'My Documents', Folder],
  ['profile', 'My Profile', IdCard],
] as const;

type InternSection = (typeof navItems)[number][0];

const statusStyle: Record<WorkflowStatus, string> = {
  draft: 'bg-gray-100 text-gray-700',
  submitted: 'bg-[#00578A]/10 text-[#00578A]',
  under_review: 'bg-[#82154F]/10 text-[#82154F]',
  approved: 'bg-[#247833]/10 text-[#247833]',
  rejected: 'bg-[#E1332A]/10 text-[#E1332A]',
  revision_requested: 'bg-[#F59E0B]/15 text-[#92400E]',
};

const amountInWords = (amount: number) =>
  amount > 0 ? `${amount.toLocaleString()} naira only` : 'zero naira only';

export function InternDashboard() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { logout } = useAuth();
  const user = useAuthStore((s) => s.user);
  const notifications = useAuthStore((s) => s.notifications);
  const addNotification = useAuthStore((s) => s.addNotification);
  const submitWorkflow = useWorkflowStore((s) => s.submitWorkflow);
  const pendingForRole = useWorkflowStore((s) => s.pendingForRole);
  const actOnWorkflow = useWorkflowStore((s) => s.actOnWorkflow);
  const items = useWorkflowStore((s) => s.items);
  const requestedSection = searchParams.get('section') as InternSection | null;
  const [section, setSection] = useState<InternSection>(
    requestedSection && navItems.some(([key]) => key === requestedSection) ? requestedSection : 'dashboard'
  );
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);
  const pending = pendingForRole(user.role);
  const myItems = items.filter((item) => item.submitterId === user.id);

  // Load supervisor from auth store
  const { assignedInterns } = useAuthStore();
  const supervisor = (() => {
    const staffUsers = JSON.parse(localStorage.getItem('tlmn_hr_admin_staff_users') || '[]');
    // First check staffUsers (HR admin data)
    let currentIntern = staffUsers.find((u: any) => u.username === user.username || u.id === user.id);
    if (currentIntern?.supervisorId) {
      const supervisorUser = staffUsers.find((u: any) => u.id === currentIntern.supervisorId);
      if (supervisorUser) {
        return {
          name: supervisorUser.employeeName,
          role: supervisorUser.userRoles?.[0] || 'Supervisor',
          avatar: supervisorUser.profilePhoto || `https://i.pravatar.cc/150?u=${supervisorUser.username}`,
        };
      }
    }
    // Then check auth store for demo users
    if (user.supervisorId) {
      const localAccounts = JSON.parse(localStorage.getItem('tlmn_local_auth_accounts') || '[]');
      const supervisorUser = localAccounts.find((u: any) => u.id === user.supervisorId) || 
        demoUsers.find((u: any) => u.id === user.supervisorId);
      if (supervisorUser) {
        return {
          name: supervisorUser.name,
          role: supervisorUser.role,
          avatar: supervisorUser.avatar,
        };
      }
    }
    // Fallback mock
    return {
      name: 'Faith Musa',
      role: 'Program Lead',
      avatar: `https://i.pravatar.cc/150?u=faith`,
    };
  })();

  const submit = (type: WorkflowType, title: string, summary: string, payload: unknown) => {
    const item = submitWorkflow({ type, submitter: user, title, summary, payload });
    addNotification(`${workflowLabels[type]} submitted and routed to Supervisor`);
    toast.success(`${workflowLabels[type]} submitted`);
  };

  const handleLogout = async () => {
    await logout();
    setLogoutConfirmOpen(false);
    navigate('/login', { replace: true });
  };

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-hidden bg-[#F8FAFC] text-[#111827]">
      <div className="grid w-full max-w-full min-w-0 lg:grid-cols-[260px_minmax(0,1fr)]">
        <aside className="flex min-w-0 flex-col overflow-hidden border-r border-[#E5E7EB] bg-white lg:min-h-screen">
          <div className="flex items-center gap-2 border-b border-[#E5E7EB] px-4 py-5">
            <div
              className="flex h-9 w-9 items-center justify-center rounded-xl text-white font-semibold"
              style={{ backgroundColor: TLMN_PURPLE }}
            >
              T
            </div>
            <div>
              <div className="text-sm font-semibold">TLMN DOHRMP</div>
              <div className="text-xs text-gray-500">Intern Portal</div>
            </div>
          </div>
          <nav className="flex-1 space-y-1 px-3 py-4">
            {navItems.map(([key, label, Icon]) => (
              <button
                key={key}
                onClick={() => {
                  setSection(key);
                  navigate(`?section=${key}`);
                }}
                className={cn(
                  'flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                  section === key
                    ? 'bg-[#82154F]/10 text-[#82154F]'
                    : 'text-gray-700 hover:bg-gray-50'
                )}
              >
                <Icon className="h-4 w-4" />
                {label}
              </button>
            ))}
          </nav>
          <div className="border-t border-[#E5E7EB] p-4">
            <div className="flex items-center gap-3 rounded-lg border border-gray-200 bg-white p-3">
              <img
                src={user.avatar}
                alt={user.name}
                className="h-10 w-10 rounded-full object-cover"
              />
              <div className="flex-1 min-w-0">
                <div className="truncate text-sm font-semibold">{user.name}</div>
                <div className="truncate text-xs text-gray-500">{user.role}</div>
              </div>
              <button
                onClick={() => setLogoutConfirmOpen(true)}
                className="rounded p-1 hover:bg-gray-100"
              >
                <LogOut className="h-4 w-4 text-gray-500" />
              </button>
            </div>
          </div>
        </aside>
        <main className="w-full min-w-0">
          <header className="flex items-center justify-between border-b border-[#E5E7EB] bg-white px-6 py-4">
            <div>
              <h1 className="text-xl font-semibold">{user.name}</h1>
              <p className="text-sm text-gray-500">Intern · {user.department}</p>
            </div>
          </header>

          <div className="p-6">
            {section === 'dashboard' && (
              <div className="space-y-6">
                {/* Welcome Banner */}
                <div className="rounded-xl border border-[#82154F]/20 bg-[#82154F]/5 p-6">
                  <h2 className="text-2xl font-bold text-[#82154F] mb-2">
                    Welcome, {user.name.split(' ')[0]}!
                  </h2>
                  <p className="text-gray-600">
                    You're part of the {user.department} team. Make sure to keep your activities updated.
                  </p>
                </div>

                {/* Supervisor Card */}
                <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
                  <h3 className="text-sm font-semibold text-gray-700 mb-4">Your Supervisor</h3>
                  <div className="flex items-center gap-4">
                    <img
                      src={supervisor.avatar}
                      alt={supervisor.name}
                      className="h-16 w-16 rounded-full object-cover"
                    />
                    <div>
                      <div className="text-lg font-semibold text-gray-900">{supervisor.name}</div>
                      <div className="text-sm text-gray-600">{supervisor.role} · {user.department}</div>
                    </div>
                  </div>
                </div>

                {/* Summary Cards */}
                <div className="grid gap-4 md:grid-cols-3">
                  <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
                    <div className="text-sm text-gray-500">Submissions This Week</div>
                    <div className="mt-1 text-2xl font-semibold text-gray-900">{myItems.filter(i => new Date(i.submittedAt).getTime() > Date.now() - 7*24*60*60*1000).length}</div>
                  </div>
                  <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
                    <div className="text-sm text-gray-500">Pending Items</div>
                    <div className="mt-1 text-2xl font-semibold text-[#82154F]">
                      {myItems.filter((i) => !['approved', 'rejected'].includes(i.status)).length}
                    </div>
                  </div>
                  <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
                    <div className="text-sm text-gray-500">Approved Items</div>
                    <div className="mt-1 text-2xl font-semibold text-[#247833]">
                      {myItems.filter((i) => i.status === 'approved').length}
                    </div>
                  </div>
                </div>

                {/* Recent Activity */}
                <div className="rounded-xl border border-gray-200 bg-white shadow-sm overflow-hidden">
                  <div className="flex items-center justify-between border-b border-gray-200 px-5 py-4">
                    <h3 className="font-semibold text-gray-900">Recent Activity</h3>
                  </div>
                  <div className="divide-y divide-gray-100">
                    {myItems.slice(0, 5).map((item) => (
                      <div key={item.id} className="flex items-center justify-between px-5 py-4">
                        <div>
                          <div className="text-sm font-medium text-gray-900">{item.title}</div>
                          <div className="text-xs text-gray-500">
                            {workflowLabels[item.type]} · {new Date(item.submittedAt).toLocaleDateString()}
                          </div>
                        </div>
                        <Badge className={statusStyle[item.status]}>
                          {item.status.replace('_', ' ')}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Employee Voice Widget */}
                <EmployeeVoiceWidget />
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
