import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export const LoginPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirect = searchParams.get('redirect') || '/';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(email, password);
      navigate(redirect);
    } catch (err) {
      setError(err.message || 'Invalid credentials');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="pt-[120px] min-h-screen bg-[#F7F5F0] px-5 py-16 flex items-start justify-center">
      <div className="w-full max-w-md bg-[#FFFFFF] border border-[#DDD6C8] p-8 sm:p-10">
        <span className="eyebrow block mb-2">Welcome Back</span>
        <h1 className="font-display text-4xl font-normal text-[#292820] mb-6">Sign In</h1>

        {error && (
          <div className="border border-[#8F3A32] bg-[#F7ECE9] text-[#8F3A32] text-xs px-4 py-3 mb-5">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="text-[10px] uppercase tracking-[0.18em] text-[#6B675B] block mb-1.5">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="input-editorial"
              placeholder="you@example.com"
            />
          </div>
          <div>
            <label className="text-[10px] uppercase tracking-[0.18em] text-[#6B675B] block mb-1.5">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="input-editorial"
              placeholder="Enter password"
            />
          </div>

          <button type="submit" disabled={submitting} className="btn-editorial-primary w-full">
            {submitting ? 'Signing In...' : 'Sign In'}
          </button>
        </form>

        <p className="text-xs text-[#6B675B] mt-6 text-center">
          New to ApnaMart?{' '}
          <Link to="/register" className="link-editorial ml-1">
            Create Account
          </Link>
        </p>
      </div>
    </main>
  );
};
