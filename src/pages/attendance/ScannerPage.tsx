import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  CreditCard,
  KeyRound,
  MonitorUp,
  QrCode,
  Search,
  XCircle,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  useAttendanceStore,
  qrPayloadForEmployee,
  type ScanResult,
  type AttendanceRecord,
} from '@/stores/useAttendanceStore';
import { useBrandingStore } from '@/stores/useBrandingStore';
import { demoUsers, type DemoUser } from '@/stores/useAuthStore';
import { QRCameraScanner } from '@/components/scanner/QRCameraScanner';

// ─── helpers ────────────────────────────────────────────────────────────────

const timeText = (value?: string) =>
  value
    ? new Date(value).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    : '--:--';

function officeOpen(
  cfg: { workStartTime: string; workEndTime: string; workDays: string[] },
  now: Date,
) {
  const codes = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
  if (!cfg.workDays.includes(codes[now.getDay()])) return false;
  const cur = now.toTimeString().slice(0, 5);
  return cur >= cfg.workStartTime && cur <= cfg.workEndTime;
}

// ─── Method badge (shared) ───────────────────────────────────────────────────

function MethodBadge({ method }: { method?: 'QR' | 'Manual' }) {
  if (!method) return null;
  return method === 'QR' ? (
    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-sky-100 px-2 py-0.5 text-xs font-semibold text-sky-700">
      <QrCode className="h-3 w-3" />
      QR
    </span>
  ) : (
    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-violet-100 px-2 py-0.5 text-xs font-semibold text-violet-700">
      <CreditCard className="h-3 w-3" />
      Manual
    </span>
  );
}

// ─── QR Panel ────────────────────────────────────────────────────────────────

