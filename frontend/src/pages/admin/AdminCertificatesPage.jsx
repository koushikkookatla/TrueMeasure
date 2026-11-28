import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Download, ExternalLink, Ban, X } from 'lucide-react';
import toast from 'react-hot-toast';
import {
  downloadAdminCertificatePdf,
  getAdminCertificates,
  revokeCertificate,
} from '../../api/adminApi';
import AdminLayout from '../../components/AdminLayout';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';

const STATUS_FILTERS = [
  { key: 'ALL', label: 'All' },
  { key: 'ACTIVE', label: 'Active' },
  { key: 'REVOKED', label: 'Revoked' },
  { key: 'EXPIRED', label: 'Expired' },
];

export default function AdminCertificatesPage() {
  const [certificates, setCertificates] = useState([]);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [downloadingCert, setDownloadingCert] = useState('');

  // Revoke Modal
  const [revokeTarget, setRevokeTarget] = useState(null);
  const [revokeReason, setRevokeReason] = useState('');
  const [revoking, setRevoking] = useState(false);

  const loadCertificates = async (status = statusFilter, searchTerm = search) => {
    setLoading(true);
    try {
      const data = await getAdminCertificates({
        status: status === 'ALL' ? '' : status,
        search: searchTerm.trim(),
      });
      setCertificates(data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load certificates');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      loadCertificates(statusFilter, search);
    }, 250);
    return () => clearTimeout(timer);
  }, [statusFilter, search]);

  const handleDownload = async (certNo) => {
    setDownloadingCert(certNo);
    try {
      await downloadAdminCertificatePdf(certNo);
      toast.success(`Downloaded ${certNo}.pdf`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to download PDF');
    } finally {
      setDownloadingCert('');
    }
  };

  const handleRevoke = async (e) => {
    e.preventDefault();
    if (!revokeTarget) return;
    setRevoking(true);
    try {
      await revokeCertificate(revokeTarget.certificateNumber, revokeReason);
      toast.success(`Certificate ${revokeTarget.certificateNumber} revoked`);
      setRevokeTarget(null);
      setRevokeReason('');
      await loadCertificates(statusFilter, search);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to revoke certificate');
    } finally {
      setRevoking(false);
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-[#1C1E24]">Certificate registry</h1>
          <p className="mt-1 text-sm text-[#5C606A]">
            Search issued certificates, download official PDFs, or revoke compromised instruments.
          </p>
        </div>

        {/* Search & Status Filters */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7A7E87]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by cert number or serial number..."
              className="civic-input w-full rounded-lg py-2.5 pl-10 pr-4 text-sm"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {STATUS_FILTERS.map((f) => (
              <button
                key={f.key}
                onClick={() => setStatusFilter(f.key)}
                className={`rounded-lg px-3.5 py-2 text-xs font-medium transition cursor-pointer ${
                  statusFilter === f.key ? 'btn-primary' : 'btn-secondary'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <LoadingSpinner label="Loading certificate registry..." />
        ) : certificates.length === 0 ? (
          <div className="civic-card p-12 text-center text-sm text-[#5C606A]">
            No certificates match your search criteria.
          </div>
        ) : (
          <div className="civic-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#E5E4DF] bg-[#F7F6F2]/50 text-xs uppercase tracking-wider text-[#6B707A]">
                  <tr>
                    <th className="px-5 py-3.5 font-semibold">Certificate no</th>
                    <th className="px-5 py-3.5 font-semibold">Instrument &amp; serial</th>
                    <th className="px-5 py-3.5 font-semibold">Applicant</th>
                    <th className="px-5 py-3.5 font-semibold">Validity</th>
                    <th className="px-5 py-3.5 font-semibold">Status</th>
                    <th className="px-5 py-3.5 text-right font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFECE6]">
                  {certificates.map((cert) => (
                    <tr key={cert.id} className="hover:bg-[#F7F6F2]/50 transition">
                      <td className="px-5 py-4 font-mono text-xs font-semibold text-[#1C1E24]">
                        {cert.certificateNumber}
                      </td>
                      <td className="px-5 py-4">
                        <p className="font-medium text-[#1C1E24]">{cert.instrumentName}</p>
                        <p className="font-mono text-xs text-[#5C606A]">{cert.serialNumber}</p>
                      </td>
                      <td className="px-5 py-4 text-[#5C606A]">{cert.applicantName}</td>
                      <td className="px-5 py-4 text-xs text-[#5C606A]">
                        <div>{cert.issueDate}</div>
                        <div className="text-[#7A7E87]">to {cert.expiryDate}</div>
                      </td>
                      <td className="px-5 py-4">
                        <StatusBadge status={cert.status} />
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => handleDownload(cert.certificateNumber)}
                            disabled={downloadingCert === cert.certificateNumber}
                            className="btn-secondary inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium disabled:opacity-50 cursor-pointer"
                          >
                            <Download className="h-3.5 w-3.5" />
                            <span>PDF</span>
                          </button>
                          <Link
                            to={`/verify/${encodeURIComponent(cert.certificateNumber)}`}
                            className="btn-secondary inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                            <span>Verify</span>
                          </Link>
                          {cert.status === 'ACTIVE' && (
                            <button
                              onClick={() => {
                                setRevokeTarget(cert);
                                setRevokeReason('');
                              }}
                              className="inline-flex items-center gap-1 rounded-lg border border-[#FCA5A5] bg-[#FCEAEA] px-2.5 py-1.5 text-xs font-semibold text-[#B91C1C] hover:bg-[#FAD4D4] cursor-pointer"
                            >
                              <Ban className="h-3.5 w-3.5" />
                              <span>Revoke</span>
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Revoke Modal */}
        {revokeTarget && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
            <div className="civic-card w-full max-w-md p-6">
              <div className="flex items-center justify-between pb-4 border-b border-[#E5E4DF]">
                <h2 className="text-lg font-bold text-[#B91C1C]">Revoke certificate</h2>
                <button
                  onClick={() => setRevokeTarget(null)}
                  className="rounded-lg p-1 text-[#5C606A] hover:bg-[#F3F2EE] cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <form onSubmit={handleRevoke} className="mt-4 space-y-4">
                <div className="rounded-lg border border-[#FCA5A5] bg-[#FCEAEA] p-3 text-xs text-[#B91C1C]">
                  You are about to permanently revoke{' '}
                  <span className="font-mono font-bold">{revokeTarget.certificateNumber}</span> (
                  {revokeTarget.instrumentName}).
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#5C606A] mb-1">
                    Mandatory revocation reason *
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={revokeReason}
                    onChange={(e) => setRevokeReason(e.target.value)}
                    placeholder="e.g. Calibration seal broken during surprise audit"
                    className="civic-input w-full rounded-lg px-3 py-2 text-sm"
                  />
                </div>

                <div className="flex justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setRevokeTarget(null)}
                    className="btn-secondary rounded-lg px-4 py-2 text-sm font-medium cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={revoking}
                    className="rounded-lg bg-[#B91C1C] px-5 py-2 text-sm font-semibold text-white hover:bg-[#991B1B] disabled:opacity-50 cursor-pointer"
                  >
                    {revoking ? 'Revoking...' : 'Confirm revoke'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
