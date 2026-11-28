const STATUS_STYLES = {
  ACTIVE: 'bg-[#E7F6EC] text-[#157347]',
  APPROVED: 'bg-[#E7F6EC] text-[#157347]',
  CERTIFIED: 'bg-[#E7F6EC] text-[#157347]',
  PASS: 'bg-[#E7F6EC] text-[#157347]',
  PENDING: 'bg-[#E8F1FC] text-[#1D5BB3]',
  UNDER_INSPECTION: 'bg-[#E8F1FC] text-[#1D5BB3]',
  REVOKED: 'bg-[#FCEAEA] text-[#B91C1C]',
  REJECTED: 'bg-[#FCEAEA] text-[#B91C1C]',
  FAIL: 'bg-[#FCEAEA] text-[#B91C1C]',
  EXPIRED: 'bg-[#FEF3C7] text-[#B45309]',
};

const FORMAT_LABELS = {
  UNDER_INSPECTION: 'Under inspection',
  CERTIFIED: 'Certified',
  ACTIVE: 'Active',
  APPROVED: 'Approved',
  PENDING: 'Pending',
  REVOKED: 'Revoked',
  REJECTED: 'Rejected',
  EXPIRED: 'Expired',
  PASS: 'PASS',
  FAIL: 'FAIL',
};

export default function StatusBadge({ status, label }) {
  const key = (status || '').toUpperCase();
  const style = STATUS_STYLES[key] || 'bg-[#F3F2EE] text-[#5C606A]';
  const display = label || FORMAT_LABELS[key] || key.replace(/_/g, ' ');

  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${style}`}
    >
      {display}
    </span>
  );
}
