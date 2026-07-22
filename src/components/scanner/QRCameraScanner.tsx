/**
 * QRCameraScanner
 *
 * Wraps html5-qrcode to provide real device camera QR decoding.
 * Used exclusively by the scanner tablet dashboard at /scanner.
 *
 * Camera access requires HTTPS in production.
 * On localhost (dev), http works fine — browsers allow camera on localhost.
 *
 * To test on a physical tablet on the same LAN:
 *   npx ngrok http 3000   →  open the HTTPS ngrok URL on the tablet
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { Html5Qrcode, Html5QrcodeSupportedFormats } from 'html5-qrcode';
import { AlertTriangle, Camera, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';

// localStorage key so the permission note is only shown once per device
const PERMISSION_KEY = 'scanner_camera_noted_v1';

interface CameraDevice {
  id: string;
  label: string;
}

type CameraState = 'idle' | 'requesting' | 'active' | 'denied' | 'error';

export interface QRCameraScannerProps {
  /** Called with the raw decoded QR string on every successful scan */
  onScanSuccess: (decodedText: string) => void;
  /** Optional — called for non-trivial scanner errors (not the "no QR in frame" noise) */
  onScanError?: (errorMessage: string) => void;
  /**
   * When false the camera stream is stopped immediately.
   * Set to false while showing the scan-result flash overlay so the scanner
   * doesn't fire again during the 3-4 second display window.
   */
  isActive: boolean;
}

