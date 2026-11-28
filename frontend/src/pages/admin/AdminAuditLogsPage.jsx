import { useEffect, useState } from 'react';
import { ShieldAlert } from 'lucide-react';
import toast from 'react-hot-toast';
import { getAuditLogs } from '../../api/adminApi';
import AdminLayout from '../../components/AdminLayout';
import LoadingSpinner from '../../components/LoadingSpinner';

const ACTION_BADGE = {
  ADD_INSPECTOR: 'bg-[#E8F1FC] text-[#1D5BB3]',
  ASSIGN_INSPECTOR: 'bg-[#FEF3C7] text-[#B45309]',
  REVIEW_REQUEST: 'bg-[#F3F2EE] text-[#23262E]',
  ISSUE_CERTIFICATE: 'bg-[#E7F6EC] text-[#157347]',
  REVOKE_CERTIFICATE: 'bg-[#FCEAEA] text-[#B91C1C]',
};

export default function AdminAuditLogsPage() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const data = await getAuditLogs();
        setLogs(data);
      } catch (err) {
        toast.error(err.response?.data?.message || 'Failed to load audit logs');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-[#1C1E24]">Audit logs</h1>
          <p className="mt-1 text-sm text-[#5C606A]">
            Chronological immutable trail of inspector assignments, reviews, issuances, and revocations.
          </p>
        </div>

        {loading ? (
          <LoadingSpinner label="Loading compliance audit logs..." />
        ) : logs.length === 0 ? (
          <div className="civic-card p-12 text-center">
            <ShieldAlert className="mx-auto h-10 w-10 text-[#7A7E87]" />
            <p className="mt-3 text-sm text-[#5C606A]">No audit logs found.</p>
          </div>
        ) : (
          <div className="civic-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#E5E4DF] bg-[#F7F6F2]/50 text-xs uppercase tracking-wider text-[#6B707A]">
                  <tr>
                    <th className="px-5 py-3.5 font-semibold">Timestamp</th>
                    <th className="px-5 py-3.5 font-semibold">Actor</th>
                    <th className="px-5 py-3.5 font-semibold">Action</th>
                    <th className="px-5 py-3.5 font-semibold">Entity</th>
                    <th className="px-5 py-3.5 font-semibold">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFECE6]">
                  {logs.map((log) => {
                    const badgeStyle = ACTION_BADGE[log.action] || 'bg-[#F3F2EE] text-[#5C606A]';
                    return (
                      <tr key={log.id} className="hover:bg-[#F7F6F2]/50 transition">
                        <td className="px-5 py-4 text-xs text-[#7A7E87] whitespace-nowrap">
                          {log.createdAt ? new Date(log.createdAt).toLocaleString() : '—'}
                        </td>
                        <td className="px-5 py-4">
                          <p className="font-medium text-[#1C1E24]">{log.actorName}</p>
                          <p className="text-[11px] uppercase tracking-wider text-[#7A7E87]">{log.actorRole}</p>
                        </td>
                        <td className="px-5 py-4">
                          <span
                            className={`inline-block rounded-full px-2.5 py-0.5 font-mono text-xs font-semibold ${badgeStyle}`}
                          >
                            {log.action}
                          </span>
                        </td>
                        <td className="px-5 py-4 font-mono text-xs text-[#5C606A]">
                          {log.entityType} #{log.entityId}
                        </td>
                        <td className="px-5 py-4 text-xs text-[#5C606A]">{log.details}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
