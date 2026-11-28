import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Html5Qrcode } from 'html5-qrcode';
import { X, CameraOff } from 'lucide-react';
import toast from 'react-hot-toast';
import { verifyByCertificateNumber, verifyBySerialNumber } from '../api/verifyApi';
import LoadingSpinner from '../components/LoadingSpinner';

export default function VerifyPage() {
  const { certNo: urlCertNo } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [mode, setMode] = useState('CERT'); // 'CERT' | 'SERIAL'
  const [query, setQuery] = useState(urlCertNo || '');
  const [result, setResult] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  // QR Scanner Modal
  const [scannerOpen, setScannerOpen] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const qrInstanceRef = useRef(null);

  // Report Problem Modal
  const [reportOpen, setReportOpen] = useState(false);
  const [reportText, setReportText] = useState('');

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
      setResult(data);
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
      navigate(`/verify?serial=${encodeURIComponent(trimmed)}`);
    }
  };

  const handleClearResult = () => {
    setResult(null);
    setErrorMsg('');
    setQuery('');
    navigate('/verify');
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

  const truncatedHash = result?.verificationHash
    ? `${result.verificationHash.slice(0, 20)}...`
    : '—';

  return (
    <div className="flex min-h-[calc(100vh-58px)] flex-col justify-between bg-[#F7F6F2]">
      {/* Result View */}
      {!loading && result ? (
        <div className="w-full pb-12">
          {/* Compact Receipt Brand Bar */}
          <div className="bg-[#23262E] text-white border-b border-white/10 py-2 px-4">
            <div className="mx-auto max-w-xl flex items-center justify-between text-xs">
              <span className="font-serif font-bold tracking-tight">
                True<span className="text-[#B89D5A]">Measure</span>
              </span>
              <span className="uppercase tracking-[0.14em] text-[10px] text-[#D1D5DB]">
                Official Verification Record
              </span>
            </div>
          </div>

          {/* Full-Width Status Header Banner */}
          {result.status === 'ACTIVE' && (
            <div className="bg-[#E7F6EC] border-b border-[#86EFAC] py-5 px-4">
              <div className="mx-auto max-w-xl">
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
            <div className="bg-[#FCEAEA] border-b border-[#FCA5A5] py-5 px-4">
              <div className="mx-auto max-w-xl">
                <p className="text-xs font-bold uppercase tracking-wider text-[#B91C1C]">
                  REVOKED CERTIFICATE
                </p>
                <h1 className="mt-1 text-3xl font-bold tracking-tight text-[#B91C1C]">
                  {result.certificateNumber}
                </h1>
                <p className="mt-1.5 text-sm font-semibold text-[#B91C1C]">
                  Revocation Reason: {result.revocationReason || 'Revoked by Issuing Authority'}
                </p>
              </div>
            </div>
          )}

          {result.status === 'EXPIRED' && (
            <div className="bg-[#FEF3C7] border-b border-[#FCD34D] py-5 px-4">
              <div className="mx-auto max-w-xl">
                <p className="text-xs font-bold uppercase tracking-wider text-[#B45309]">
                  EXPIRED CERTIFICATE
                </p>
                <h1 className="mt-1 text-3xl font-bold tracking-tight text-[#B45309]">
                  {result.certificateNumber}
                </h1>
                <p className="mt-1 text-sm text-[#B45309]">
                  Expired on {result.expiryDate}. Recalibration is required.
                </p>
              </div>
            </div>
          )}

          {/* Three Stacked Key-Value Cards */}
          <div className="mx-auto mt-6 max-w-xl px-4 space-y-4">
            {/* Card 1: Instrument & Authority */}
            <div className="civic-card overflow-hidden">
              <div className="flex justify-between gap-4 px-5 py-3.5 border-b border-[#EFECE6] text-sm">
                <span className="text-[#5C606A]">Instrument</span>
                <span className="font-semibold text-[#1C1E24] text-right">{result.instrumentName}</span>
              </div>
              <div className="flex justify-between gap-4 px-5 py-3.5 border-b border-[#EFECE6] text-sm">
                <span className="text-[#5C606A]">Serial No.</span>
                <span className="font-semibold text-[#1C1E24] text-right">{result.serialNumber}</span>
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

            {/* Card 2: Calibration Findings */}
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

            {/* Card 3: Validity & Cryptographic Integrity */}
            <div className="civic-card overflow-hidden">
              <div className="flex justify-between gap-4 px-5 py-3.5 border-b border-[#EFECE6] text-sm">
                <span className="text-[#5C606A]">Issued</span>
                <span className="font-semibold text-[#1C1E24] text-right">{result.issueDate}</span>
              </div>
              <div className="flex justify-between gap-4 px-5 py-3.5 border-b border-[#EFECE6] text-sm">
                <span className="text-[#5C606A]">Expires</span>
                <span className="font-semibold text-[#1C1E24] text-right">{result.expiryDate}</span>
              </div>
              <div className="flex items-center justify-between gap-4 px-5 py-3.5 text-sm">
                <span className="text-[#5C606A]">Digital integrity</span>
                <div className="text-right">
                  <span
                    className={`font-bold ${
                      result.integrityVerified ? 'text-[#157347]' : 'text-[#B91C1C]'
                    }`}
                  >
                    {result.integrityVerified ? 'Verified' : 'Tamper Warning'}
                  </span>
                  <div
                    className="text-[11px] font-mono text-[#7A7E87]"
                    title={result.verificationHash || ''}
                  >
                    {truncatedHash}
                  </div>
                </div>
              </div>
            </div>

            {/* Verification Warning Callout Box */}
            <div className="rounded-xl border border-[#7AA7D9] bg-[#EEF4FB] p-4 text-sm text-[#1C1E24]">
              <span className="font-bold">Check your instrument.</span> The serial number on it must read{' '}
              <span className="font-semibold">{result.serialNumber}</span>. If it does not, do not trust this certificate.
            </div>

            {/* Bottom Actions */}
            <div className="pt-2 flex flex-col items-center gap-3 text-sm">
              <button
                type="button"
                onClick={() => setReportOpen(true)}
                className="underline text-[#5C606A] hover:text-[#1C1E24] cursor-pointer"
              >
                Report a problem with this certificate
              </button>
              <button
                type="button"
                onClick={handleClearResult}
                className="btn-secondary rounded-lg px-4 py-2 text-xs font-medium cursor-pointer"
              >
                &larr; Verify another certificate
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* Search View */
        <div className="mx-auto w-full max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#E5E4DF] bg-white px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#23262E]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#B89D5A]" />
              <span>TrueMeasure Official Registry</span>
            </div>
            <h1 className="font-serif text-4xl font-bold tracking-tight text-[#1C1E24] sm:text-5xl">
              Verify an instrument certificate
            </h1>
            <p className="mx-auto mt-4 max-w-xl text-base text-[#5C606A]">
              Check that the certificate on a scale, fuel meter, thermometer or gauge is genuine, active and not revoked.
            </p>
          </div>

          <div className="civic-card mx-auto mt-9 max-w-2xl p-6 sm:p-7">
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
                onClick={() => navigate('/verify?serial=SN-BAL-2026-01')}
                className="font-medium text-[#1D5BB3] hover:underline cursor-pointer"
              >
                SN-BAL-2026-01
              </button>
            </div>
          </div>

          {loading && <LoadingSpinner label="Verifying certificate..." />}

          {!loading && errorMsg && (
            <div className="mx-auto mt-6 max-w-2xl rounded-xl border border-[#FCA5A5] bg-[#FCEAEA] p-4 text-sm text-[#B91C1C]">
              <span className="font-semibold">Not Found:</span> {errorMsg}
            </div>
          )}

          <div className="mx-auto mt-10 flex max-w-2xl flex-col sm:flex-row items-center justify-between gap-4 text-sm text-[#5C606A]">
            <div className="flex items-center gap-2">
              <span className="font-bold text-[#1C1E24]">1</span>
              <span>Scan or enter the number</span>
            </div>
            <div className="hidden sm:block h-4 w-px bg-[#D5D4CE]" />
            <div className="flex items-center gap-2">
              <span className="font-bold text-[#1C1E24]">2</span>
              <span>Check live status</span>
            </div>
            <div className="hidden sm:block h-4 w-px bg-[#D5D4CE]" />
            <div className="flex items-center gap-2">
              <span className="font-bold text-[#1C1E24]">3</span>
              <span>Match the serial on the instrument</span>
            </div>
          </div>
        </div>
      )}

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
