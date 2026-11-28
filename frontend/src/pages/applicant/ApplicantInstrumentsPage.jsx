import { useEffect, useState } from 'react';
import { Plus, Edit3, Send, Cpu, X, ShieldCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import {
  createInstrument,
  createVerificationRequest,
  getMyCertificates,
  getMyInstruments,
  updateInstrument,
} from '../../api/applicantApi';
import LoadingSpinner from '../../components/LoadingSpinner';

const EMPTY_INSTRUMENT = {
  serialNumber: '',
  instrumentName: '',
  category: '',
  manufacturer: '',
  model: '',
  measurementRange: '',
  location: '',
};

export default function ApplicantInstrumentsPage() {
  const [instruments, setInstruments] = useState([]);
  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(true);

  const [formModalOpen, setFormModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_INSTRUMENT);
  const [saving, setSaving] = useState(false);

  const [reqModalInstrument, setReqModalInstrument] = useState(null);
  const [reqType, setReqType] = useState('NEW');
  const [reqNotes, setReqNotes] = useState('');
  const [submittingReq, setSubmittingReq] = useState(false);

  const loadInstruments = async () => {
    try {
      const [instData, certData] = await Promise.all([getMyInstruments(), getMyCertificates()]);
      setInstruments(instData);
      setCertificates(certData);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load instruments');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInstruments();
  }, []);

  const openCreateModal = () => {
    setEditingId(null);
    setForm(EMPTY_INSTRUMENT);
    setFormModalOpen(true);
  };

  const openEditModal = (inst) => {
    setEditingId(inst.id);
    setForm({
      serialNumber: inst.serialNumber || '',
      instrumentName: inst.instrumentName || '',
      category: inst.category || '',
      manufacturer: inst.manufacturer || '',
      model: inst.model || '',
      measurementRange: inst.measurementRange || '',
      location: inst.location || '',
    });
    setFormModalOpen(true);
  };

  const handleSaveInstrument = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingId) {
        await updateInstrument(editingId, form);
        toast.success('Instrument updated');
      } else {
        await createInstrument(form);
        toast.success('Instrument registered');
      }
      setFormModalOpen(false);
      await loadInstruments();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save instrument');
    } finally {
      setSaving(false);
    }
  };

  const handleSubmitRequest = async (e) => {
    e.preventDefault();
    if (!reqModalInstrument) return;
    setSubmittingReq(true);
    try {
      await createVerificationRequest({
        instrumentId: reqModalInstrument.id,
        requestType: reqType,
        applicantNotes: reqNotes,
      });
      toast.success('Verification request submitted');
      setReqModalInstrument(null);
      setReqNotes('');
      setReqType('NEW');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit verification request');
    } finally {
      setSubmittingReq(false);
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading instruments..." />;
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#1C1E24]">My instruments</h1>
          <p className="mt-1 text-sm text-[#5C606A]">
            Register measuring equipment and submit verification or renewal requests.
          </p>
        </div>
        <button
          onClick={openCreateModal}
          className="btn-primary inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          <span>Register instrument</span>
        </button>
      </div>

      {instruments.length === 0 ? (
        <div className="civic-card p-12 text-center">
          <Cpu className="mx-auto h-10 w-10 text-[#7A7E87]" />
          <h3 className="mt-3 text-base font-semibold text-[#1C1E24]">No instruments registered</h3>
          <p className="mt-1 text-sm text-[#5C606A]">
            Click &ldquo;Register instrument&rdquo; to add your first calibration unit.
          </p>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {instruments.map((inst) => {
            const activeCert = certificates.find(
              (c) => c.instrumentId === inst.id && c.status === 'ACTIVE'
            );
            let hasValidActiveCertMoreThan30Days = false;
            if (activeCert?.expiryDate) {
              const exp = new Date(activeCert.expiryDate + 'T00:00:00');
              const threshold = new Date();
              threshold.setHours(0, 0, 0, 0);
              threshold.setDate(threshold.getDate() + 30);
              hasValidActiveCertMoreThan30Days = exp > threshold;
            }

            return (
              <div key={inst.id} className="civic-card p-6 flex flex-col justify-between gap-4">
                <div>
                  <span className="inline-block rounded-md border border-[#E5E4DF] bg-[#F7F6F2] px-2 py-0.5 font-mono text-xs text-[#5C606A]">
                    {inst.serialNumber}
                  </span>
                  <h2 className="mt-2 text-lg font-semibold text-[#1C1E24]">{inst.instrumentName}</h2>

                  <dl className="mt-4 space-y-1.5 text-xs">
                    <div className="flex justify-between gap-2">
                      <dt className="text-[#7A7E87]">Category</dt>
                      <dd className="text-[#1C1E24] font-medium">{inst.category || '—'}</dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-[#7A7E87]">Make / Model</dt>
                      <dd className="text-[#1C1E24] font-medium">
                        {[inst.manufacturer, inst.model].filter(Boolean).join(' / ') || '—'}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-[#7A7E87]">Range</dt>
                      <dd className="text-[#1C1E24] font-medium">{inst.measurementRange || '—'}</dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-[#7A7E87]">Location</dt>
                      <dd className="text-[#1C1E24] font-medium">{inst.location || '—'}</dd>
                    </div>
                  </dl>
                </div>

                <div className="flex items-center gap-2.5 pt-3 border-t border-[#EFECE6]">
                  <button
                    onClick={() => openEditModal(inst)}
                    className="btn-secondary inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold cursor-pointer"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    <span>Edit</span>
                  </button>
                  {hasValidActiveCertMoreThan30Days ? (
                    <span className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#E7F6EC] px-3 py-2 text-xs font-semibold text-[#157347]">
                      <ShieldCheck className="h-3.5 w-3.5" />
                      <span>Active Certificate Valid</span>
                    </span>
                  ) : (
                    <button
                      onClick={() => {
                        setReqModalInstrument(inst);
                        setReqType(activeCert ? 'RENEWAL' : 'NEW');
                        setReqNotes('');
                      }}
                      className="btn-primary flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold cursor-pointer"
                    >
                      <Send className="h-3.5 w-3.5" />
                      <span>Request verification</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Register / Edit Instrument Modal */}
      {formModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
          <div className="civic-card w-full max-w-lg p-6">
            <div className="flex items-center justify-between pb-4 border-b border-[#E5E4DF]">
              <h2 className="text-lg font-bold text-[#1C1E24]">
                {editingId ? 'Edit instrument' : 'Register new instrument'}
              </h2>
              <button
                onClick={() => setFormModalOpen(false)}
                className="rounded-lg p-1 text-[#5C606A] hover:bg-[#F3F2EE] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveInstrument} className="mt-4 space-y-3.5">
              <div className="grid gap-3.5 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-[#5C606A] mb-1">Serial number *</label>
                  <input
                    required
                    value={form.serialNumber}
                    onChange={(e) => setForm({ ...form, serialNumber: e.target.value })}
                    placeholder="SN-BAL-2026-05"
                    className="civic-input w-full rounded-lg px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5C606A] mb-1">Instrument name *</label>
                  <input
                    required
                    value={form.instrumentName}
                    onChange={(e) => setForm({ ...form, instrumentName: e.target.value })}
                    placeholder="Digital Analytical Balance"
                    className="civic-input w-full rounded-lg px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid gap-3.5 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-[#5C606A] mb-1">Category</label>
                  <input
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    placeholder="Mass / Pressure / Thermal"
                    className="civic-input w-full rounded-lg px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5C606A] mb-1">Measurement range</label>
                  <input
                    value={form.measurementRange}
                    onChange={(e) => setForm({ ...form, measurementRange: e.target.value })}
                    placeholder="0 - 220 g"
                    className="civic-input w-full rounded-lg px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid gap-3.5 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-[#5C606A] mb-1">Manufacturer</label>
                  <input
                    value={form.manufacturer}
                    onChange={(e) => setForm({ ...form, manufacturer: e.target.value })}
                    placeholder="Mettler Toledo"
                    className="civic-input w-full rounded-lg px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5C606A] mb-1">Model</label>
                  <input
                    value={form.model}
                    onChange={(e) => setForm({ ...form, model: e.target.value })}
                    placeholder="XPR205"
                    className="civic-input w-full rounded-lg px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#5C606A] mb-1">Location</label>
                <input
                  value={form.location}
                  onChange={(e) => setForm({ ...form, location: e.target.value })}
                  placeholder="Lab A - Cleanroom 1"
                  className="civic-input w-full rounded-lg px-3 py-2 text-sm"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-[#E5E4DF]">
                <button
                  type="button"
                  onClick={() => setFormModalOpen(false)}
                  className="btn-secondary rounded-lg px-4 py-2 text-sm font-medium cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="btn-primary rounded-lg px-5 py-2 text-sm font-semibold disabled:opacity-50 cursor-pointer"
                >
                  {saving ? 'Saving...' : editingId ? 'Update instrument' : 'Register'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Request Verification Modal */}
      {reqModalInstrument && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
          <div className="civic-card w-full max-w-md p-6">
            <div className="flex items-center justify-between pb-4 border-b border-[#E5E4DF]">
              <h2 className="text-lg font-bold text-[#1C1E24]">Submit verification request</h2>
              <button
                onClick={() => setReqModalInstrument(null)}
                className="rounded-lg p-1 text-[#5C606A] hover:bg-[#F3F2EE] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitRequest} className="mt-4 space-y-4">
              <div className="rounded-lg border border-[#E5E4DF] bg-[#F7F6F2] p-3 text-xs">
                <p className="font-semibold text-[#1C1E24]">{reqModalInstrument.instrumentName}</p>
                <p className="mt-0.5 font-mono text-[#5C606A]">{reqModalInstrument.serialNumber}</p>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#5C606A] mb-1.5">Request type *</label>
                <div className="grid grid-cols-2 gap-2.5">
                  {['NEW', 'RENEWAL'].map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setReqType(t)}
                      className={`rounded-lg py-2 text-xs font-semibold transition cursor-pointer ${
                        reqType === t ? 'btn-primary' : 'btn-secondary'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#5C606A] mb-1">Applicant notes</label>
                <textarea
                  rows={3}
                  value={reqNotes}
                  onChange={(e) => setReqNotes(e.target.value)}
                  placeholder="Optional calibration requirements or scheduling notes..."
                  className="civic-input w-full rounded-lg px-3 py-2 text-sm"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setReqModalInstrument(null)}
                  className="btn-secondary rounded-lg px-4 py-2 text-sm font-medium cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingReq}
                  className="btn-primary rounded-lg px-5 py-2 text-sm font-semibold disabled:opacity-50 cursor-pointer"
                >
                  {submittingReq ? 'Submitting...' : 'Submit request'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
