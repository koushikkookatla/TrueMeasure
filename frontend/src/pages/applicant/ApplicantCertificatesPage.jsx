import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Download, ExternalLink, Award } from 'lucide-react';
import toast from 'react-hot-toast';
import { downloadCertificatePdf, getMyCertificates } from '../../api/applicantApi';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';

export default function ApplicantCertificatesPage() {
  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [downloadingCert, setDownloadingCert] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const data = await getMyCertificates();
        setCertificates(data);
      } catch (err) {
        toast.error(err.response?.data?.message || 'Failed to load certificates');
      } finally {
        setLoading(false);
      }
    };
    load();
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

  if (loading) {
    return <LoadingSpinner label="Loading certificates..." />;
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#1C1E24]">My certificates</h1>
        <p className="mt-1 text-sm text-[#5C606A]">
          Download official QR-enabled calibration certificates or share public verification links.
        </p>
      </div>

      {certificates.length === 0 ? (
        <div className="civic-card p-12 text-center">
          <Award className="mx-auto h-10 w-10 text-[#7A7E87]" />
          <h3 className="mt-3 text-base font-semibold text-[#1C1E24]">No certificates issued yet</h3>
          <p className="mt-1 text-sm text-[#5C606A]">
            Certificates appear here automatically once an inspection passes.
          </p>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {certificates.map((cert) => (
            <div key={cert.id} className="civic-card p-6 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="font-mono text-sm font-bold text-[#1C1E24]">
                    {cert.certificateNumber}
                  </span>
                  <h2 className="mt-1 text-lg font-semibold text-[#1C1E24]">{cert.instrumentName}</h2>
                  <p className="font-mono text-xs text-[#5C606A]">{cert.serialNumber}</p>
                </div>
                <StatusBadge status={cert.status} />
              </div>

              <div className="grid grid-cols-2 gap-3 rounded-lg border border-[#E5E4DF] bg-[#F7F6F2] p-3.5 text-xs">
                <div>
                  <span className="text-[#7A7E87] block">Issue date</span>
                  <span className="mt-0.5 block font-semibold text-[#1C1E24]">{cert.issueDate}</span>
                </div>
                <div>
                  <span className="text-[#7A7E87] block">Expiry date</span>
                  <span className="mt-0.5 block font-semibold text-[#1C1E24]">{cert.expiryDate}</span>
                </div>
              </div>

              {cert.revocationReason && (
                <div className="rounded-lg border border-[#DC2626] bg-[#FEF2F2] p-3 text-xs text-[#B91C1C]">
                  <span className="font-semibold">Revocation reason:</span> {cert.revocationReason}
                </div>
              )}

              <div className="flex flex-wrap gap-2.5 pt-2 border-t border-[#EFECE6]">
                <button
                  onClick={() => handleDownload(cert.certificateNumber)}
                  disabled={downloadingCert === cert.certificateNumber}
                  className="btn-primary flex-1 inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-xs font-semibold disabled:opacity-50 cursor-pointer"
                >
                  <Download className="h-4 w-4" />
                  <span>
                    {downloadingCert === cert.certificateNumber ? 'Generating PDF...' : 'Download official PDF'}
                  </span>
                </button>
                <Link
                  to={`/verify/${encodeURIComponent(cert.certificateNumber)}`}
                  className="btn-secondary inline-flex items-center justify-center gap-1.5 rounded-lg px-4 py-2.5 text-xs font-semibold"
                >
                  <ExternalLink className="h-4 w-4" />
                  <span>Verify link</span>
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
