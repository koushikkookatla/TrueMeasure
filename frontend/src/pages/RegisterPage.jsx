import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import BrandLogo from '../components/BrandLogo';

export default function RegisterPage() {
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: '',
    role: 'APPLICANT',
    organization: '',
    phone: '',
  });
  const [submitting, setSubmitting] = useState(false);

  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const user = await register(form);
      toast.success('Account created successfully');
      if (user.role === 'APPLICANT') {
        navigate('/applicant/dashboard');
      } else {
        navigate('/verify');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[calc(100vh-58px)] max-w-lg items-center px-4 py-12">
      <div className="civic-card w-full p-8">
        <div className="mb-6 flex justify-center">
          <BrandLogo variant="dark" size="lg" subtitleText="Verified instruments. Trusted readings." />
        </div>
        <div className="text-center">
          <h1 className="font-serif text-2xl font-bold text-[#1C1E24]">Create an account</h1>
          <p className="mt-1 text-sm text-[#5C606A]">
            Register as an Instrument Applicant or Public Auditor.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#5C606A] mb-1.5">Account role</label>
            <div className="grid grid-cols-2 gap-3">
              {[
                { value: 'APPLICANT', label: 'Applicant (Lab / Owner)' },
                { value: 'USER', label: 'User (Auditor)' },
              ].map((roleOption) => (
                <button
                  key={roleOption.value}
                  type="button"
                  onClick={() => setForm((prev) => ({ ...prev, role: roleOption.value }))}
                  className={`rounded-lg py-2.5 text-xs font-semibold transition cursor-pointer ${
                    form.role === roleOption.value ? 'btn-primary' : 'btn-secondary'
                  }`}
                >
                  {roleOption.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-[#5C606A] mb-1.5">Full name *</label>
              <input
                name="fullName"
                type="text"
                required
                value={form.fullName}
                onChange={handleChange}
                placeholder="Sonia Sharma"
                className="civic-input w-full rounded-lg px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#5C606A] mb-1.5">Email address *</label>
              <input
                name="email"
                type="email"
                required
                value={form.email}
                onChange={handleChange}
                placeholder="sonia@apexlabs.com"
                className="civic-input w-full rounded-lg px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-[#5C606A] mb-1.5">Organization</label>
              <input
                name="organization"
                type="text"
                value={form.organization}
                onChange={handleChange}
                placeholder="Apex Precision Labs"
                className="civic-input w-full rounded-lg px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#5C606A] mb-1.5">Phone</label>
              <input
                name="phone"
                type="text"
                value={form.phone}
                onChange={handleChange}
                placeholder="+91-98200-44556"
                className="civic-input w-full rounded-lg px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#5C606A] mb-1.5">
              Password (min 6 characters) *
            </label>
            <input
              name="password"
              type="password"
              required
              minLength={6}
              value={form.password}
              onChange={handleChange}
              placeholder="••••••••"
              className="civic-input w-full rounded-lg px-3.5 py-2.5 text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="btn-primary w-full rounded-lg py-2.5 text-sm font-semibold disabled:opacity-50 cursor-pointer"
          >
            {submitting ? 'Creating account...' : 'Create account'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-[#5C606A]">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-[#1C1E24] underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
