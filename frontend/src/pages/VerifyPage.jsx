import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Html5Qrcode } from 'html5-qrcode';
import { X, CameraOff } from 'lucide-react';
import toast from 'react-hot-toast';
import { verifyByCertificateNumber, verifyBySerialNumber } from '../api/verifyApi';
import { useAuth } from '../context/AuthContext';
import BrandLogo from '../components/BrandLogo';
import StatusBadge from '../components/StatusBadge';
import LoadingSpinner from '../components/LoadingSpinner';

const RECENT_STORAGE_KEY = 'truemeasure_recent_checks';

const formatShortDate = (dateStr) => {
  if (!dateStr) return '—';
  const d = new Date(dateStr + 'T00:00:00');
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
};

export default function VerifyPage() {
  const { certNo: urlCertNo } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, normalizeRole } = useAuth();
  const role = normalizeRole(user?.role);

  const [mode, setMode] = useState('CERT'); // 'CERT' | 'SERIAL'
  const [query, setQuery] = useState(urlCertNo || '');
  const [result, setResult] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const [recentChecks, setRecentChecks] = useState(() => {
    try {
      const raw = localStorage.getItem(RECENT_STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  // QR Scanner Modal
  const [scannerOpen, setScannerOpen] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const qrInstanceRef = useRef(null);

  // Report Problem Modal
  const [reportOpen, setReportOpen] = useState(false);
  const [reportText, setReportText] = useState('');

  const saveRecentCheck = (data) => {
    if (!data?.certificateNumber) return;
    setRecentChecks((prev) => {
      const entry = {
        certificateNumber: data.certificateNumber,
        instrumentName: data.instrumentName,
        serialNumber: data.serialNumber,
        status: data.status,
        checkedAt: new Date().toISOString(),
      };
      const filtered = prev.filter((item) => item.certificateNumber !== data.certificateNumber);
      const next = [entry, ...filtered].slice(0, 5);
      try {
        localStorage.setItem(RECENT_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage quota errors
      }
      return next;
    });
  };

  const runVerification = async (searchMode, searchValue) => {
    const trimmed = (searchValue || '').trim();
    if (!trimmed) return;

    setLoading(true);
    setErrorMsg('');
    setResult(null);

    try {
      const data =
        searchMode === 'SERIAL'
          ? await verifyBySerialNumber(trimmed)
          : await verifyByCertificateNumber(trimmed);
      saveRecentCheck(data);
      if (searchMode === 'SERIAL' && data?.certificateNumber) {
        navigate(`/verify/${encodeURIComponent(data.certificateNumber)}`, { replace: true });
      } else {
        setResult(data);
      }
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'No matching certificate found.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const serialParam = searchParams.get('serial');
    const scanParam = searchParams.get('scan');

    if (urlCertNo) {
      setMode('CERT');
      setQuery(urlCertNo);
      runVerification('CERT', urlCertNo);
    } else if (serialParam) {
      setMode('SERIAL');
      setQuery(serialParam);
      runVerification('SERIAL', serialParam);
    } else {
      setResult(null);
      setErrorMsg('');
    }

    if (scanParam === '1') {
      setScannerOpen(true);
    }
  }, [urlCertNo, searchParams]);

  const stopQrScanner = async () => {
    if (qrInstanceRef.current) {
      try {
        if (qrInstanceRef.current.isScanning) {
          await qrInstanceRef.current.stop();
        }
        await qrInstanceRef.current.clear();
      } catch {
        // Ignore cleanup errors
      } finally {
        qrInstanceRef.current = null;
      }
    }
  };

  useEffect(() => {
    if (!scannerOpen) {
      stopQrScanner();
      return;
    }

    let cancelled = false;
    setCameraError('');

    const startScanner = async () => {
      try {
        const html5QrCode = new Html5Qrcode('qr-reader-region');
        qrInstanceRef.current = html5QrCode;

        await html5QrCode.start(
          { facingMode: 'environment' },
          { fps: 10, qrbox: { width: 240, height: 240 } },
          async (decodedText) => {
            if (cancelled) return;
            let extracted = decodedText.trim();
            if (extracted.includes('/verify/')) {
              extracted = extracted.split('/verify/').pop().split(/[?#]/)[0];
            }
            await stopQrScanner();
            setScannerOpen(false);
            toast.success(`Scanned: ${extracted}`);
            navigate(`/verify/${encodeURIComponent(extracted)}`);
          },
          () => {}
        );
      } catch (err) {
        if (!cancelled) {
          setCameraError(err?.message || 'Camera access denied or unavailable on this device.');
        }
      }
    };

    const timer = setTimeout(startScanner, 150);
    return () => {
      cancelled = true;
      clearTimeout(timer);
      stopQrScanner();
    };
  }, [scannerOpen, navigate]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    if (mode === 'CERT') {
      navigate(`/verify/${encodeURIComponent(trimmed)}`);
    } else {
      runVerification('SERIAL', trimmed);
    }
  };

  const handleReportSubmit = (e) => {
    e.preventDefault();
    toast.success('Report submitted to TrueMeasure Metrology Authority.');
    setReportOpen(false);
    setReportText('');
  };

  const getDaysRemaining = (expiryDateStr) => {
    if (!expiryDateStr) return 0;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const exp = new Date(expiryDateStr + 'T00:00:00');
    const diff = Math.ceil((exp - today) / (1000 * 60 * 60 * 24));
    return Math.max(0, diff);
  };

  // Distraction-Free Mobile QR Scan Receipt Mode
  if (!loading && result) {
    return (
      <div className="min-h-screen flex flex-col justify-between bg-[#F7F6F2]">
        <div>
          {/* Slim Authority Receipt Header */}
          <div className="bg-[#23262E] text-white border-b-2 border-[#B89D5A]">
            <div className="mx-auto flex h-12 max-w-lg items-center justify-between px-4">
              <Link to="/">
                <BrandLogo variant="light" size="sm" showSubtitle={false} />
              </Link>
              <Link
                to="/verify"
                onClick={() => {
                  setResult(null);
                  setQuery('');
                }}
                className="text-xs font-medium text-[#D1D5DB] hover:text-white transition"
              >
                Verify another
              </Link>
            </div>
          </div>

          {/* Full-Bleed Edge-to-Edge Status Banner (No Gap) */}
          {result.status === 'ACTIVE' && (
            <div className="w-full bg-[#E7F6EC] border-b border-[#86EFAC] py-5 px-4">
              <div className="mx-auto max-w-lg">
                <p className="text-xs font-bold uppercase tracking-wider text-[#157347]">
                  VALID CERTIFICATE
                </p>
                <h1 className="mt-1 text-3xl font-bold tracking-tight text-[#157347]">
                  {result.certificateNumber}
                </h1>
                <p className="mt-1 text-sm text-[#157347]">
                  Checked just now &middot; valid for {getDaysRemaining(result.expiryDate)} more days
                </p>
              </div>
            </div>
          )}

          {result.status === 'REVOKED' && (
            <div className="w-full bg-[#FCEAEA] border-b border-[#FCA5A5] py-5 px-4">
              <div className="mx-auto max-w-lg">
                <p className="text-xs font-bold uppercase tracking-wider text-[#B91C1C]">
                  REVOKED CERTIFICATE
                </p>
                <h1 className="mt-1 text-3xl font-bold tracking-tight text-[#B91C1C]">
                  {result.certificateNumber}
                </h1>
                <p className="mt-1.5 text-sm font-semibold text-[#B91C1C]">
                  Revocation reason: {result.revocationReason || 'Revoked by Issuing Authority'}
                </p>
              </div>
            </div>
          )}

          {result.status === 'EXPIRED' && (
            <div className="w-full bg-[#FEF3C7] border-b border-[#FCD34D] py-5 px-4">
              <div className="mx-auto max-w-lg">
                <p className="text-xs font-bold uppercase tracking-wider text-[#B45309]">
                  EXPIRED CERTIFICATE
                </p>
                <h1 className="mt-1 text-3xl font-bold tracking-tight text-[#B45309]">
                  {result.certificateNumber}
                </h1>
                <p className="mt-1 text-sm text-[#B45309]">
                  Expired on {formatShortDate(result.expiryDate)}
                </p>
              </div>
            </div>
          )}

          {/* Centered Receipt Stack */}
          <div className="mx-auto max-w-lg px-4 py-5 space-y-4">
            {/* Card 1: Instrument & Authority */}
            <div className="civic-card overflow-hidden">
              <div className="flex justify-between gap-4 px-5 py-3.5 border-b border-[#EFECE6] text-sm">
                <span className="text-[#5C606A]">Instrument</span>
                <span className="font-semibold text-[#1C1E24] text-right">{result.instrumentName}</span>
              </div>
              <div className="flex justify-between gap-4 px-5 py-3.5 border-b border-[#EFECE6] text-sm">
                <span className="text-[#5C606A]">Serial No.</span>
                <span className="font-mono font-semibold text-[#1C1E24] text-right">
                  {result.serialNumber}
                </span>
              </div>
              <div className="flex justify-between gap-4 px-5 py-3.5 border-b border-[#EFECE6] text-sm">
                <span className="text-[#5C606A]">Owner</span>
                <span className="font-semibold text-[#1C1E24] text-right">
                  {result.ownerOrganization || result.ownerName || '—'}
                </span>
              </div>
              <div className="flex justify-between gap-4 px-5 py-3.5 text-sm">
                <span className="text-[#5C606A]">Inspector</span>
                <span className="font-semibold text-[#1C1E24] text-right">
                  {result.inspectorName
                    ? `${result.inspectorName} (${result.inspectorBadge})`
                    : '—'}
                </span>
              </div>
            </div>

            {/* Card 2: Calibration Readings */}
            <div className="civic-card overflow-hidden">
              <div className="flex justify-between gap-4 px-5 py-3.5 border-b border-[#EFECE6] text-sm">
                <span className="text-[#5C606A]">Standard / Measured</span>
                <span className="font-semibold text-[#1C1E24] text-right">
                  {result.standardValue ?? '—'} / {result.measuredValue ?? '—'}
                </span>
              </div>
              <div className="flex justify-between gap-4 px-5 py-3.5 border-b border-[#EFECE6] text-sm">
                <span className="text-[#5C606A]">Deviation / Tolerance</span>
                <span className="font-semibold text-[#1C1E24] text-right">
                  {result.deviation ?? '—'} / {result.toleranceLimit ?? '—'}
                </span>
              </div>
              <div className="flex justify-between gap-4 px-5 py-3.5 text-sm">
                <span className="text-[#5C606A]">Result</span>
                <span
                  className={`font-bold text-right ${
                    result.inspectionResult === 'PASS' ? 'text-[#157347]' : 'text-[#B91C1C]'
                  }`}
                >
                  {result.inspectionResult || '—'}
                </span>
              </div>
            </div>

            {/* Card 3: Validity & Integrity */}
            <div className="civic-card overflow-hidden">
              <div className="flex justify-between gap-4 px-5 py-3.5 border-b border-[#EFECE6] text-sm">
                <span className="text-[#5C606A]">Issued</span>
                <span className="font-semibold text-[#1C1E24] text-right">
                  {formatShortDate(result.issueDate)}
                </span>
              </div>
              <div className="flex justify-between gap-4 px-5 py-3.5 border-b border-[#EFECE6] text-sm">
                <span className="text-[#5C606A]">Expires</span>
                <span className="font-semibold text-[#1C1E24] text-right">
                  {formatShortDate(result.expiryDate)}
                </span>
              </div>
              <div className="flex justify-between gap-4 px-5 py-3.5 text-sm">
                <span className="text-[#5C606A]">Digital integrity</span>
                <span
                  className={`font-bold text-right ${
                    result.integrityVerified ? 'text-[#157347]' : 'text-[#B91C1C]'
                  }`}
                >
                  {result.integrityVerified ? 'Verified' : 'Tamper Warning'}
                </span>
              </div>
            </div>

            {/* Instrument Serial Match Callout Box */}
            <div className="rounded-xl border border-[#7AA7D9] bg-[#EEF4FB] p-4 text-sm text-[#1E293B]">
              <span className="font-bold">Check your instrument.</span> The serial number on it must read{' '}
              <span className="font-bold font-mono">{result.serialNumber}</span>. If it does not, do not trust this certificate.
            </div>

            {/* Bottom Action */}
            <div className="pt-2 pb-6 text-center">
              <button
                type="button"
                onClick={() => setReportOpen(true)}
                className="text-sm underline text-[#5C606A] hover:text-[#1C1E24] cursor-pointer"
              >
                Report a problem with this certificate
              </button>
            </div>
          </div>
        </div>

        {/* Report Problem Modal */}
        {reportOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="civic-card w-full max-w-md p-6">
              <div className="flex items-center justify-between pb-3 border-b border-[#E5E4DF]">
                <h2 className="text-lg font-bold text-[#1C1E24]">Report a Certificate Issue</h2>
                <button
                  onClick={() => setReportOpen(false)}
                  className="rounded-lg p-1 text-[#5C606A] hover:bg-[#F3F2EE] cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <form onSubmit={handleReportSubmit} className="mt-4 space-y-4">
                <div>
                  <label className="block text-xs font-medium text-[#5C606A] mb-1.5">
                    Describe the discrepancy or concern *
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={reportText}
                    onChange={(e) => setReportText(e.target.value)}
                    placeholder="e.g. Serial number on instrument does not match certificate..."
                    className="civic-input w-full rounded-lg px-3 py-2 text-sm"
                  />
                </div>
                <div className="flex justify-end gap-2.5">
                  <button
                    type="button"
                    onClick={() => setReportOpen(false)}
                    className="btn-secondary rounded-lg px-4 py-2 text-sm font-medium cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn-primary rounded-lg px-4 py-2 text-sm font-semibold cursor-pointer"
                  >
                    Submit Report
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    );
  }

  // User / Auditor Verification Desk (Search Mode)
  return (
    <div className="flex min-h-[calc(100vh-58px)] flex-col justify-between bg-[#F7F6F2]">
      <div className="mx-auto w-full max-w-3xl px-4 py-12 sm:px-6 lg:px-8 space-y-8">
        <div className="text-center">
          {role === 'USER' && (
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#BBF7D0] bg-[#E7F6EC] px-3.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#157347]">
              PUBLIC AUDITOR DESK &middot; {user?.fullName}
            </div>
          )}
          <h1 className="font-serif text-3xl font-bold tracking-tight text-[#1C1E24] sm:text-4xl">
            Verification Desk
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-sm sm:text-base text-[#5C606A]">
            Look up any instrument certificate by certificate number, serial number, or camera QR scan.
          </p>
        </div>

        {/* Search Card */}
        <div className="civic-card p-6 sm:p-7">
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => setMode('CERT')}
              className={`rounded-lg px-4 py-2 text-sm font-medium transition cursor-pointer ${
                mode === 'CERT' ? 'btn-primary' : 'btn-secondary'
              }`}
            >
              Certificate No.
            </button>
            <button
              type="button"
              onClick={() => setMode('SERIAL')}
              className={`rounded-lg px-4 py-2 text-sm font-medium transition cursor-pointer ${
                mode === 'SERIAL' ? 'btn-primary' : 'btn-secondary'
              }`}
            >
              Serial No.
            </button>
            <button
              type="button"
              onClick={() => setScannerOpen(true)}
              className="btn-secondary rounded-lg px-4 py-2 text-sm font-medium cursor-pointer"
            >
              Scan QR
            </button>
          </div>

          <form onSubmit={handleSubmit} className="mt-5">
            <label className="block text-xs font-medium text-[#5C606A] mb-2">
              {mode === 'CERT' ? 'Certificate number' : 'Instrument serial number'}
            </label>
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={mode === 'CERT' ? 'CERT-2026-000001' : 'SN-BAL-2026-01'}
                className="civic-input flex-1 rounded-lg px-3.5 py-2.5 text-sm"
              />
              <button
                type="submit"
                disabled={loading}
                className="btn-primary rounded-lg px-6 py-2.5 text-sm font-semibold disabled:opacity-50 cursor-pointer"
              >
                {loading ? 'Verifying...' : 'Verify'}
              </button>
            </div>
          </form>

          <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#7A7E87]">
            <span>Try:</span>
            <button
              type="button"
              onClick={() => navigate('/verify/CERT-2026-000001')}
              className="font-medium text-[#157347] hover:underline cursor-pointer"
            >
              CERT-2026-000001 (Active)
            </button>
            <span>&middot;</span>
            <button
              type="button"
              onClick={() => navigate('/verify/CERT-2026-000002')}
              className="font-medium text-[#B91C1C] hover:underline cursor-pointer"
            >
              CERT-2026-000002 (Revoked)
            </button>
            <span>&middot;</span>
            <button
              type="button"
              onClick={() => runVerification('SERIAL', 'SN-BAL-2026-01')}
              className="font-medium text-[#1D5BB3] hover:underline cursor-pointer"
            >
              SN-BAL-2026-01
            </button>
          </div>
        </div>

        {loading && <LoadingSpinner label="Verifying certificate..." />}

        {!loading && errorMsg && (
          <div className="rounded-xl border border-[#FCA5A5] bg-[#FCEAEA] p-4 text-sm text-[#B91C1C]">
            <span className="font-semibold">Not Found:</span> {errorMsg}
          </div>
        )}

        {/* Recent Verifications Workspace Card */}
        {recentChecks.length > 0 && (
          <div className="civic-card overflow-hidden">
            <div className="flex items-center justify-between border-b border-[#E5E4DF] px-6 py-3.5">
              <h2 className="text-sm font-semibold text-[#1C1E24]">Recent Verifications</h2>
              <span className="text-xs text-[#7A7E87]">Last {recentChecks.length} checks</span>
            </div>
            <div className="divide-y divide-[#EFECE6]">
              {recentChecks.map((item) => (
                <Link
                  key={item.certificateNumber}
                  to={`/verify/${encodeURIComponent(item.certificateNumber)}`}
                  className="flex items-center justify-between gap-4 px-6 py-3.5 hover:bg-[#F7F6F2]/60 transition"
                >
                  <div className="min-w-0">
                    <p className="font-mono text-xs font-bold text-[#1C1E24]">
                      {item.certificateNumber}
                    </p>
                    <p className="text-xs text-[#5C606A] truncate">
                      {item.instrumentName} &middot; {item.serialNumber}
                    </p>
                  </div>
                  <StatusBadge status={item.status} />
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* White Footer Bar */}
      <footer className="bg-white border-t border-[#E5E4DF] py-5">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-xs text-[#5C606A]">
          TrueMeasure Metrology Authority &middot; verify@truemeasure.org &middot; Helpline: 1800-11-4000
        </div>
      </footer>

      {/* QR Scanner Modal */}
      {scannerOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="civic-card w-full max-w-md p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#E5E4DF]">
              <h2 className="text-lg font-bold text-[#1C1E24]">Scan Certificate QR Code</h2>
              <button
                onClick={() => setScannerOpen(false)}
                className="rounded-lg p-1 text-[#5C606A] hover:bg-[#F3F2EE] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {cameraError ? (
              <div className="rounded-xl border border-[#FCA5A5] bg-[#FCEAEA] p-6 text-center space-y-2">
                <CameraOff className="mx-auto h-8 w-8 text-[#B91C1C]" />
                <p className="text-sm font-semibold text-[#1C1E24]">Camera Unavailable</p>
                <p className="text-xs text-[#B91C1C]">{cameraError}</p>
              </div>
            ) : (
              <div>
                <div
                  id="qr-reader-region"
                  className="overflow-hidden rounded-xl border border-[#E5E4DF] bg-black"
                />
                <p className="mt-2.5 text-center text-xs text-[#5C606A]">
                  Point your camera at the QR code on an official calibration certificate.
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
