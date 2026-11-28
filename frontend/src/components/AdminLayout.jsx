import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import BrandLogo from './BrandLogo';

const ADMIN_LINKS = [
  { to: '/admin/dashboard', label: 'Dashboard' },
  { to: '/admin/requests', label: 'Requests' },
  { to: '/admin/inspectors', label: 'Inspectors' },
  { to: '/admin/certificates', label: 'Certificates' },
  { to: '/admin/audit-logs', label: 'Audit logs' },
];

export default function AdminLayout({ children }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const currentSection =
    ADMIN_LINKS.find((link) => link.to === location.pathname)?.label || 'Admin Console';

  const SidebarContent = () => (
    <div className="flex h-full flex-col justify-between bg-[#1B1E26] text-white">
      <div>
        <div className="px-5 py-4 border-b border-white/10">
          <Link to="/admin/dashboard" className="block space-y-2">
            <BrandLogo variant="light" size="sm" showSubtitle={false} />
            <div className="inline-block rounded border border-[#B89D5A]/50 bg-[#B89D5A]/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#D4B46A]">
              AUTHORITY COMMAND
            </div>
          </Link>
        </div>

        <nav className="mt-3 space-y-0.5">
          {ADMIN_LINKS.map((link) => {
            const active = location.pathname === link.to;
            return (
              <Link
                key={link.to}
                to={link.to}
                onClick={() => setMobileOpen(false)}
                className={`block px-5 py-2.5 text-sm font-medium transition ${
                  active
                    ? 'bg-[#12141A] text-white border-l-2 border-[#B89D5A]'
                    : 'text-[#D1D5DB] hover:bg-white/5 hover:text-white border-l-2 border-transparent'
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="border-t border-white/10 px-5 py-4 space-y-2.5 text-xs">
        <Link
          to="/verify"
          onClick={() => setMobileOpen(false)}
          className="block text-[#D1D5DB] hover:text-white transition"
        >
          Public Verify Portal
        </Link>
        <div className="pt-1 text-[#9CA3AF] truncate">{user?.fullName || user?.email}</div>
        <button
          onClick={handleLogout}
          className="text-left font-medium text-white hover:text-[#B89D5A] transition cursor-pointer"
        >
          Logout
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#F7F6F2]">
      {/* Mobile Top Bar */}
      <div className="lg:hidden flex items-center justify-between bg-[#1B1E26] text-white px-4 h-14 border-b-2 border-[#B89D5A]">
        <BrandLogo variant="light" size="sm" showSubtitle={false} />
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="rounded-lg p-1.5 text-white hover:bg-white/10 cursor-pointer"
          aria-label="Toggle admin sidebar"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="w-60 h-full">
            <SidebarContent />
          </div>
          <div className="flex-1 bg-black/40" onClick={() => setMobileOpen(false)} />
        </div>
      )}

      {/* Desktop Fixed Left Sidebar */}
      <aside className="hidden lg:block w-60 shrink-0">
        <div className="sticky top-0 h-screen">
          <SidebarContent />
        </div>
      </aside>

      {/* Main Content Area with Operational Status Strip */}
      <div className="flex-1 min-w-0 flex flex-col">
        <div className="bg-white border-b border-[#E5E4DF] px-6 sm:px-8 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#5C606A]">
              {currentSection}
            </span>
          </div>
          <div className="flex items-center gap-4 text-xs">
            <span className="inline-flex items-center gap-1.5 font-medium text-[#157347]">
              <span className="h-2 w-2 rounded-full bg-[#157347]" />
              Registry Online &middot; Authority Mode
            </span>
            <span className="hidden sm:inline text-[#D5D4CE]">|</span>
            <span className="hidden sm:inline font-medium text-[#1C1E24]">
              {user?.fullName || user?.email}
            </span>
          </div>
        </div>

        <main className="flex-1 p-6 sm:p-8">{children}</main>
      </div>
    </div>
  );
}
