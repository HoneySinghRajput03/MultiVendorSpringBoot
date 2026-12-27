import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { adminApi } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

export const DashboardOverview = () => {
  const { authUser, logout } = useAuth();
  const navigate = useNavigate();
  const [analytics, setAnalytics] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    adminApi
      .getAnalytics()
      .then((res) => setAnalytics(res))
      .catch((err) => setError(err.message || 'Admin role required to view platform analytics.'));
  }, []);

  if (error) {
    return (
      <div className="bg-[#FFFFFF] border border-[#DDD6C8] p-12 text-center max-w-xl mx-auto">
        <span className="eyebrow block mb-2">Restricted Area</span>
        <h2 className="font-display text-3xl text-[#292820] mb-3">Admin Access Required</h2>
        {authUser ? (
          <>
            <p className="text-sm text-[#575449] mb-6">
              Signed in as <strong>{authUser.email}</strong> (role: <strong>{authUser.role || 'CUSTOMER'}</strong>).
              Please sign out and sign in with an <strong>ADMIN</strong> account.
            </p>
            <button
              onClick={() => {
                logout();
                navigate('/login?redirect=/dashboard');
              }}
              className="btn-editorial-primary"
            >
              Sign Out & Switch Account
            </button>
          </>
        ) : (
          <>
            <p className="text-sm text-[#6B675B] mb-6">{error}</p>
            <Link to="/login?redirect=/dashboard" className="btn-editorial-primary">
              Sign In
            </Link>
          </>
        )}
      </div>
    );
  }

  if (!analytics) {
    return (
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
        {[1, 2, 3, 4].map((n) => (
          <div key={n} className="h-28 bg-[#E9E4DA] animate-pulse" />
        ))}
      </div>
    );
  }

  const cards = [
    { label: 'Total Revenue', value: `₹${(analytics.totalRevenue || 0).toLocaleString('en-IN')}` },
    { label: 'Total Orders', value: analytics.totalOrders },
    { label: 'Active Products', value: analytics.activeProducts },
    { label: 'Inactive (Soft-Deleted)', value: analytics.inactiveProducts },
    { label: 'Total Vendors', value: analytics.totalVendors },
    { label: 'Total Users', value: analytics.totalUsers },
    { label: 'Categories', value: analytics.totalCategories },
    { label: 'Low Stock (<=5)', value: analytics.lowStockProducts },
  ];

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {cards.map((c) => (
          <div key={c.label} className="bg-[#FFFFFF] border border-[#DDD6C8] p-7">
            <span className="text-[10px] uppercase tracking-[0.2em] text-[#6B675B] block mb-3">{c.label}</span>
            <span className="font-display text-4xl text-[#292820] font-normal">{c.value}</span>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap gap-4">
        <Link to="/dashboard/vendors" className="btn-editorial-secondary">Manage Vendors</Link>
        <Link to="/dashboard/inactive" className="btn-editorial-secondary">Inactive Products & Restore</Link>
        <Link to="/dashboard/products" className="btn-editorial-subtle">Manage Products</Link>
        <Link to="/dashboard/categories" className="btn-editorial-subtle">Manage Categories</Link>
      </div>
    </div>
  );
};
