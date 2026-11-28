import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import BrandLogo from './BrandLogo';

export default function Navbar() {
  const { user, logout, normalizeRole } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  // Admin Console uses its own dedicated left sidebar layout
  if (location.pathname.startsWith('/admin')) {
    return null;
  }

  const role = normalizeRole(user?.role);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const applicantLinks = [
    { to: '/applicant/dashboard', label: 'Dashboard' },
    { to: '/applicant/instruments', label: 'My Instruments' },
    { to: '/applicant/requests', label: 'Requests' },
    { to: '/applicant/certificates', label: 'Certificates' },
  ];

  return (
    <header className="sticky top-0 z-40 bg-[#23262E] text-white border-b-2 border-[#B89D5A]">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Left: Brand + Applicant Nav */}
        <div className="flex items-center gap-8">
          <Link to="/" className="hover:opacity-90 transition">
            <BrandLogo variant="light" size="sm" subtitleText="METROLOGY AUTHORITY" />
          </Link>

          {role === 'APPLICANT' && (
            <nav className="hidden md:flex items-center gap-6 h-14">
              {applicantLinks.map((link) => {
                const active = location.pathname === link.to;
                return (
                  <Link
                    key={link.to}
                    to={link.to}
                    className={`inline-flex h-full items-center text-sm font-medium border-b-2 transition ${
                      active
                        ? 'border-white text-white'
                        : 'border-transparent text-[#D1D5DB] hover:text-white'
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </nav>
          )}
        </div>

        {/* Right: Auth / Public Nav */}
        <div className="hidden md:flex items-center gap-5 text-sm">
          {user ? (
            <div className="flex items-center gap-3">
              {role === 'ADMIN' && (
                <Link
                  to="/admin/dashboard"
                  className="text-sm font-medium text-[#D1D5DB] hover:text-white transition"
                >
                  Admin Console
                </Link>
              )}
              {role === 'USER' && (
                <Link
                  to="/verify"
                  className="text-sm font-medium text-[#D1D5DB] hover:text-white transition"
                >
                  Verify
                </Link>
              )}
              <span className="text-sm text-[#D1D5DB]">
                {user.organization || user.fullName || user.email}
              </span>
              <span className="text-[#7A7E87]">&middot;</span>
              <button
                onClick={handleLogout}
                className="text-sm font-medium text-white hover:text-[#B89D5A] transition cursor-pointer"
              >
                Logout
              </button>
            </div>
          ) : (
            <>
              <Link to="/verify" className="font-medium text-[#D1D5DB] hover:text-white transition">
                Verify
              </Link>
              <Link to="/login" className="font-medium text-[#D1D5DB] hover:text-white transition">
                Login
              </Link>
              <Link to="/register" className="font-medium text-white hover:text-[#B89D5A] transition">
                Register
              </Link>
            </>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="md:hidden rounded-lg p-1.5 text-white hover:bg-[#16181F] cursor-pointer"
          aria-label="Toggle navigation"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-white/10 bg-[#23262E] px-4 py-3 space-y-2">
          {role === 'APPLICANT' &&
            applicantLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                onClick={() => setMobileOpen(false)}
                className={`block rounded-lg px-3 py-2 text-sm font-medium ${
                  location.pathname === link.to ? 'bg-[#16181F] text-white' : 'text-[#D1D5DB]'
                }`}
              >
                {link.label}
              </Link>
            ))}

          {!user && (
            <>
              <Link
                to="/verify"
                onClick={() => setMobileOpen(false)}
                className="block rounded-lg px-3 py-2 text-sm text-[#D1D5DB]"
              >
                Verify
              </Link>
              <Link
                to="/login"
                onClick={() => setMobileOpen(false)}
                className="block rounded-lg px-3 py-2 text-sm text-[#D1D5DB]"
              >
                Login
              </Link>
              <Link
                to="/register"
                onClick={() => setMobileOpen(false)}
                className="block rounded-lg px-3 py-2 text-sm text-white font-medium"
              >
                Register
              </Link>
            </>
          )}

          {user && (
            <div className="pt-2 border-t border-white/10 flex items-center justify-between px-3 py-1">
              <span className="text-xs text-[#D1D5DB]">
                {user.organization || user.fullName || user.email}
              </span>
              <button
                onClick={() => {
                  setMobileOpen(false);
                  handleLogout();
                }}
                className="text-xs font-semibold text-white hover:text-[#B89D5A] cursor-pointer"
              >
                Logout
              </button>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