function QrPanel({
  onScan,
  isOverlayVisible,
}: {
  onScan: (r: ScanResult) => void;
  /** When true the camera stream is paused so it doesn't re-fire during the flash overlay */
  isOverlayVisible: boolean;
}) {
  const scanQrPayload = useAttendanceStore((s) => s.scanQrPayload);
  const queueScan = useAttendanceStore((s) => s.queueScan);
  const [payload, setPayload] = useState(
    qrPayloadForEmployee(demoUsers[0]?.employeeId ?? 'EMP001'),
  );

  /** Called by the real camera when a QR code is decoded */
  const handleCameraScan = (decodedText: string) => {
    // Show loading state immediately to pause camera and notify user
    onScan({ ok: false, message: 'Processing...', loading: true } as ScanResult & { loading: boolean });

    setTimeout(() => {
      if (!navigator.onLine) {
        queueScan(decodedText, 'entrance-tablet');
        onScan({ ok: false, message: 'Offline – scan queued for sync' });
        return;
      }
      onScan(scanQrPayload(decodedText, 'entrance-tablet'));
    }, 150);
  };

  /** Simulate-scan helper used by the demo controls below */
  const runSimScan = (p = payload) => {
    if (!navigator.onLine) {
      queueScan(p, 'entrance-tablet');
      onScan({ ok: false, message: 'Offline – scan queued for sync' });
      return;
    }
    onScan(scanQrPayload(p, 'entrance-tablet'));
  };

  return (
    <div className="flex min-h-[440px] flex-col rounded-2xl border border-[#00578A]/20 bg-[#0B1220] p-5 text-white shadow-lg">
      {/* Panel header */}
      <div className="mb-4 flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-white/50">
        <QrCode className="h-4 w-4" />
        QR Code Scan
      </div>

      {/* ── Real device camera ── */}
      <div className="flex-1">
        <QRCameraScanner
          onScanSuccess={handleCameraScan}
          isActive={!isOverlayVisible}
        />
      </div>

      {/* ── Demo controls (development / demo mode) ── */}
      <div className="mt-4 space-y-2">
        <p className="text-xs font-semibold uppercase tracking-widest text-white/30">
          Demo – Simulate Scan
        </p>
        <div className="flex gap-2">
          <Input
            value={payload}
            onChange={(e) => setPayload(e.target.value)}
            className="min-w-0 flex-1 border-white/10 text-sm text-white placeholder:text-white/30 focus-visible:ring-[#00578A]"
            style={{ background: 'rgba(255,255,255,0.06)' }}
          />
          <Button
            onClick={() => runSimScan()}
            className="shrink-0 bg-[#00578A] text-white hover:bg-[#004670]"
          >
            Scan
          </Button>
        </div>
        {/* Quick-pick employees */}
        <div className="grid grid-cols-3 gap-1.5">
          {demoUsers.slice(0, 6).map((u) => (
            <button
              key={u.id}
              onClick={() => {
                const p = qrPayloadForEmployee(u.employeeId);
                setPayload(p);
                runSimScan(p);
              }}
              className="truncate rounded-lg bg-white/5 px-2 py-1.5 text-left text-xs text-white/60 transition-colors hover:bg-white/15 hover:text-white"
            >
              {u.name.split(' ')[0]}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── Staff ID Lookup Panel ────────────────────────────────────────────────────

function StaffIdPanel({
  onScan,
  todayRecords,
}: {
  onScan: (r: ScanResult) => void;
  todayRecords: AttendanceRecord[];
}) {
  const scanByEmployeeId = useAttendanceStore((s) => s.scanByEmployeeId);
  const [query, setQuery] = useState('');
  const [pending, setPending] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const filtered = useMemo<DemoUser[]>(() => {
    if (!query.trim()) return [];
    const q = query.toLowerCase();
    return demoUsers.filter(
      (u) =>
        u.status === 'Active' &&
        (u.name.toLowerCase().includes(q) ||
          u.employeeId.toLowerCase().includes(q) ||
          u.designation.toLowerCase().includes(q) ||
          u.department.toLowerCase().includes(q)),
    );
  }, [query]);

  function employeeState(emp: DemoUser): {
    label: string;
    action: 'Sign In' | 'Sign Out' | null;
    chip: string;
  } {
    const rec = todayRecords.find((r) => r.employeeId === emp.id);
    if (!rec) return { label: 'Not Signed In', action: 'Sign In', chip: 'bg-gray-100 text-gray-500' };
    if (rec.signOutTime) return { label: 'Signed Out', action: null, chip: 'bg-gray-100 text-gray-400' };
    if (rec.status === 'Late') return { label: 'Signed In (Late)', action: 'Sign Out', chip: 'bg-amber-100 text-amber-700' };
    return { label: 'Signed In', action: 'Sign Out', chip: 'bg-emerald-100 text-emerald-700' };
  }

  function handleAction(emp: DemoUser) {
    setPending(emp.id);
    setTimeout(() => {
      onScan(scanByEmployeeId(emp.id, 'entrance-tablet'));
      setPending(null);
      setQuery('');
      inputRef.current?.focus();
    }, 150);
  }

  return (
    <div className="flex min-h-[440px] flex-col rounded-2xl border border-[#82154F]/20 bg-white p-5 shadow-lg">
      {/* Panel header */}
      <div className="mb-4 flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#82154F]/70">
        <CreditCard className="h-4 w-4" />
        Staff ID Lookup
      </div>

      {/* Search input */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
        <Input
          ref={inputRef}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by name, staff ID, or role…"
          className="pl-10 focus-visible:ring-[#82154F]/40"
          autoComplete="off"
          spellCheck={false}
        />
      </div>

      {/* Results list */}
      <div className="mt-3 flex-1 space-y-2 overflow-y-auto">
        {/* Empty state */}
        {!query.trim() && (
          <div className="flex flex-col items-center justify-center py-12 text-center text-gray-400">
            <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-gray-100">
              <CreditCard className="h-7 w-7 opacity-40" />
            </div>
            <p className="text-sm font-medium">Type a name or staff ID</p>
            <p className="mt-0.5 text-xs text-gray-300">to look up and sign in a staff member</p>
          </div>
        )}

        {/* No results */}
        {query.trim() && filtered.length === 0 && (
          <div className="flex flex-col items-center justify-center py-12 text-center text-gray-400">
            <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50">
              <AlertCircle className="h-7 w-7 text-red-300" />
            </div>
            <p className="text-sm font-medium">No staff found</p>
            <p className="mt-0.5 text-xs text-gray-300">for "{query}"</p>
          </div>
        )}

        {/* Employee rows */}
        {filtered.map((emp) => {
          const { label, action, chip } = employeeState(emp);
          const isLoading = pending === emp.id;
          const isDone = action === null;
          return (
            <div
              key={emp.id}
              className="flex items-center gap-3 rounded-xl border border-gray-100 bg-[#F8FAFC] p-3 transition-colors hover:border-[#82154F]/25 hover:bg-[#FDF5F8]"
            >
              <img
                src={emp.avatar}
                alt={emp.name}
                className="h-11 w-11 shrink-0 rounded-full object-cover ring-2 ring-white shadow-sm"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-[#111827]">{emp.name}</p>
                <p className="truncate text-xs text-gray-400">
                  {emp.designation} · {emp.employeeId}
                </p>
                <span className={`mt-1 inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${chip}`}>
                  {label}
                </span>
              </div>
              {isDone ? (
                <span className="shrink-0 rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-400">
                  Done
                </span>
              ) : (
                <Button
                  size="sm"
                  disabled={isLoading}
                  onClick={() => handleAction(emp)}
                  className={`shrink-0 text-white ${
                    action === 'Sign In'
                      ? 'bg-[#247833] hover:bg-[#1d6329]'
                      : 'bg-[#E1332A] hover:bg-[#c22b23]'
                  }`}
                >
                  {isLoading ? '…' : action}
                </Button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── Recent Activity Bar ──────────────────────────────────────────────────────

function RecentActivity({ records }: { records: AttendanceRecord[] }) {
  const shown = records.slice(0, 15);
  return (
    <div className="rounded-2xl border border-[#E5E7EB] bg-white p-4 shadow-sm">
      <h2 className="mb-3 text-sm font-bold uppercase tracking-wider text-gray-400">
        Recent Activity
      </h2>
      <div className="max-h-52 space-y-1.5 overflow-y-auto">
        {shown.length === 0 && (
          <p className="py-6 text-center text-sm text-gray-400">No scans yet today.</p>
        )}
        {shown.map((rec) => (
          <div
            key={rec.id}
            className="flex items-center gap-3 rounded-lg border border-transparent px-3 py-2 transition-colors hover:border-gray-100 hover:bg-[#F8FAFC]"
          >
            <img
              src={rec.employeePhoto}
              alt=""
              className="h-8 w-8 shrink-0 rounded-full object-cover"
            />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">{rec.employeeName}</p>
              <p className="text-xs text-gray-400">
                {rec.signOutTime
                  ? `Out ${timeText(rec.signOutTime)}`
                  : `In ${timeText(rec.signInTime)}`}
              </p>
            </div>
            <MethodBadge method={rec.method} />
            <span
              className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold ${
                rec.status.includes('Present')
                  ? 'bg-emerald-100 text-emerald-700'
                  : rec.status === 'Late'
                    ? 'bg-amber-100 text-amber-700'
                    : rec.status === 'Early Departure'
                      ? 'bg-orange-100 text-orange-700'
                      : 'bg-gray-100 text-gray-600'
              }`}
            >
              {rec.status}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function ScanFlash({ result, onDone }: { result: ScanResult & { loading?: boolean }; onDone: () => void }) {
  useEffect(() => {
    if (result.loading) return;
    const t = window.setTimeout(onDone, 4000);
    return () => window.clearTimeout(t);
  }, [onDone, result.loading]);

  if (result.loading) {
    return (
      <div className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-4 bg-gray-900/95 p-8 text-center text-white backdrop-blur-sm">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-white border-t-transparent" />
        <p className="text-lg font-medium">Processing...</p>
      </div>
    );
  }

  const bg =
    result.ok
      ? result.record?.status === 'Late'
        ? 'bg-[#F59E0B]'
        : 'bg-[#247833]'
      : 'bg-[#E1332A]';

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center p-8 text-center text-white ${bg} animate-in fade-in duration-200`}
      onClick={onDone}
      role="status"
      aria-live="assertive"
    >
      {result.ok ? (
        <CheckCircle2 className="h-28 w-28 drop-shadow-xl" />
      ) : (
        <XCircle className="h-28 w-28 drop-shadow-xl" />
      )}
      <h2 className="mt-6 text-6xl font-black tracking-tight drop-shadow">{result.message}</h2>
      {result.employee && (
        <p className="mt-4 text-3xl font-semibold">{result.employee.name}</p>
      )}
      {result.record && (
        <p className="mt-2 text-xl font-medium opacity-80">
          {result.action} ·{' '}
          {timeText(result.record.signOutTime ?? result.record.signInTime)}
        </p>
      )}
      <p className="mt-8 text-sm opacity-50">Tap anywhere to dismiss</p>
    </div>
  );
}

// ─── Lock screen ──────────────────────────────────────────────────────────────

function LockScreen() {
  const scannerAccessCode = useAttendanceStore((s) => s.scannerAccessCode);
  const authorizeScanner = useAttendanceStore((s) => s.authorizeScanner);
  const [code, setCode] = useState('');
  const [error, setError] = useState(false);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const ok = authorizeScanner(code);
    if (!ok) {
      setError(true);
      setTimeout(() => setError(false), 2000);
    }
  };

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-[#0B1220] p-4 text-white">
      <form
        onSubmit={submit}
        className="w-full max-w-md overflow-hidden rounded-2xl border border-white/10 bg-white/8 p-8 shadow-2xl backdrop-blur-sm"
        style={{ background: 'rgba(255,255,255,0.07)' }}
      >
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#00578A]/30">
          <KeyRound className="h-8 w-8 text-[#60C0FF]" />
        </div>
        <h1 className="text-center text-2xl font-bold">Scanner Access</h1>
        <p className="mt-2 text-center text-sm text-white/60">
          Enter the HR-generated scanner access code to unlock this tablet.
        </p>
        <Input
          value={code}
          onChange={(e) => setCode(e.target.value)}
          className={`mt-6 bg-white text-[#111827] ${error ? 'border-red-400 ring-2 ring-red-400' : ''}`}
          placeholder="SCAN-XXXXXX"
          autoFocus
        />
        {error && (
          <p className="mt-1.5 text-center text-sm text-red-400">Invalid access code. Try again.</p>
        )}
        <Button className="mt-4 w-full bg-[#247833] text-white hover:bg-[#1d6329]">
          Authorize Tablet
        </Button>
        <Button
          type="button"
          variant="outline"
          className="mt-3 w-full border-white/20 bg-white/10 text-white hover:bg-white/20"
          onClick={() => {
            setCode(scannerAccessCode);
            authorizeScanner(scannerAccessCode);
          }}
        >
          Demo Scanner Login
        </Button>
        <p className="mt-3 text-center text-xs text-white/30">Demo code: {scannerAccessCode}</p>
      </form>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export function ScannerPage() {
  const branding = useBrandingStore((s) => s.settings);
  const config = useAttendanceStore((s) => s.config);
  const scannerAuthorized = useAttendanceStore((s) => s.scannerAuthorized);
  const syncQueuedScans = useAttendanceStore((s) => s.syncQueuedScans);
  const offlineQueue = useAttendanceStore((s) => s.offlineQueue);
  const allRecords = useAttendanceStore((s) => s.records);

  const [now, setNow] = useState(new Date());
  const [result, setResult] = useState<ScanResult | null>(null);

  const todayKey = useMemo(() => new Date().toISOString().slice(0, 10), []);
  const todayRecords = useMemo(
    () => allRecords.filter((r) => r.date === todayKey),
    [allRecords, todayKey],
  );

  const summary = useMemo(() => {
    const expected = demoUsers.filter((u) => u.status === 'Active').length;
    const present = todayRecords.filter((r) => r.status.includes('Present')).length;
    const late = todayRecords.filter((r) => r.status === 'Late').length;
    const absent = todayRecords.filter((r) => r.status === 'Absent').length;
    return { expected, present, late, absent, notYetIn: Math.max(0, expected - todayRecords.length) };
  }, [todayRecords]);

  const isOpen = useMemo(() => officeOpen(config, now), [config, now]);

  const qrCount = todayRecords.filter((r) => r.method === 'QR').length;
  const manualCount = todayRecords.filter((r) => r.method === 'Manual').length;

  useEffect(() => {
    const t = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(t);
  }, []);

  if (!scannerAuthorized) return <LockScreen />;

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-[#F0F4F8] text-[#111827]">
      {/* Scan result overlay */}
      {result && <ScanFlash result={result} onDone={() => setResult(null)} />}

      {/* ── Header ── */}
      <header className="flex w-full flex-wrap items-center justify-between gap-3 border-b border-gray-200 bg-white px-5 py-3 shadow-sm">
        <div className="flex items-center gap-3">
          {branding.organizationLogo ? (
            <img
              src={branding.organizationLogo}
              alt=""
              className="h-11 w-11 shrink-0 rounded-xl object-contain"
            />
          ) : (
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#82154F] text-sm font-bold text-white">
              {branding.organizationAcronym.slice(0, 2)}
            </div>
          )}
          <div>
            <p className="font-semibold leading-tight">{branding.organizationName}</p>
            <p className="text-xs text-gray-400">Entrance Attendance Scanner</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Offline sync badge */}
          {offlineQueue.length > 0 && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => syncQueuedScans()}
              className="border-amber-300 bg-amber-50 text-amber-700 hover:bg-amber-100"
            >
              <MonitorUp className="h-3.5 w-3.5" />
              Sync {offlineQueue.length} queued
            </Button>
          )}

          {/* Clock */}
          <div className="rounded-xl border border-gray-200 px-4 py-2 text-right shadow-sm">
            <p className="text-xs text-gray-400">
              {now.toLocaleDateString(undefined, {
                weekday: 'short',
                day: 'numeric',
                month: 'short',
                year: 'numeric',
              })}
            </p>
            <p className="font-mono text-2xl font-bold tabular-nums">
              {now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
            </p>
          </div>

          {/* Office status */}
          <span
            className={`rounded-full px-4 py-2 text-sm font-bold text-white ${isOpen ? 'bg-[#247833]' : 'bg-[#E1332A]'}`}
          >
            {isOpen ? '● Office Open' : '● Office Closed'}
          </span>
        </div>
      </header>

      {/* ── Main grid ── */}
      <main className="grid w-full gap-4 p-4 xl:grid-cols-[minmax(0,1fr)_300px]">
        <section className="min-w-0 space-y-4">
          {/* Dual panels */}
          <div className="grid gap-4 md:grid-cols-2">
            <QrPanel onScan={setResult} isOverlayVisible={!!result} />
            <StaffIdPanel onScan={setResult} todayRecords={todayRecords} />
          </div>

          {/* Recent activity */}
          <RecentActivity records={todayRecords} />
        </section>

        {/* ── Sidebar ── */}
        <aside className="hidden min-w-0 space-y-4 xl:block">
          {/* Today's summary */}
          <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
            <h2 className="text-sm font-bold uppercase tracking-wider text-gray-400">
              Today's Summary
            </h2>
            <p className="mb-3 mt-0.5 text-xs text-gray-300">
              {now.toLocaleDateString(undefined, { dateStyle: 'full' })}
            </p>
            {(
              [
                ['Total Expected', summary.expected, '#374151'],
                ['Present', summary.present, '#247833'],
                ['Late', summary.late, '#D97706'],
                ['Absent', summary.absent, '#E1332A'],
                ['Not Yet In', summary.notYetIn, '#6B7280'],
              ] as [string, number, string][]
            ).map(([label, value, color]) => (
              <div
                key={label}
                className="mt-2 flex items-center justify-between rounded-lg bg-[#F8FAFC] px-3 py-2"
              >
                <span className="text-sm text-gray-500">{label}</span>
                <span className="text-xl font-bold" style={{ color }}>
                  {value}
                </span>
              </div>
            ))}
          </div>

          {/* Work schedule */}
          <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
            <div className="mb-2 flex items-center gap-2 text-[#00578A]">
              <Clock className="h-4 w-4" />
              <span className="text-sm font-bold">Work Schedule</span>
            </div>
            <div className="space-y-1 text-sm">
              <p className="flex justify-between">
                <span className="text-gray-400">Hours</span>
                <span className="font-medium">
                  {config.workStartTime} – {config.workEndTime}
                </span>
              </p>
              <p className="flex justify-between">
                <span className="text-gray-400">Grace period</span>
                <span className="font-medium">{config.gracePeriodMinutes} min</span>
              </p>
              <p className="flex justify-between">
                <span className="text-gray-400">Work days</span>
                <span className="font-medium text-right">{config.workDays.join(' · ')}</span>
              </p>
            </div>
          </div>

          {/* Sign-in method breakdown */}
          <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
            <h2 className="mb-3 text-sm font-bold uppercase tracking-wider text-gray-400">
              Sign-in Method
            </h2>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1 rounded-full bg-sky-100 px-2 py-0.5 text-xs font-semibold text-sky-700">
                  <QrCode className="h-3 w-3" /> QR Scan
                </span>
                <span className="font-bold">{qrCount}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1 rounded-full bg-violet-100 px-2 py-0.5 text-xs font-semibold text-violet-700">
                  <CreditCard className="h-3 w-3" /> Manual ID
                </span>
                <span className="font-bold">{manualCount}</span>
              </div>
              {todayRecords.filter((r) => !r.method).length > 0 && (
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-2 py-0.5 text-xs font-semibold text-gray-500">
                    Unknown
                  </span>
                  <span className="font-bold">{todayRecords.filter((r) => !r.method).length}</span>
                </div>
              )}
            </div>
          </div>
        </aside>
      </main>
    </div>
  );
}
