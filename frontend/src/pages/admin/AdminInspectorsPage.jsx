import { useEffect, useState } from 'react';
import { Plus, Power, Users, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { createInspector, getInspectors, toggleInspectorStatus } from '../../api/adminApi';
import AdminLayout from '../../components/AdminLayout';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';

const EMPTY_INSPECTOR = {
  fullName: '',
  badgeNumber: '',
  department: '',
  specialization: '',
  phone: '',
};

export default function AdminInspectorsPage() {
  const [inspectors, setInspectors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_INSPECTOR);
  const [saving, setSaving] = useState(false);

  const loadInspectors = async () => {
    try {
      const data = await getInspectors();
      setInspectors(data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load inspectors');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInspectors();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await createInspector(form);
      toast.success('Field inspector added');
      setModalOpen(false);
      setForm(EMPTY_INSPECTOR);
      await loadInspectors();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add inspector');
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (insp) => {
    try {
      await toggleInspectorStatus(insp.id, !insp.active);
      toast.success(`${insp.fullName} marked ${!insp.active ? 'Active' : 'Inactive'}`);
      await loadInspectors();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update inspector status');
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[#1C1E24]">Field inspectors</h1>
            <p className="mt-1 text-sm text-[#5C606A]">
              Manage certified metrology field inspectors available for assignment.
            </p>
          </div>
          <button
            onClick={() => setModalOpen(true)}
            className="btn-primary inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>Add field inspector</span>
          </button>
        </div>

        {loading ? (
          <LoadingSpinner label="Loading field inspectors..." />
        ) : inspectors.length === 0 ? (
          <div className="civic-card p-12 text-center">
            <Users className="mx-auto h-10 w-10 text-[#7A7E87]" />
            <p className="mt-3 text-sm text-[#5C606A]">No field inspectors found.</p>
          </div>
        ) : (
          <div className="civic-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#E5E4DF] bg-[#F7F6F2]/50 text-xs uppercase tracking-wider text-[#6B707A]">
                  <tr>
                    <th className="px-6 py-3.5 font-semibold">Badge</th>
                    <th className="px-6 py-3.5 font-semibold">Full name</th>
                    <th className="px-6 py-3.5 font-semibold">Department</th>
                    <th className="px-6 py-3.5 font-semibold">Specialization</th>
                    <th className="px-6 py-3.5 font-semibold">Phone</th>
                    <th className="px-6 py-3.5 font-semibold">Status</th>
                    <th className="px-6 py-3.5 text-right font-semibold">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFECE6]">
                  {inspectors.map((insp) => (
                    <tr key={insp.id} className="hover:bg-[#F7F6F2]/50 transition">
                      <td className="px-6 py-4 font-mono text-xs font-semibold text-[#1C1E24]">
                        {insp.badgeNumber}
                      </td>
                      <td className="px-6 py-4 font-medium text-[#1C1E24]">{insp.fullName}</td>
                      <td className="px-6 py-4 text-[#5C606A]">{insp.department || '—'}</td>
                      <td className="px-6 py-4 text-[#5C606A]">{insp.specialization || '—'}</td>
                      <td className="px-6 py-4 text-[#5C606A]">{insp.phone || '—'}</td>
                      <td className="px-6 py-4">
                        <StatusBadge
                          status={insp.active ? 'ACTIVE' : 'REVOKED'}
                          label={insp.active ? 'Active' : 'Inactive'}
                        />
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button
                          onClick={() => handleToggle(insp)}
                          className="btn-secondary inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer"
                        >
                          <Power className="h-3.5 w-3.5" />
                          <span>{insp.active ? 'Deactivate' : 'Activate'}</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Add Inspector Modal */}
        {modalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
            <div className="civic-card w-full max-w-md p-6">
              <div className="flex items-center justify-between pb-4 border-b border-[#E5E4DF]">
                <h2 className="text-lg font-bold text-[#1C1E24]">Add field inspector</h2>
                <button
                  onClick={() => setModalOpen(false)}
                  className="rounded-lg p-1 text-[#5C606A] hover:bg-[#F3F2EE] cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <form onSubmit={handleCreate} className="mt-4 space-y-3.5">
                <div>
                  <label className="block text-xs font-medium text-[#5C606A] mb-1">Full name *</label>
                  <input
                    required
                    value={form.fullName}
                    onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                    placeholder="Ananya Krishnan"
                    className="civic-input w-full rounded-lg px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5C606A] mb-1">Badge number *</label>
                  <input
                    required
                    value={form.badgeNumber}
                    onChange={(e) => setForm({ ...form, badgeNumber: e.target.value })}
                    placeholder="INSP-407"
                    className="civic-input w-full rounded-lg px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5C606A] mb-1">Department</label>
                  <input
                    value={form.department}
                    onChange={(e) => setForm({ ...form, department: e.target.value })}
                    placeholder="Electrical Metrology"
                    className="civic-input w-full rounded-lg px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5C606A] mb-1">Specialization</label>
                  <input
                    value={form.specialization}
                    onChange={(e) => setForm({ ...form, specialization: e.target.value })}
                    placeholder="Oscilloscopes & Multimeters"
                    className="civic-input w-full rounded-lg px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5C606A] mb-1">Phone</label>
                  <input
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="+91-99100-40404"
                    className="civic-input w-full rounded-lg px-3 py-2 text-sm"
                  />
                </div>

                <div className="flex justify-end gap-3 pt-3 border-t border-[#E5E4DF]">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="btn-secondary rounded-lg px-4 py-2 text-sm font-medium cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="btn-primary rounded-lg px-5 py-2 text-sm font-semibold disabled:opacity-50 cursor-pointer"
                  >
                    {saving ? 'Adding...' : 'Add inspector'}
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
