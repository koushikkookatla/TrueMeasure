import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Cpu,
  Clock,
  Microscope,
  ShieldCheck,
  CalendarClock,
  Percent,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { getAuditLogs, getDashboardStats } from '../../api/adminApi';
import AdminLayout from '../../components/AdminLayout';
import KpiCard from '../../components/KpiCard';
import LoadingSpinner from '../../components/LoadingSpinner';

export default function AdminDashboardPage() {
  const [stats, setStats] = useState(null);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [statsData, logsData] = await Promise.all([getDashboardStats(), getAuditLogs()]);
        setStats(statsData);
        setLogs(logsData.slice(0, 6));
      } catch (err) {
        toast.error(err.response?.data?.message || 'Failed to load admin dashboard');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  return (
    <AdminLayout>
      {loading ? (
        <LoadingSpinner label="Loading admin console..." />
      ) : (
        <div className="space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-[#1C1E24]">Dashboard</h1>
              <p className="mt-1 text-sm text-[#5C606A]">
                Real-time overview of calibration throughput, certificate lifecycle, and compliance.
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <Link
                to="/admin/requests"
                className="btn-primary rounded-lg px-4 py-2 text-xs font-semibold"
              >
                Verification queue
              </Link>
              <Link
                to="/admin/inspectors"
                className="btn-secondary rounded-lg px-4 py-2 text-xs font-semibold"
              >
                Field inspectors
              </Link>
              <Link
                to="/admin/certificates"
                className="btn-secondary rounded-lg px-4 py-2 text-xs font-semibold"
              >
                Certificate registry
              </Link>
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <KpiCard
              icon={Cpu}
              label="Total Instruments"
              value={stats?.totalInstruments ?? 0}
              subtitle="Registered across all labs"
              accent="charcoal"
            />
            <KpiCard
              icon={Clock}
              label="Pending Queue"
              value={stats?.pendingRequests ?? 0}
              subtitle="Awaiting inspector assignment"
              accent="blue"
            />
            <KpiCard
              icon={Microscope}
              label="Under Inspection"
              value={stats?.underInspectionRequests ?? 0}
              subtitle="Assigned to field inspectors"
              accent="blue"
            />
            <KpiCard
              icon={ShieldCheck}
              label="Active Certificates"
              value={stats?.activeCertificates ?? 0}
              subtitle={`${stats?.revokedCertificates ?? 0} revoked · ${stats?.expiredCertificates ?? 0} expired`}
              accent="emerald"
            />
            <KpiCard
              icon={CalendarClock}
              label="Expiring in 30 Days"
              value={stats?.expiringWithin30Days ?? 0}
              subtitle="Upcoming renewal candidates"
              accent="amber"
            />
            <KpiCard
              icon={Percent}
              label="Inspection Pass Rate"
              value={`${stats?.passRatePercentage ?? 0}%`}
              subtitle="Historical compliance rate"
              accent="emerald"
            />
          </div>

          {/* Live Recent Activity */}
          <div className="civic-card overflow-hidden">
            <div className="flex items-center justify-between border-b border-[#E5E4DF] px-6 py-4">
              <h2 className="text-base font-semibold text-[#1C1E24]">Recent activity</h2>
              <Link
                to="/admin/audit-logs"
                className="text-xs font-semibold text-[#1D5BB3] hover:underline"
              >
                Full audit log &rarr;
              </Link>
            </div>

            {logs.length === 0 ? (
              <div className="p-8 text-center text-sm text-[#5C606A]">No audit activity recorded yet.</div>
            ) : (
              <div className="divide-y divide-[#EFECE6]">
                {logs.map((log) => (
                  <div
                    key={log.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-6 py-3.5"
                  >
                    <div className="space-y-0.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-md border border-[#E5E4DF] bg-[#F7F6F2] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#1C1E24]">
                          {log.action}
                        </span>
                        <span className="text-xs font-medium text-[#1C1E24]">{log.actorName}</span>
                        <span className="text-[11px] text-[#7A7E87]">({log.actorRole})</span>
                      </div>
                      <p className="text-xs text-[#5C606A]">{log.details}</p>
                    </div>
                    <span className="text-[11px] text-[#7A7E87] shrink-0">
                      {log.createdAt ? new Date(log.createdAt).toLocaleString() : '—'}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
