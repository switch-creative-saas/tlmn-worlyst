import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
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
  User,
  Users,
  Eye,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useAuthStore } from '@/stores/useAuthStore';
import { useAuth } from '@/contexts/AuthContext';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

const TLMN_PURPLE = '#82154F';
const TLMN_GREEN = '#247833';
const TLMN_BLUE = '#00578A';
const TLMN_RED = '#E1332A';

// Mock interfaces for staff/interns
interface Intern {
  id: string;
  name: string;
  role: string;
  department: string;
  internshipType: string;
  startDate: string;
  endDate: string;
  status: 'Active' | 'Completed' | 'Extended' | 'Terminated Early';
  avatar: string;
  supervisorId: string;
}

const navItems = [
  ['dashboard', 'Dashboard', Home],
  ['interns', 'My Interns', Users],
  ['timesheet', 'Timesheet', Clock],
  ['attendance', 'Attendance', Calendar],
  ['requests', 'Requests', CreditCard],
  ['activity', 'Reports', BarChart3],
  ['documents', 'Documents', Folder],
  ['profile', 'Profile', IdCard],
] as const;

type SupervisorSection = (typeof navItems)[number][0];

export function MyInternsPage() {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const user = useAuthStore((s) => s.user);
  const [section, setSection] = useState<SupervisorSection>('interns');
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);

  // Load interns from localStorage
  const [interns] = useState<Intern[]>(() => {
    const staffUsers = JSON.parse(localStorage.getItem('tlmn_hr_admin_staff_users') || '[]');
    return staffUsers
      .filter((u: any) => u.isIntern && u.supervisorId === user.id)
      .map((u: any) => ({
        id: u.id,
        name: u.employeeName,
        role: 'Intern',
        department: u.departmentUnit || u.department || 'Programs',
        internshipType: u.internshipType || 'SIWES',
        startDate: u.internshipStart || '',
        endDate: u.internshipEnd || '',
        status: 'Active',
        avatar: u.profilePhoto || `https://i.pravatar.cc/150?u=${u.username}`,
        supervisorId: u.supervisorId,
      }));
  });

  const handleLogout = async () => {
    await logout();
    setLogoutConfirmOpen(false);
    navigate('/login', { replace: true });
  };

  const viewInternProfile = (intern: Intern) => {
    toast.info(`Viewing ${intern.name}'s profile`);
  };

  const viewInternSubmissions = (intern: Intern) => {
    toast.info(`Viewing ${intern.name}'s submissions`);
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
              <div className="text-xs text-gray-500">Supervisor Portal</div>
            </div>
          </div>
          <nav className="flex-1 space-y-1 px-3 py-4">
            {navItems.map(([key, label, Icon]) => (
              <button
                key={key}
                onClick={() => setSection(key)}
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
              <p className="text-sm text-gray-500">{user.role} · {user.department}</p>
            </div>
          </header>

          <div className="p-6">
            {section === 'interns' && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900">My Interns</h2>
                    <p className="text-sm text-gray-500">
                      {interns.length} intern{interns.length !== 1 ? 's' : ''} assigned to you
                    </p>
                  </div>
                </div>

                {interns.length === 0 ? (
                  <div className="rounded-xl border border-gray-200 bg-white p-8 text-center shadow-sm">
                    <Users className="mx-auto h-12 w-12 text-gray-400" />
                    <h3 className="mt-4 text-lg font-semibold text-gray-900">No Interns Yet</h3>
                    <p className="mt-2 text-sm text-gray-500">
                      You don't have any interns assigned to you right now.
                    </p>
                  </div>
                ) : (
                  <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {interns.map((intern) => (
                      <div
                        key={intern.id}
                        className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm"
                      >
                        <div className="flex items-center gap-4">
                          <img
                            src={intern.avatar}
                            alt={intern.name}
                            className="h-16 w-16 rounded-full object-cover"
                          />
                          <div className="flex-1">
                            <div className="text-lg font-semibold text-gray-900">
                              {intern.name}
                            </div>
                            <div className="text-sm text-gray-600">
                              Intern · {intern.department}
                            </div>
                            <div className="mt-1 text-xs text-gray-500">
                              {intern.internshipType} · {intern.startDate} – {intern.endDate}
                            </div>
                          </div>
                        </div>
                        <div className="mt-4 flex items-center justify-between">
                          <Badge className="bg-[#247833]/10 text-[#247833]">
                            {intern.status}
                          </Badge>
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => viewInternProfile(intern)}
                            >
                              <Eye className="h-4 w-4 mr-2" />
                              View Profile
                            </Button>
                            <Button
                              size="sm"
                              onClick={() => viewInternSubmissions(intern)}
                            >
                              <BarChart3 className="h-4 w-4 mr-2" />
                              View Submissions
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {section !== 'interns' && (
              <div className="rounded-xl border border-gray-200 bg-white p-8 text-center shadow-sm">
                <h3 className="text-lg font-semibold text-gray-900">
                  {navItems.find(([key]) => key === section)?.[1]}
                </h3>
                <p className="mt-2 text-sm text-gray-500">
                  This section is under development.
                </p>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
