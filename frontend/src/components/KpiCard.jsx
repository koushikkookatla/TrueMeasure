const ACCENT_MAP = {
  charcoal: 'bg-[#F3F2EE] text-[#23262E] border-[#E5E4DF]',
  emerald: 'bg-[#E7F6EC] text-[#157347] border-[#BBF7D0]',
  blue: 'bg-[#E8F1FC] text-[#1D5BB3] border-[#BFDBFE]',
  amber: 'bg-[#FEF3C7] text-[#B45309] border-[#FDE68A]',
  rose: 'bg-[#FCEAEA] text-[#B91C1C] border-[#FECACA]',
  cyan: 'bg-[#E8F1FC] text-[#1D5BB3] border-[#BFDBFE]',
};

export default function KpiCard({ icon: Icon, label, value, subtitle, accent = 'charcoal' }) {
  const iconStyle = ACCENT_MAP[accent] || ACCENT_MAP.charcoal;

  return (
    <div className="civic-card p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-[#5C606A]">{label}</p>
          <p className="mt-2 text-3xl font-bold tracking-tight text-[#1C1E24]">{value}</p>
          {subtitle && <p className="mt-1 text-xs text-[#7A7E87]">{subtitle}</p>}
        </div>
        {Icon && (
          <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border ${iconStyle}`}>
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>
    </div>
  );
}
