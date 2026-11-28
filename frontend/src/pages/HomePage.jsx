import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { QrCode, FileCheck2, Shield } from 'lucide-react';
import BrandLogo from '../components/BrandLogo';

export default function HomePage() {
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    navigate(`/verify/${encodeURIComponent(trimmed)}`);
  };

  return (
    <div className="flex min-h-[calc(100vh-58px)] flex-col justify-between bg-[#F7F6F2]">
      <div>
        {/* Dark Charcoal Hero Band */}
        <section
          className="bg-[#1E2129] text-white border-b-2 border-[#B89D5A] px-4 py-14 sm:py-16"
          style={{
            backgroundImage:
              'radial-gradient(circle at 50% 0%, rgba(184, 157, 90, 0.14), transparent 60%)',
          }}
        >
          <div className="mx-auto max-w-4xl text-center">
            <div className="flex justify-center">
              <BrandLogo variant="light" size="lg" />
            </div>

            <h1 className="mt-7 font-serif text-3xl font-bold tracking-tight text-white sm:text-5xl">
              Official Instrument Verification &amp; Certification Registry
            </h1>
            <p className="mx-auto mt-4 max-w-2xl text-sm sm:text-base text-[#D1D5DB]">
              Check that the calibration certificate on any analytical balance, pressure gauge, thermometer, or flow meter is genuine, active, and tamper-free.
            </p>

            {/* Compact Inline Quick-Verify Input Bar */}
            <form
              onSubmit={handleSubmit}
              className="mx-auto mt-8 flex max-w-xl flex-col sm:flex-row gap-2.5 rounded-xl bg-white/5 p-2 border border-white/15"
            >
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Enter Certificate No. (e.g. CERT-2026-000001)"
                className="flex-1 rounded-lg bg-white px-4 py-2.5 text-sm text-[#1C1E24] placeholder-[#7A7E87] focus:outline-none"
              />
              <button
                type="submit"
                className="rounded-lg bg-[#B89D5A] px-6 py-2.5 text-sm font-bold text-[#1A1D24] hover:bg-[#C9A755] transition cursor-pointer"
              >
                Verify now
              </button>
            </form>

            {/* Demo Quick Chips */}
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-xs text-[#9CA3AF]">
              <span>Quick test:</span>
              <button
                type="button"
                onClick={() => navigate('/verify/CERT-2026-000001')}
                className="rounded-full border border-[#157347]/50 bg-[#E7F6EC]/10 px-3 py-1 font-mono text-[#86EFAC] hover:bg-[#E7F6EC]/20 transition cursor-pointer"
              >
                CERT-2026-000001 (Active)
              </button>
              <button
                type="button"
                onClick={() => navigate('/verify/CERT-2026-000002')}
                className="rounded-full border border-[#B91C1C]/50 bg-[#FCEAEA]/10 px-3 py-1 font-mono text-[#FCA5A5] hover:bg-[#FCEAEA]/20 transition cursor-pointer"
              >
                CERT-2026-000002 (Revoked)
              </button>
            </div>
          </div>
        </section>

        {/* 3-Column "Choose Your Portal" Role Gateway Grid */}
        <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="text-center mb-8">
            <h2 className="font-serif text-2xl font-bold text-[#1C1E24]">Choose Your Portal</h2>
            <p className="mt-1 text-sm text-[#5C606A]">
              Dedicated workflows for public auditors, laboratory applicants, and metrology administrators.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {/* Public & Auditors (USER) */}
            <div className="civic-card p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[#E7F6EC] text-[#157347]">
                    <QrCode className="h-5 w-5" />
                  </span>
                  <span className="rounded-full bg-[#F3F2EE] px-2.5 py-0.5 text-[11px] font-semibold text-[#5C606A]">
                    USER / PUBLIC
                  </span>
                </div>
                <h3 className="mt-4 text-lg font-bold text-[#1C1E24]">Public &amp; Auditors</h3>
                <p className="mt-2 text-sm text-[#5C606A] leading-relaxed">
                  Instant QR code &amp; serial number verification with live expiry checks and SHA-256 cryptographic tamper detection.
                </p>
              </div>
              <Link
                to="/verify"
                className="btn-primary mt-6 block rounded-lg py-2.5 text-center text-sm font-semibold"
              >
                Open Verification Desk
              </Link>
            </div>

            {/* Instrument Owners (APPLICANT) */}
            <div className="civic-card p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[#E8F1FC] text-[#1D5BB3]">
                    <FileCheck2 className="h-5 w-5" />
                  </span>
                  <span className="rounded-full bg-[#E8F1FC] px-2.5 py-0.5 text-[11px] font-semibold text-[#1D5BB3]">
                    APPLICANT
                  </span>
                </div>
                <h3 className="mt-4 text-lg font-bold text-[#1C1E24]">Instrument Owners</h3>
                <p className="mt-2 text-sm text-[#5C606A] leading-relaxed">
                  Register lab or industrial equipment, track 4-step inspection progress, and download official QR-signed PDF certificates.
                </p>
              </div>
              <Link
                to="/login"
                className="btn-secondary mt-6 block rounded-lg py-2.5 text-center text-sm font-semibold"
              >
                Applicant Portal
              </Link>
            </div>

            {/* Metrology Authority (ADMIN) */}
            <div className="civic-card p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[#23262E] text-[#B89D5A]">
                    <Shield className="h-5 w-5" />
                  </span>
                  <span className="rounded-full bg-[#23262E] px-2.5 py-0.5 text-[11px] font-semibold text-[#B89D5A]">
                    ADMIN
                  </span>
                </div>
                <h3 className="mt-4 text-lg font-bold text-[#1C1E24]">Metrology Authority</h3>
                <p className="mt-2 text-sm text-[#5C606A] leading-relaxed">
                  Dispatch field inspectors, validate calibration tolerances, issue or revoke certificates, and inspect compliance audit logs.
                </p>
              </div>
              <Link
                to="/login"
                className="btn-secondary mt-6 block rounded-lg py-2.5 text-center text-sm font-semibold"
              >
                Admin Console
              </Link>
            </div>
          </div>

          {/* 3-Step How TrueMeasure Works Strip */}
          <div className="mx-auto mt-10 flex max-w-3xl flex-col sm:flex-row items-center justify-between gap-4 rounded-xl border border-[#E5E4DF] bg-white px-6 py-4 text-sm text-[#5C606A]">
            <div className="flex items-center gap-2">
              <span className="font-bold text-[#1C1E24]">1</span>
              <span>Scan QR or enter certificate number</span>
            </div>
            <div className="hidden sm:block h-4 w-px bg-[#D5D4CE]" />
            <div className="flex items-center gap-2">
              <span className="font-bold text-[#1C1E24]">2</span>
              <span>Check live status &amp; SHA-256 hash</span>
            </div>
            <div className="hidden sm:block h-4 w-px bg-[#D5D4CE]" />
            <div className="flex items-center gap-2">
              <span className="font-bold text-[#1C1E24]">3</span>
              <span>Match serial on the instrument</span>
            </div>
          </div>
        </section>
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
