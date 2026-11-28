import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Cpu, Clock, ShieldCheck, AlertTriangle } from 'lucide-react';
import toast from 'react-hot-toast';
import { getMyCertificates, getMyInstruments, getMyRequests } from '../../api/applicantApi';
import KpiCard from '../../components/KpiCard';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';

export default function ApplicantDashboardPage() {
  const [instruments, setInstruments] = useState([]);
  const [requests, setRequests] = useState([]);
  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [instData, reqData, certData] = await Promise.all([
          getMyInstruments(),
          getMyRequests(),
          getMyCertificates(),
        ]);
        setInstruments(instData);
        setRequests(reqData);
        setCertificates(certData);
      } catch (err) {
        toast.error(err.response?.data?.message || 'Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) {
    return <LoadingSpinner label="Loading applicant workspace..." />;
  }

  const pendingOrInspectionCount = requests.filter(
    (r) => r.status === 'PENDING' || r.status === 'UNDER_INSPECTION'
  ).length;
  const activeCertsCount = certificates.filter((c) => c.status === 'ACTIVE').length;
  const revokedOrExpiredCount = certificates.filter(
    (c) => c.status === 'REVOKED' || c.status === 'EXPIRED'
  ).length;

  const recentRequests = requests.slice(0, 6);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#1C1E24]">Applicant dashboard</h1>
          <p className="mt-1 text-sm text-[#5C606A]">
            Manage your registered instruments, calibration requests, and active certificates.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            to="/applicant/instruments"
            className="btn-primary rounded-lg px-4 py-2.5 text-sm font-semibold"
          >
            Register instrument
          </Link>
          <Link
            to="/applicant/certificates"
            className="btn-secondary rounded-lg px-4 py-2.5 text-sm font-medium"
          >
            My certificates
          </Link>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          icon={Cpu}
          label="Total Instruments"
          value={instruments.length}
          subtitle="Registered in portal"
          accent="charcoal"
        />
        <KpiCard
          icon={Clock}
          label="Pending / Inspection"
          value={pendingOrInspectionCount}
          subtitle="Active verification queue"
          accent="blue"
        />
        <KpiCard
          icon={ShieldCheck}
          label="Active Certificates"
          value={activeCertsCount}
          subtitle="Valid & verified"
          accent="emerald"
        />
        <KpiCard
          icon={AlertTriangle}
          label="Revoked / Expired"
          value={revokedOrExpiredCount}
          subtitle="Requires renewal or review"
          accent="rose"
        />
      </div>

      {/* Recent Requests Summary */}
      <div className="civic-card overflow-hidden">
        <div className="flex items-center justify-between border-b border-[#E5E4DF] px-6 py-4">
          <h2 className="text-base font-semibold text-[#1C1E24]">Recent verification requests</h2>
          <Link
            to="/applicant/requests"
            className="text-xs font-semibold text-[#1D5BB3] hover:underline"
          >
            View all &rarr;
          </Link>
        </div>

        {recentRequests.length === 0 ? (
          <div className="p-8 text-center text-sm text-[#5C606A]">
            No verification requests yet. Register an instrument to submit your first request.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#E5E4DF] bg-[#F7F6F2]/60 text-xs uppercase tracking-wider text-[#6B707A]">
                <tr>
                  <th className="px-6 py-3 font-semibold">Instrument</th>
                  <th className="px-6 py-3 font-semibold">Serial</th>
                  <th className="px-6 py-3 font-semibold">Type</th>
                  <th className="px-6 py-3 font-semibold">Inspector</th>
                  <th className="px-6 py-3 font-semibold">Status</th>
                  <th className="px-6 py-3 font-semibold">Submitted</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFECE6]">
                {recentRequests.map((req) => (
                  <tr key={req.id} className="hover:bg-[#F7F6F2]/50 transition">
                    <td className="px-6 py-4 font-medium text-[#1C1E24]">{req.instrumentName}</td>
                    <td className="px-6 py-4 font-mono text-xs text-[#5C606A]">{req.serialNumber}</td>
                    <td className="px-6 py-4 text-[#5C606A]">{req.requestType}</td>
                    <td className="px-6 py-4 text-[#5C606A]">
                      {req.inspectorName ? `${req.inspectorName} (${req.inspectorBadge})` : 'Unassigned'}
                    </td>
                    <td className="px-6 py-4">
                      <StatusBadge status={req.status} />
                    </td>
                    <td className="px-6 py-4 text-xs text-[#7A7E87]">
                      {req.submittedAt ? new Date(req.submittedAt).toLocaleDateString() : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
