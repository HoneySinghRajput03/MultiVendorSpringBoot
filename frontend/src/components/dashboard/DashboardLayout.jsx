import React, { useState } from 'react';
import { NavLink, Link, Outlet, useLocation } from 'react-router-dom';
import { LuxuryLogo } from '../common/LuxuryLogo';

export const DashboardLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  const navItems = [
    { label: 'Overview', path: '/dashboard', icon: 'dashboard', exact: true },
    { label: 'Vendors', path: '/dashboard/vendors', icon: 'storefront' },
    { label: 'Products', path: '/dashboard/products', icon: 'inventory_2' },
    { label: 'Inactive', path: '/dashboard/inactive', icon: 'restore_from_trash' },
    { label: 'Categories', path: '/dashboard/categories', icon: 'category' },
    { label: 'Users', path: '/dashboard/users', icon: 'group' },
    { label: 'Orders', path: '/dashboard/orders', icon: 'receipt_long' },
  ];

  const getPageTitle = () => {
    if (location.pathname === '/dashboard') return 'Platform Overview';
    if (location.pathname.startsWith('/dashboard/vendors')) return 'Vendor Management';
    if (location.pathname.startsWith('/dashboard/inactive')) return 'Inactive Products & Restore';
    if (location.pathname.startsWith('/dashboard/products')) return 'Product Catalog';
    if (location.pathname.startsWith('/dashboard/categories')) return 'Categories';
    if (location.pathname.startsWith('/dashboard/users')) return 'Users';
    if (location.pathname.startsWith('/dashboard/orders')) return 'Orders';
    return 'Admin Console';
  };

  return (
    <div className="min-h-screen bg-[#F7F5F0] text-[#292820] flex">
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-[#292820]/40 z-40 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={`fixed md:static inset-y-0 left-0 z-50 w-64 bg-[#FFFFFF] border-r border-[#DDD6C8] flex flex-col justify-between transition-transform duration-200 md:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div>
          <div className="p-6 border-b border-[#E9E4DA] flex items-center justify-between">
            <Link to="/">
              <LuxuryLogo size="small" showTagline={true} />
            </Link>
            <button onClick={() => setSidebarOpen(false)} className="md:hidden text-[#6B675B]">
              <span className="material-symbols-outlined">close</span>
            </button>
          </div>

          <nav className="p-4 space-y-1">
            <span className="text-[10px] uppercase tracking-[0.22em] text-[#A58B70] px-3 block mb-3">
              Admin Console
            </span>
            {navItems.map((item) => {
              const isActive = item.exact
                ? location.pathname === item.path
                : location.pathname.startsWith(item.path);
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center gap-3 px-3.5 py-2.5 text-[11px] uppercase tracking-[0.16em] border transition-colors ${
                    isActive
                      ? 'bg-[#E9E4DA] text-[#292820] border-[#D5CEC0] font-medium'
                      : 'border-transparent text-[#6B675B] hover:text-[#292820] hover:bg-[#F7F5F0]'
                  }`}
                >
                  <span className="material-symbols-outlined text-[18px]">{item.icon}</span>
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-[#E9E4DA]">
          <Link to="/" className="btn-editorial-subtle w-full">
            Back to Storefront
          </Link>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-[68px] bg-[#F7F5F0] border-b border-[#DDD6C8] px-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={() => setSidebarOpen(true)} className="md:hidden text-[#292820]">
              <span className="material-symbols-outlined">menu</span>
            </button>
            <h1 className="font-display text-2xl text-[#292820] font-normal">{getPageTitle()}</h1>
          </div>
          <span className="text-[10px] uppercase tracking-[0.2em] text-[#777B65]">Admin</span>
        </header>

        <main className="p-6 lg:p-10 flex-1 overflow-x-hidden">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
