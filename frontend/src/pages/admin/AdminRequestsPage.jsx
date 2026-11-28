import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import {
  assignInspector,
  getAdminRequests,
  getInspectors,
  reviewRequest,
} from '../../api/adminApi';
import AdminLayout from '../../components/AdminLayout';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';

const STATUS_TABS = [
  { key: 'ALL', label: 'All' },
  { key: 'PENDING', label: 'Pending' },
  { key: 'UNDER_INSPECTION', label: 'Under inspection' },
  { key: 'APPROVED', label: 'Approved' },
  { key: 'REJECTED', label: 'Rejected' },
];

export default function AdminRequestsPage() {
  const [requests, setRequests] = useState([]);
  const [inspectors, setInspectors] = useState([]);
  const [activeTab, setActiveTab] = useState('ALL');
  const [loading, setLoading] = useState(true);

  // Selected request for the right-hand sticky panel
  const [selectedReq, setSelectedReq] = useState(null);

  // Assign Inspector state
  const [selectedInspectorId, setSelectedInspectorId] = useState('');
  const [assigning, setAssigning] = useState(false);

  // Inspection Review state
  const [reviewForm, setReviewForm] = useState({
    standardValue: '',
    measuredValue: '',
    toleranceLimit: '',
    validityMonths: 12,
    inspectedDate: new Date().toISOString().slice(0, 10),
    remarks: '',
  });
  const [reviewing, setReviewing] = useState(false);

  const loadData = async (statusFilter = activeTab, preferredSelectId = null) => {
    setLoading(true);
    try {
      const [reqsData, inspData] = await Promise.all([
        getAdminRequests(statusFilter === 'ALL' ? '' : statusFilter),
        getInspectors(),
      ]);
      setRequests(reqsData);
      const activeInsps = inspData.filter((i) => i.active);
      setInspectors(activeInsps);

      // Auto-select first UNDER_INSPECTION request on load, or keep preferred
      let nextSelected = null;
      if (preferredSelectId) {
        nextSelected = reqsData.find((r) => r.id === preferredSelectId) || null;
      }
      if (!nextSelected) {
        nextSelected =
          reqsData.find((r) => r.status === 'UNDER_INSPECTION') ||
          reqsData.find((r) => r.status === 'PENDING') ||
          null;
      }
      setSelectedReq(nextSelected);
      if (nextSelected?.status === 'PENDING' && activeInsps[0]) {
        setSelectedInspectorId(String(activeInsps[0].id));
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load verification queue');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData(activeTab);
  }, [activeTab]);

  const selectForAssign = (req) => {
    setSelectedReq(req);
    setSelectedInspectorId(inspectors[0]?.id ? String(inspectors[0].id) : '');
  };

  const selectForReview = (req) => {
    setSelectedReq(req);
    setReviewForm({
      standardValue: '',
      measuredValue: '',
      toleranceLimit: '',
      validityMonths: 12,
      inspectedDate: new Date().toISOString().slice(0, 10),
      remarks: '',
    });
  };

  const handleAssignSubmit = async (e) => {
    e.preventDefault();
    if (!selectedReq || !selectedInspectorId) return;
    setAssigning(true);
    try {
      await assignInspector(selectedReq.id, Number(selectedInspectorId));
      toast.success(`Inspector assigned to request #${selectedReq.id}`);
      await loadData(activeTab, selectedReq.id);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to assign inspector');
    } finally {
      setAssigning(false);
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!selectedReq) return;
    setReviewing(true);
    try {
      const payload = {
        standardValue: Number(reviewForm.standardValue),
        measuredValue: Number(reviewForm.measuredValue),
        toleranceLimit: Number(reviewForm.toleranceLimit),
        validityMonths: Number(reviewForm.validityMonths) || 12,
        inspectedDate: reviewForm.inspectedDate || null,
        remarks: reviewForm.remarks,
      };
      const updated = await reviewRequest(selectedReq.id, payload);
      if (updated.status === 'APPROVED' && updated.certificateNumber) {
        toast.success(`PASSED! Issued certificate ${updated.certificateNumber}`);
      } else {
        toast.error(`Request #${selectedReq.id} REJECTED (exceeded tolerance)`);
      }
      setReviewForm({
        standardValue: '',
        measuredValue: '',
        toleranceLimit: '',
        validityMonths: 12,
        inspectedDate: new Date().toISOString().slice(0, 10),
        remarks: '',
      });
      await loadData(activeTab);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit inspection review');
    } finally {
      setReviewing(false);
    }
  };

  // Live deviation & expiry preview
  const stdNum = parseFloat(reviewForm.standardValue);
  const measNum = parseFloat(reviewForm.measuredValue);
  const tolNum = parseFloat(reviewForm.toleranceLimit);
  const hasReadings = !Number.isNaN(stdNum) && !Number.isNaN(measNum);
  const hasTolerance = !Number.isNaN(tolNum) && tolNum >= 0;
  const liveDeviation = hasReadings ? Math.abs(stdNum - measNum) : null;
  const livePass = hasReadings && hasTolerance ? liveDeviation <= tolNum : null;

  const computeValidUntil = (months) => {
    const m = parseInt(months, 10);
    if (Number.isNaN(m) || m < 1) return '—';
    const d = new Date();
    d.setMonth(d.getMonth() + m);
    return d.toISOString().slice(0, 10);
  };

  return (
    <AdminLayout>
      <div className="grid grid-cols-1 xl:grid-cols-[1fr_380px] gap-6 items-start">
        {/* Left Column: Queue */}
        <div className="space-y-5 min-w-0">
          <h1 className="text-2xl font-bold text-[#1C1E24]">Verification queue</h1>

          {/* Filter Pills */}
          <div className="flex flex-wrap gap-2">
            {STATUS_TABS.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`rounded-lg px-3.5 py-2 text-xs font-medium transition cursor-pointer ${
                  activeTab === tab.key ? 'btn-primary' : 'btn-secondary'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {loading ? (
            <LoadingSpinner label="Loading verification queue..." />
          ) : requests.length === 0 ? (
            <div className="civic-card p-10 text-center text-sm text-[#5C606A]">
              No verification requests in this status.
            </div>
          ) : (
            <div className="civic-card overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-[#E5E4DF] bg-[#F7F6F2]/50 text-xs uppercase tracking-wider text-[#6B707A]">
                    <tr>
                      <th className="px-5 py-3.5 font-semibold">Instrument</th>
                      <th className="px-5 py-3.5 font-semibold">Serial</th>
                      <th className="px-5 py-3.5 font-semibold">Status</th>
                      <th className="px-5 py-3.5 font-semibold">Inspector</th>
                      <th className="px-5 py-3.5 text-right font-semibold"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EFECE6]">
                    {requests.map((req) => {
                      const isSelected = selectedReq?.id === req.id;
                      return (
                        <tr
                          key={req.id}
                          className={`transition ${
                            isSelected ? 'bg-[#F7F6F2]' : 'hover:bg-[#F7F6F2]/50'
                          }`}
                        >
                          <td className="px-5 py-4 font-medium text-[#1C1E24]">{req.instrumentName}</td>
                          <td className="px-5 py-4 font-mono text-xs text-[#5C606A]">{req.serialNumber}</td>
                          <td className="px-5 py-4">
                            <StatusBadge status={req.status} />
                          </td>
                          <td className="px-5 py-4 text-xs text-[#5C606A]">
                            {req.inspectorBadge || 'Not assigned'}
                          </td>
                          <td className="px-5 py-4 text-right whitespace-nowrap">
                            {req.status === 'PENDING' && (
                              <button
                                onClick={() => selectForAssign(req)}
                                className="btn-secondary rounded-lg px-3.5 py-2 text-xs font-medium cursor-pointer"
                              >
                                Assign inspector
                              </button>
                            )}
                            {req.status === 'UNDER_INSPECTION' && (
                              <button
                                onClick={() => selectForReview(req)}
                                className="btn-primary rounded-lg px-3.5 py-2 text-xs font-semibold cursor-pointer"
                              >
                                Log inspection
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Sticky Decision Panel */}
        <aside className="civic-card p-6 xl:sticky xl:top-6">
          {selectedReq?.status === 'UNDER_INSPECTION' && (
            <form onSubmit={handleReviewSubmit} className="space-y-4">
              <div>
                <h2 className="text-base font-bold text-[#1C1E24]">Log inspection and decide</h2>
                <p className="mt-1 text-xs text-[#5C606A]">
                  {selectedReq.instrumentName} &middot; {selectedReq.serialNumber}
                </p>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#5C606A] mb-1">Standard value</label>
                <input
                  type="number"
                  step="any"
                  required
                  value={reviewForm.standardValue}
                  onChange={(e) => setReviewForm({ ...reviewForm, standardValue: e.target.value })}
                  placeholder="100.00"
                  className="civic-input w-full rounded-lg px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#5C606A] mb-1">Measured value</label>
                <input
                  type="number"
                  step="any"
                  required
                  value={reviewForm.measuredValue}
                  onChange={(e) => setReviewForm({ ...reviewForm, measuredValue: e.target.value })}
                  placeholder="100.02"
                  className="civic-input w-full rounded-lg px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#5C606A] mb-1">Tolerance limit</label>
                <input
                  type="number"
                  step="any"
                  min="0"
                  required
                  value={reviewForm.toleranceLimit}
                  onChange={(e) => setReviewForm({ ...reviewForm, toleranceLimit: e.target.value })}
                  placeholder="0.05"
                  className="civic-input w-full rounded-lg px-3 py-2 text-sm"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-medium text-[#5C606A]">Validity (months)</label>
                  <span className="text-[11px] text-[#7A7E87]">
                    Valid until: {computeValidUntil(reviewForm.validityMonths)}
                  </span>
                </div>
                <input
                  type="number"
                  min="1"
                  value={reviewForm.validityMonths}
                  onChange={(e) => setReviewForm({ ...reviewForm, validityMonths: e.target.value })}
                  className="civic-input w-full rounded-lg px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#5C606A] mb-1">Remarks</label>
                <textarea
                  rows={2}
                  value={reviewForm.remarks}
                  onChange={(e) => setReviewForm({ ...reviewForm, remarks: e.target.value })}
                  placeholder="Calibration repeatability, observations..."
                  className="civic-input w-full rounded-lg px-3 py-2 text-sm"
                />
              </div>

              {/* Live Tolerance Verdict Box */}
              {livePass !== null && (
                <div
                  className={`rounded-lg border p-3 text-xs font-medium ${
                    livePass
                      ? 'border-[#157347] bg-[#E7F6EC] text-[#157347]'
                      : 'border-[#B91C1C] bg-[#FCEAEA] text-[#B91C1C]'
                  }`}
                >
                  {livePass
                    ? 'Deviation within tolerance: PASS. A certificate will be issued.'
                    : 'Deviation exceeds tolerance: FAIL. Request will be rejected.'}
                </div>
              )}

              <button
                type="submit"
                disabled={reviewing}
                className="btn-primary w-full rounded-lg py-2.5 text-sm font-semibold disabled:opacity-50 cursor-pointer"
              >
                {reviewing ? 'Submitting...' : 'Submit decision'}
              </button>
            </form>
          )}

          {selectedReq?.status === 'PENDING' && (
            <form onSubmit={handleAssignSubmit} className="space-y-4">
              <div>
                <h2 className="text-base font-bold text-[#1C1E24]">Assign field inspector</h2>
                <p className="mt-1 text-xs text-[#5C606A]">
                  {selectedReq.instrumentName} &middot; {selectedReq.serialNumber}
                </p>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#5C606A] mb-1.5">
                  Active field inspector *
                </label>
                {inspectors.length === 0 ? (
                  <p className="text-xs text-[#B91C1C]">No active inspectors available.</p>
                ) : (
                  <select
                    required
                    value={selectedInspectorId}
                    onChange={(e) => setSelectedInspectorId(e.target.value)}
                    className="civic-input w-full rounded-lg px-3 py-2.5 text-sm"
                  >
                    <option value="">-- Choose inspector --</option>
                    {inspectors.map((insp) => (
                      <option key={insp.id} value={insp.id}>
                        {insp.fullName} ({insp.badgeNumber})
                      </option>
                    ))}
                  </select>
                )}
              </div>

              <button
                type="submit"
                disabled={assigning || !selectedInspectorId}
                className="btn-primary w-full rounded-lg py-2.5 text-sm font-semibold disabled:opacity-50 cursor-pointer"
              >
                {assigning ? 'Assigning...' : 'Assign & start inspection'}
              </button>
            </form>
          )}

          {!selectedReq && (
            <div className="py-6 text-center space-y-2">
              <h2 className="text-base font-bold text-[#1C1E24]">Inspection decision panel</h2>
              <p className="text-xs text-[#5C606A]">
                Select a <span className="font-semibold">Pending</span> or{' '}
                <span className="font-semibold">Under inspection</span> request from the queue to assign an inspector or log calibration results.
              </p>
            </div>
          )}
        </aside>
      </div>
    </AdminLayout>
  );
}
