import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import BrandLogo from '../components/BrandLogo';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { login, normalizeRole } = useAuth();
  const navigate = useNavigate();

  const fillDemo = (demoEmail, demoPassword, label) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
    toast.success(`Filled ${label} credentials`);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const loggedInUser = await login({ email, password });
      const role = normalizeRole(loggedInUser.role);
      toast.success(`Welcome back, ${loggedInUser.fullName}`);

      if (role === 'ADMIN') {
        navigate('/admin/dashboard');
      } else if (role === 'APPLICANT') {
        navigate('/applicant/dashboard');
      } else {
        navigate('/verify');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid email or password');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[calc(100vh-58px)] max-w-md items-center px-4 py-12">
      <div className="civic-card w-full p-8">
        <div className="mb-6 flex justify-center">
          <BrandLogo variant="dark" size="lg" subtitleText="Verified instruments. Trusted readings." />
        </div>
        <div className="text-center">
          <h1 className="font-serif text-2xl font-bold text-[#1C1E24]">Sign in</h1>
          <p className="mt-1 text-sm text-[#5C606A]">
            Access the TrueMeasure Metrology Authority portal.
          </p>
        </div>

        {/* One-Click Demo Quick-Fill */}
        <div className="mt-6 rounded-xl border border-[#E5E4DF] bg-[#F7F6F2] p-3.5">
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-[#5C606A]">
            Demo Quick-Fill Accounts
          </p>
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => fillDemo('admin@verifyportal.com', 'Admin@123', 'Demo Admin')}
              className="btn-secondary rounded-lg px-2 py-2 text-xs font-semibold cursor-pointer"
            >
              Demo Admin
            </button>
            <button
              type="button"
              onClick={() => fillDemo('applicant@apexlabs.com', 'Applicant@123', 'Demo Applicant')}
              className="btn-secondary rounded-lg px-2 py-2 text-xs font-semibold cursor-pointer"
            >
              Demo Applicant
            </button>
            <button
              type="button"
              onClick={() => fillDemo('user@auditcheck.com', 'User@123', 'Demo User')}
              className="btn-secondary rounded-lg px-2 py-2 text-xs font-semibold cursor-pointer"
            >
              Demo User
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#5C606A] mb-1.5">Email address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@organization.com"
              className="civic-input w-full rounded-lg px-3.5 py-2.5 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#5C606A] mb-1.5">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="civic-input w-full rounded-lg px-3.5 py-2.5 text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="btn-primary w-full rounded-lg py-2.5 text-sm font-semibold disabled:opacity-50 cursor-pointer"
          >
            {submitting ? 'Signing in...' : 'Sign in'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-[#5C606A]">
          Don&apos;t have an account?{' '}
          <Link to="/register" className="font-semibold text-[#1C1E24] underline">
            Register
          </Link>
        </p>
      </div>
    </div>
  );
}
