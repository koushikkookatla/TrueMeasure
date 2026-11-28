import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { X } from 'lucide-react';
import toast from 'react-hot-toast';
import {
  createVerificationRequest,
  downloadCertificatePdf,
  getMyCertificates,
  getMyRequests,
} from '../../api/applicantApi';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';

export default function ApplicantRequestsPage() {
  const [requests, setRequests] = useState([]);
  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [downloadingCert, setDownloadingCert] = useState('');

  // Quick Renewal Modal
  const [renewalTarget, setRenewalTarget] = useState(null);
  const [renewalNotes, setRenewalNotes] = useState('');
  const [submittingRenewal, setSubmittingRenewal] = useState(false);

  const loadData = async () => {
    try {
      const [reqData, certData] = await Promise.all([getMyRequests(), getMyCertificates()]);
      setRequests(reqData);
      setCertificates(certData);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load requests');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleDownload = async (certNo) => {
    setDownloadingCert(certNo);
    try {
      await downloadCertificatePdf(certNo);
      toast.success(`Downloaded ${certNo}.pdf`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to download PDF');
    } finally {
      setDownloadingCert('');
    }
  };

  const handleRenewalSubmit = async (e) => {
    e.preventDefault();
    if (!renewalTarget) return;
    setSubmittingRenewal(true);
    try {
      await createVerificationRequest({
        instrumentId: renewalTarget.instrumentId,
        requestType: 'RENEWAL',
        applicantNotes: renewalNotes || 'Renewal requested after prior revocation/expiry.',
      });
      toast.success('Renewal request submitted');
      setRenewalTarget(null);
      setRenewalNotes('');
      await loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit renewal request');
    } finally {
      setSubmittingRenewal(false);
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading requests..." />;
  }

  // Map certificateNumber -> certificate object
  const certByNumber = new Map(certificates.map((c) => [c.certificateNumber, c]));

  // Featured active progress stepper: most recent UNDER_INSPECTION or PENDING request
  const activeRequest =
    requests.find((r) => r.status === 'UNDER_INSPECTION') ||
    requests.find((r) => r.status === 'PENDING') ||
    null;

  // Revoked certificates for bottom alert banner
  const revokedCerts = certificates.filter((c) => c.status === 'REVOKED');

  // Table rows: exclude the featured active request ONLY if we want it separate or keep all?
  // Keeping all non-active or all requests cleanly in table — let's show all requests except if duplicate? Actually showing all other requests (or all requests) is great; let's show all requests that are not the active stepper OR all requests! Showing all requests except the featured one or showing all requests: in the reference screenshot, the stepper shows Industrial Pressure Gauge (Under inspection) and the table shows the other 3 rows (Digital Analytical Balance Certified, Medical Infrared Thermometer Pending, Fuel Dispenser Flow Meter Revoked). Showing all requests (or excluding `activeRequest?.id` if desired) — showing all requests ensures nothing is hidden, OR excluding `activeRequest` when `requests.length > 1`? Better to show all requests so users always see every row in the table!
  const getRowDisplayStatus = (req) => {
    if (req.status === 'APPROVED' && req.certificateNumber) {
      const cert = certByNumber.get(req.certificateNumber);
      if (cert?.status === 'REVOKED') return { status: 'REVOKED', label: 'Revoked', cert };
      if (cert?.status === 'EXPIRED') return { status: 'EXPIRED', label: 'Expired', cert };
      return { status: 'CERTIFIED', label: 'Certified', cert };
    }
    return { status: req.status, label: null, cert: null };
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-[#1C1E24]">My requests</h1>
        <Link
          to="/applicant/instruments"
          className="btn-primary inline-flex items-center justify-center rounded-lg px-4 py-2.5 text-sm font-semibold"
        >
          Register instrument
        </Link>
      </div>

      {/* Featured Active Progress Stepper Card */}
      {activeRequest && (
        <div className="civic-card p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="text-sm">
              <span className="font-bold text-[#1C1E24]">{activeRequest.instrumentName}</span>
              <span className="text-[#5C606A]"> &middot; {activeRequest.serialNumber}</span>
            </div>
            <StatusBadge status={activeRequest.status} />
          </div>

          {/* 4-Step Horizontal Stepper */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
            {/* Step 1: Submitted */}
            <div className="flex flex-col items-center">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#23262E] text-xs font-bold text-white">
                1
              </div>
              <p className="mt-2 text-xs font-medium text-[#1C1E24]">Submitted</p>
            </div>

            {/* Step 2: Inspector assigned */}
            <div className="flex flex-col items-center">
              <div
                className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold ${
                  activeRequest.inspectorBadge
                    ? 'bg-[#23262E] text-white'
                    : 'bg-[#F3F2EE] text-[#7A7E87] border border-[#E5E4DF]'
                }`}
              >
                2
              </div>
              <p className="mt-2 text-xs font-medium text-[#1C1E24]">Inspector assigned</p>
              {activeRequest.inspectorBadge && (
                <p className="mt-0.5 text-[11px] text-[#5C606A]">{activeRequest.inspectorBadge}</p>
              )}
            </div>

            {/* Step 3: Inspection visit */}
            <div className="flex flex-col items-center">
              <div
                className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold ${
                  activeRequest.status === 'UNDER_INSPECTION'
                    ? 'border-2 border-[#1D5BB3] bg-white text-[#1D5BB3]'
                    : 'bg-[#F3F2EE] text-[#7A7E87] border border-[#E5E4DF]'
                }`}
              >
                3
              </div>
              <p
                className={`mt-2 text-xs ${
                  activeRequest.status === 'UNDER_INSPECTION'
                    ? 'font-bold text-[#1C1E24]'
                    : 'font-medium text-[#7A7E87]'
                }`}
              >
                Inspection visit
              </p>
              <p className="mt-0.5 text-[11px] text-[#5C606A]">
                {activeRequest.status === 'UNDER_INSPECTION' ? 'In progress' : 'Scheduled after assignment'}
              </p>
            </div>

            {/* Step 4: Decision */}
            <div className="flex flex-col items-center">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F3F2EE] text-xs font-bold text-[#7A7E87] border border-[#E5E4DF]">
                4
              </div>
              <p className="mt-2 text-xs font-medium text-[#7A7E87]">Decision</p>
            </div>
          </div>
        </div>
      )}

      {/* Requests & Certificates Table */}
      <div className="civic-card overflow-hidden">
        {requests.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#5C606A]">
            No verification requests yet. Click &ldquo;Register instrument&rdquo; to begin.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#E5E4DF] bg-[#F7F6F2]/50 text-xs uppercase tracking-wider text-[#6B707A]">
                <tr>
                  <th className="px-6 py-3.5 font-semibold">Instrument</th>
                  <th className="px-6 py-3.5 font-semibold">Serial</th>
                  <th className="px-6 py-3.5 font-semibold">Status</th>
                  <th className="px-6 py-3.5 font-semibold">Certificate</th>
                  <th className="px-6 py-3.5 text-right font-semibold"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFECE6]">
                {requests.map((req) => {
                  const { status, label, cert } = getRowDisplayStatus(req);
                  const isActiveCert = status === 'CERTIFIED' && req.certificateNumber;
                  const canRenew =
                    status === 'REVOKED' || status === 'EXPIRED' || req.status === 'REJECTED';

                  return (
                    <tr key={req.id} className="hover:bg-[#F7F6F2]/40 transition">
                      <td className="px-6 py-4 font-medium text-[#1C1E24]">{req.instrumentName}</td>
                      <td className="px-6 py-4 font-mono text-xs text-[#5C606A]">{req.serialNumber}</td>
                      <td className="px-6 py-4">
                        <StatusBadge status={status} label={label} />
                      </td>
                      <td className="px-6 py-4 text-xs text-[#5C606A]">
                        {req.certificateNumber ? (
                          <span className="font-mono text-[#1C1E24]">{req.certificateNumber}</span>
                        ) : req.inspectorBadge ? (
                          <span>Inspector {req.inspectorBadge}</span>
                        ) : (
                          <span>Awaiting inspector</span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-right">
                        {isActiveCert && (
                          <button
                            onClick={() => handleDownload(req.certificateNumber)}
                            disabled={downloadingCert === req.certificateNumber}
                            className="btn-primary rounded-lg px-4 py-2 text-xs font-semibold disabled:opacity-50 cursor-pointer"
                          >
                            {downloadingCert === req.certificateNumber ? 'Downloading...' : 'Download PDF'}
                          </button>
                        )}
                        {canRenew && (
                          <button
                            onClick={() => {
                              setRenewalTarget(req);
                              setRenewalNotes('');
                            }}
                            className="btn-secondary rounded-lg px-4 py-2 text-xs font-medium cursor-pointer"
                          >
                            Request renewal
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Revocation Alert Banner */}
      {revokedCerts.map((cert) => (
        <div
          key={cert.id}
          className="rounded-xl border border-[#DC2626] bg-[#FEF2F2] px-5 py-4 text-sm text-[#B91C1C]"
        >
          <span className="font-bold">Revoked: {cert.instrumentName}.</span>{' '}
          <span>
            Reason from the authority: {cert.revocationReason || 'Revoked by Central Metrology Authority.'}
          </span>
        </div>
      ))}

      {/* Quick Renewal Modal */}
      {renewalTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
          <div className="civic-card w-full max-w-md p-6">
            <div className="flex items-center justify-between pb-3 border-b border-[#E5E4DF]">
              <h2 className="text-lg font-bold text-[#1C1E24]">Request renewal</h2>
              <button
                onClick={() => setRenewalTarget(null)}
                className="rounded-lg p-1 text-[#5C606A] hover:bg-[#F3F2EE] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleRenewalSubmit} className="mt-4 space-y-4">
              <div className="rounded-lg border border-[#E5E4DF] bg-[#F7F6F2] p-3 text-xs">
                <p className="font-semibold text-[#1C1E24]">{renewalTarget.instrumentName}</p>
                <p className="mt-0.5 font-mono text-[#5C606A]">{renewalTarget.serialNumber}</p>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#5C606A] mb-1.5">
                  Renewal notes
                </label>
                <textarea
                  rows={3}
                  value={renewalNotes}
                  onChange={(e) => setRenewalNotes(e.target.value)}
                  placeholder="Describe corrective maintenance or recalibration readiness..."
                  className="civic-input w-full rounded-lg px-3 py-2 text-sm"
                />
              </div>
              <div className="flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setRenewalTarget(null)}
                  className="btn-secondary rounded-lg px-4 py-2 text-sm font-medium cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingRenewal}
                  className="btn-primary rounded-lg px-4 py-2 text-sm font-semibold disabled:opacity-50 cursor-pointer"
                >
                  {submittingRenewal ? 'Submitting...' : 'Submit renewal'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
