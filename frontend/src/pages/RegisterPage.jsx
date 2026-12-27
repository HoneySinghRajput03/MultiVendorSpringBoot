import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export const RegisterPage = () => {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    password: '',
    role: 'CUSTOMER',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await register(form);
      navigate(form.role === 'VENDOR' ? '/vendor' : '/');
    } catch (err) {
      setError(err.message || 'Registration failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="pt-[120px] min-h-screen bg-[#F7F5F0] px-5 py-16 flex items-start justify-center">
      <div className="w-full max-w-lg bg-[#FFFFFF] border border-[#DDD6C8] p-8 sm:p-10">
        <span className="eyebrow block mb-2">Join ApnaMart</span>
        <h1 className="font-display text-4xl font-normal text-[#292820] mb-6">Create Account</h1>

        {error && (
          <div className="border border-[#8F3A32] bg-[#F7ECE9] text-[#8F3A32] text-xs px-4 py-3 mb-5">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-[10px] uppercase tracking-[0.18em] text-[#6B675B] block mb-1.5">First Name</label>
              <input
                required
                className="input-editorial"
                value={form.firstName}
                onChange={(e) => setForm({ ...form, firstName: e.target.value })}
              />
            </div>
            <div>
              <label className="text-[10px] uppercase tracking-[0.18em] text-[#6B675B] block mb-1.5">Last Name</label>
              <input
                required
                className="input-editorial"
                value={form.lastName}
                onChange={(e) => setForm({ ...form, lastName: e.target.value })}
              />
            </div>
          </div>

          <div>
            <label className="text-[10px] uppercase tracking-[0.18em] text-[#6B675B] block mb-1.5">Email</label>
            <input
              type="email"
              required
              className="input-editorial"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-[10px] uppercase tracking-[0.18em] text-[#6B675B] block mb-1.5">Phone</label>
              <input
                className="input-editorial"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </div>
            <div>
              <label className="text-[10px] uppercase tracking-[0.18em] text-[#6B675B] block mb-1.5">Account Type</label>
              <select
                className="input-editorial"
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
              >
                <option value="CUSTOMER">Customer</option>
                <option value="VENDOR">Vendor / Seller</option>
              </select>
            </div>
          </div>

          <div>
            <label className="text-[10px] uppercase tracking-[0.18em] text-[#6B675B] block mb-1.5">Password (min 6 chars)</label>
            <input
              type="password"
              required
              minLength={6}
              className="input-editorial"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
            />
          </div>

          <button type="submit" disabled={submitting} className="btn-editorial-primary w-full mt-2">
            {submitting ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        <p className="text-xs text-[#6B675B] mt-6 text-center">
          Already have an account?{' '}
          <Link to="/login" className="link-editorial ml-1">
            Sign In
          </Link>
        </p>
      </div>
    </main>
  );
};
