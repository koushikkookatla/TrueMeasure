import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function HomePage() {
  const [mode, setMode] = useState('CERT'); // 'CERT' | 'SERIAL'
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    if (mode === 'CERT') {
      navigate(`/verify/${encodeURIComponent(trimmed)}`);
    } else {
      navigate(`/verify?serial=${encodeURIComponent(trimmed)}`);
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-58px)] flex-col justify-between bg-[#F7F6F2]">
      <div className="mx-auto w-full max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="text-center">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#E5E4DF] bg-white px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#23262E]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#B89D5A]" />
            <span>TrueMeasure &middot; Verified instruments. Trusted readings.</span>
          </div>
          <h1 className="font-serif text-4xl font-bold tracking-tight text-[#1C1E24] sm:text-5xl">
            Verify an instrument certificate
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-base text-[#5C606A]">
            Check that the certificate on a scale, fuel meter, thermometer or gauge is genuine, active and not revoked.
          </p>
        </div>

        {/* Search Card */}
        <div className="civic-card mx-auto mt-9 max-w-2xl p-6 sm:p-7">
          {/* 3 Mode Buttons */}
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => setMode('CERT')}
              className={`rounded-lg px-4 py-2 text-sm font-medium transition cursor-pointer ${mode === 'CERT' ? 'btn-primary' : 'btn-secondary'
                }`}
            >
              Certificate No.
            </button>
            <button
              type="button"
              onClick={() => setMode('SERIAL')}
              className={`rounded-lg px-4 py-2 text-sm font-medium transition cursor-pointer ${mode === 'SERIAL' ? 'btn-primary' : 'btn-secondary'
                }`}
            >
              Serial No.
            </button>
            <button
              type="button"
              onClick={() => navigate('/verify?scan=1')}
              className="btn-secondary rounded-lg px-4 py-2 text-sm font-medium cursor-pointer"
            >
              Scan QR
            </button>
          </div>

          <form onSubmit={handleSubmit} className="mt-5">
            <label className="block text-xs font-medium text-[#5C606A] mb-2">
              {mode === 'CERT' ? 'Certificate number' : 'Instrument serial number'}
            </label>
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={mode === 'CERT' ? 'CERT-2026-000001' : 'SN-BAL-2026-01'}
                className="civic-input flex-1 rounded-lg px-3.5 py-2.5 text-sm"
              />
              <button
                type="submit"
                className="btn-primary rounded-lg px-6 py-2.5 text-sm font-semibold cursor-pointer"
              >
                Verify
              </button>
            </div>
          </form>

          {/* Quick Test Links */}
          <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#7A7E87]">
            <span>Try:</span>
            <button
              type="button"
              onClick={() => navigate('/verify/CERT-2026-000001')}
              className="font-medium text-[#157347] hover:underline cursor-pointer"
            >
              CERT-2026-000001 (Active)
            </button>
            <span>&middot;</span>
            <button
              type="button"
              onClick={() => navigate('/verify/CERT-2026-000002')}
              className="font-medium text-[#B91C1C] hover:underline cursor-pointer"
            >
              CERT-2026-000002 (Revoked)
            </button>
            <span>&middot;</span>
            <button
              type="button"
              onClick={() => navigate('/verify?serial=SN-BAL-2026-01')}
              className="font-medium text-[#1D5BB3] hover:underline cursor-pointer"
            >
              SN-BAL-2026-01
            </button>
          </div>
        </div>

        {/* 3-Item Horizontal Instruction Strip */}
        <div className="mx-auto mt-10 flex max-w-2xl flex-col sm:flex-row items-center justify-between gap-4 text-sm text-[#5C606A]">
          <div className="flex items-center gap-2">
            <span className="font-bold text-[#1C1E24]">1</span>
            <span>Scan or enter the number</span>
          </div>
          <div className="hidden sm:block h-4 w-px bg-[#D5D4CE]" />
          <div className="flex items-center gap-2">
            <span className="font-bold text-[#1C1E24]">2</span>
            <span>Check live status</span>
          </div>
          <div className="hidden sm:block h-4 w-px bg-[#D5D4CE]" />
          <div className="flex items-center gap-2">
            <span className="font-bold text-[#1C1E24]">3</span>
            <span>Match the serial on the instrument</span>
          </div>
        </div>
      </div>

      {/* White Footer Bar */}
      <footer className="bg-white border-t border-[#E5E4DF] py-5">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-xs text-[#5C606A]">
          TrueMeasure Metrology Authority &middot; verify@truemeasure.org &middot; Helpline: 1800-11-4000
        </div>
      </footer>
    </div>
  );
}
