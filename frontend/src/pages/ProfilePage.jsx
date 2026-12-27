import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useUser } from '../context/UserContext';
import { useCart } from '../context/CartContext';

export const ProfilePage = () => {
  const { authUser, vendorId, logout } = useAuth();
  const { profile, updateUserProfile } = useUser();
  const { showToast } = useCart();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    pincode: '',
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (authUser) {
      setForm({
        firstName: authUser.firstName || '',
        lastName: authUser.lastName || '',
        email: authUser.email || '',
        phone: authUser.phone || '',
        address: profile?.address || '',
        city: profile?.city || '',
        state: profile?.state || '',
        pincode: profile?.pincode || '',
      });
    }
  }, [authUser, profile]);

  if (!authUser) {
    return (
      <main className="pt-[140px] min-h-screen bg-[#F7F5F0] text-center px-6">
        <h1 className="font-display text-4xl text-[#292820] mb-3">Your Account</h1>
        <p className="text-sm text-[#6B675B] mb-8">Sign in to manage your profile, addresses, and orders.</p>
        <Link to="/login?redirect=/profile" className="btn-editorial-primary">Sign In</Link>
      </main>
    );
  }

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateUserProfile(form);
      showToast('Profile and address updated.');
    } catch (err) {
      showToast(err.message || 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="pt-[104px] min-h-screen bg-[#F7F5F0] text-[#292820]">
      <div className="max-w-[1140px] mx-auto px-5 sm:px-8 lg:px-12 py-14">
        <div className="border-b border-[#DDD6C8] pb-8 mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="eyebrow block mb-2">Role: {authUser.role || 'CUSTOMER'}</span>
            <h1 className="font-display text-4xl sm:text-5xl font-normal text-[#292820]">
              {authUser.firstName} {authUser.lastName}
            </h1>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link to="/orders" className="btn-editorial-subtle">Orders</Link>
            <Link to="/wishlist" className="btn-editorial-subtle">Wishlist</Link>
            {(authUser.role === 'VENDOR' || vendorId) && (
              <Link to="/vendor" className="btn-editorial-subtle">Vendor Studio</Link>
            )}
            {authUser.role === 'ADMIN' && (
              <Link to="/dashboard" className="btn-editorial-subtle">Admin Console</Link>
            )}
            <button
              onClick={() => {
                logout();
                navigate('/');
              }}
              className="btn-editorial-secondary !py-2.5 !px-5"
            >
              Sign Out
            </button>
          </div>
        </div>

        <form onSubmit={handleSave} className="bg-[#FFFFFF] border border-[#DDD6C8] p-8 space-y-8">
          <div>
            <h2 className="font-display text-2xl text-[#292820] mb-5 border-b border-[#E9E4DA] pb-3">
              Personal Details
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="text-[10px] uppercase tracking-[0.18em] text-[#6B675B] block mb-1.5">First Name</label>
                <input className="input-editorial" value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} required />
              </div>
              <div>
                <label className="text-[10px] uppercase tracking-[0.18em] text-[#6B675B] block mb-1.5">Last Name</label>
                <input className="input-editorial" value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} required />
              </div>
              <div>
                <label className="text-[10px] uppercase tracking-[0.18em] text-[#6B675B] block mb-1.5">Email</label>
                <input type="email" className="input-editorial" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
              </div>
              <div>
                <label className="text-[10px] uppercase tracking-[0.18em] text-[#6B675B] block mb-1.5">Phone</label>
                <input className="input-editorial" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
              </div>
            </div>
          </div>

          <div>
            <h2 className="font-display text-2xl text-[#292820] mb-5 border-b border-[#E9E4DA] pb-3">
              Shipping Address
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="sm:col-span-2">
                <label className="text-[10px] uppercase tracking-[0.18em] text-[#6B675B] block mb-1.5">Street Address</label>
                <input className="input-editorial" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
              </div>
              <div>
                <label className="text-[10px] uppercase tracking-[0.18em] text-[#6B675B] block mb-1.5">City</label>
                <input className="input-editorial" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
              </div>
              <div>
                <label className="text-[10px] uppercase tracking-[0.18em] text-[#6B675B] block mb-1.5">State</label>
                <input className="input-editorial" value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} />
              </div>
              <div>
                <label className="text-[10px] uppercase tracking-[0.18em] text-[#6B675B] block mb-1.5">Pincode</label>
                <input className="input-editorial" value={form.pincode} onChange={(e) => setForm({ ...form, pincode: e.target.value })} />
              </div>
            </div>
          </div>

          <button type="submit" disabled={saving} className="btn-editorial-primary">
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </form>
      </div>
    </main>
  );
};