export function QRCameraScanner({ onScanSuccess, onScanError, isActive }: QRCameraScannerProps) {
  const scannerRef = useRef<Html5Qrcode | null>(null);
  /** Guards against duplicate events that fire within the debounce window */
  const isScanningRef = useRef(false);

  const [cameraState, setCameraState] = useState<CameraState>('idle');
  const [availableCameras, setAvailableCameras] = useState<CameraDevice[]>([]);
  const [selectedCamera, setSelectedCamera] = useState<string | null>(null);
  /** One-time first-visit permission note, persisted in localStorage */
  const [permissionNoted, setPermissionNoted] = useState(
    () => !!localStorage.getItem(PERMISSION_KEY),
  );

  // ── Discover cameras ─────────────────────────────────────────────────────────
  useEffect(() => {
    Html5Qrcode.getCameras()
      .then((cameras) => {
        if (cameras.length === 0) {
          setCameraState('error');
          return;
        }
        setAvailableCameras(cameras);
        // Prefer the rear/environment-facing camera for tablets
        const rear = cameras.find((c) => /back|rear|environment/i.test(c.label));
        setSelectedCamera(rear?.id ?? cameras[0].id);
      })
      .catch(() => setCameraState('denied'));
  }, []);

  // ── Start / stop scanner ─────────────────────────────────────────────────────
  const stopScanner = useCallback(async () => {
    if (scannerRef.current) {
      try {
        await scannerRef.current.stop();
        scannerRef.current.clear();
      } catch {
        // Silently ignore "already stopped" errors
      }
      scannerRef.current = null;
    }
    isScanningRef.current = false;
    setCameraState((prev) => (prev === 'active' || prev === 'requesting' ? 'idle' : prev));
  }, []);

  const isScanningRef = useRef(false);
  const lastScannedRef = useRef<string>('');

  const startScanner = useCallback(
    async (cameraId: string) => {
      // Guard: don't start if the mount point doesn't exist yet
      if (!document.getElementById('qr-camera-scanner-mount')) return;
      if (scannerRef.current) return; // already running

      try {
        setCameraState('requesting');

        const qr = new Html5Qrcode('qr-camera-scanner-mount', {
          formatsToSupport: [Html5QrcodeSupportedFormats.QR_CODE],
          verbose: false,
        });
        scannerRef.current = qr;

        await qr.start(
          { deviceId: { exact: cameraId } },
          {
            fps: 15,
            qrbox: { width: 280, height: 280 },
            aspectRatio: 1.0,
            disableFlip: false,
          },
          (decodedText) => {
            // Skip if:
            // 1. Already processing a scan
            // 2. Same QR scanned within last 4 seconds
            if (isScanningRef.current) return;
            if (lastScannedRef.current === decodedText) return;

            // Lock immediately
            isScanningRef.current = true;
            lastScannedRef.current = decodedText;

            // Fire immediately
            onScanSuccess(decodedText);

            // Release lock after 4 seconds (prevents same QR triggering twice)
            setTimeout(() => {
              isScanningRef.current = false;
              lastScannedRef.current = '';
            }, 4000);
          },
          (errorMsg) => {
            // Suppress the constant "no QR code in frame" noise
            if (
              onScanError &&
              !errorMsg.includes('No QR') &&
              !errorMsg.includes('NotFoundException') &&
              !errorMsg.includes('No MultiFormat')
            ) {
              onScanError(errorMsg);
            }
          },
        );

        setCameraState('active');
      } catch (err: unknown) {
        const msg = String(err);
        if (msg.includes('Permission') || msg.includes('NotAllowed') || msg.includes('NotFoundError')) {
          setCameraState('denied');
        } else {
          setCameraState('error');
        }
        scannerRef.current = null;
      }
    },
    [onScanSuccess, onScanError],
  );

  useEffect(() => {
    if (isActive && permissionNoted && selectedCamera) {
      startScanner(selectedCamera);
    } else {
      stopScanner();
    }
    return () => {
      stopScanner();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isActive, permissionNoted, selectedCamera]);

  // ── First-visit permission note ───────────────────────────────────────────────
  if (!permissionNoted) {
    return (
      <div className="flex min-h-[280px] flex-col items-center justify-center gap-4 rounded-2xl border-2 border-dashed border-white/20 bg-black/20 p-8 text-center text-white">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#00578A]/40">
          <Camera className="h-8 w-8 text-[#60C0FF]" />
        </div>
        <div>
          <p className="text-lg font-bold">Camera Access Required</p>
          <p className="mt-1 max-w-xs text-sm text-white/60">
            When your browser asks for permission, tap{' '}
            <strong className="font-semibold text-white">Allow</strong>. The camera is only used to
            scan employee QR codes on this device.
          </p>
        </div>
        <Button
          className="bg-[#00578A] px-6 text-white hover:bg-[#004670]"
          onClick={() => {
            localStorage.setItem(PERMISSION_KEY, 'true');
            setPermissionNoted(true);
          }}
        >
          Got it — Start Camera →
        </Button>
      </div>
    );
  }

  // ── Camera denied ─────────────────────────────────────────────────────────────
  if (cameraState === 'denied') {
    return (
      <div className="flex min-h-[280px] flex-col items-center justify-center gap-3 rounded-2xl border border-red-500/20 bg-red-950/20 p-6 text-center text-white">
        <span className="text-4xl">🚫</span>
        <p className="font-bold text-red-300">Camera Access Denied</p>
        <p className="max-w-xs text-sm text-red-400/80">This browser has blocked camera access.</p>
        <ol className="max-w-xs list-decimal list-inside space-y-1 text-left text-sm text-red-300/70">
          <li>Click / tap the 🔒 lock icon in the address bar</li>
          <li>Find "Camera" and set it to <strong>Allow</strong></li>
          <li>Refresh this page</li>
        </ol>
        <Button
          variant="outline"
          onClick={() => window.location.reload()}
          className="mt-1 border-red-400/30 bg-red-900/30 text-red-300 hover:bg-red-900/50"
        >
          <RefreshCw className="h-4 w-4" />
          Refresh Page
        </Button>
      </div>
    );
  }

  // ── Camera error ──────────────────────────────────────────────────────────────
  if (cameraState === 'error') {
    return (
      <div className="flex min-h-[280px] flex-col items-center justify-center gap-3 rounded-2xl border border-amber-500/20 bg-amber-950/20 p-6 text-center text-white">
        <AlertTriangle className="h-10 w-10 text-amber-400" />
        <p className="font-bold text-amber-300">Camera Error</p>
        <p className="max-w-xs text-sm text-amber-300/70">
          Could not start the camera. Make sure no other app is using it, then try again.
        </p>
        <Button
          variant="outline"
          onClick={() => {
            setCameraState('idle');
            if (selectedCamera) {
              scannerRef.current = null;
              startScanner(selectedCamera);
            }
          }}
          className="border-amber-400/30 bg-amber-900/30 text-amber-300 hover:bg-amber-900/50"
        >
          Try Again
        </Button>
      </div>
    );
  }

  // ── Main camera view ──────────────────────────────────────────────────────────
  return (
    <div className="w-full space-y-2">
      {/* Camera selector — only shown when multiple cameras are available */}
      {availableCameras.length > 1 && (
        <select
          value={selectedCamera ?? ''}
          onChange={(e) => {
            void stopScanner();
            setSelectedCamera(e.target.value);
          }}
          className="w-full rounded-lg border border-white/10 bg-white/10 px-3 py-2 text-sm text-white focus:outline-none"
        >
          {availableCameras.map((cam) => (
            <option key={cam.id} value={cam.id} className="bg-[#1a2a3a] text-white">
              {cam.label || `Camera ${cam.id.slice(0, 10)}`}
            </option>
          ))}
        </select>
      )}

      {/* Mount point — html5-qrcode renders the video feed directly into this div */}
      <div className="relative w-full overflow-hidden rounded-2xl bg-black">
        <div
          id="qr-camera-scanner-mount"
          className="w-full"
          style={{ minHeight: '280px' }}
        />

        {/* Loading overlay */}
        {(cameraState === 'requesting' || cameraState === 'idle') && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black/80">
            {cameraState === 'requesting' ? (
              <>
                <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-white" />
                <p className="text-sm text-white/60">Starting camera…</p>
              </>
            ) : (
              <p className="text-sm text-white/30">Initialising…</p>
            )}
          </div>
        )}

        {/* Active guide tip */}
        {cameraState === 'active' && (
          <div className="pointer-events-none absolute bottom-3 left-0 right-0 text-center">
            <span className="rounded-full bg-black/60 px-3 py-1 text-xs text-white/90">
              Hold QR code steady inside the box
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
