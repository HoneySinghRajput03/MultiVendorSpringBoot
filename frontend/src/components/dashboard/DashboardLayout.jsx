import React, { useState } from 'react';
import { NavLink, Link, Outlet, useLocation } from 'react-router-dom';
import { useTheme } from '../../context/ThemeContext';
import { LuxuryLogo } from '../common/LuxuryLogo';

export const DashboardLayout = () => {
  const { isDark, toggleTheme } = useTheme();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  const navItems = [
    { label: 'Overview', path: '/dashboard', icon: 'dashboard', exact: true },
    { label: 'Products', path: '/dashboard/products', icon: 'inventory_2' },
    { label: 'Categories', path: '/dashboard/categories', icon: 'category' },
    { label: 'Users', path: '/dashboard/users', icon: 'group' },
    { label: 'Orders', path: '/dashboard/orders', icon: 'receipt_long' },
  ];

  const getPageTitle = () => {
    if (location.pathname === '/dashboard') return 'Atelier Overview & Intelligence';
    if (location.pathname.startsWith('/dashboard/products')) return 'Product Inventory Atelier';
    if (location.pathname.startsWith('/dashboard/categories')) return 'Department & Category Registry';
    if (location.pathname.startsWith('/dashboard/users')) return 'User & Patron Directory';
    if (location.pathname.startsWith('/dashboard/orders')) return 'Client Orders & Acquisitions';
    return 'Management Dashboard';
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex transition-colors duration-300">
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-40 md:hidden backdrop-blur-sm"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar Navigation */}
      <aside
        className={`fixed md:static inset-y-0 left-0 z-50 w-64 bg-card border-r border-border flex flex-col justify-between transition-transform duration-300 md:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div>
          {/* Logo & Brand */}
          <div className="p-6 border-b border-border flex items-center justify-between">
            <Link to="/" className="hover:opacity-90 transition-opacity">
              <LuxuryLogo size="small" />
            </Link>
            <button
              onClick={() => setSidebarOpen(false)}
              className="md:hidden text-muted-foreground hover:text-foreground"
            >
              <span className="material-symbols-outlined">close</span>
            </button>
          </div>

          {/* Navigation Links */}
          <nav className="p-4 space-y-1.5">
            <span className="eyebrow text-[0.62rem] text-muted-foreground px-3 block mb-2 tracking-[0.25em]">
              MANAGEMENT CONSOLE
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
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-md text-xs font-semibold uppercase tracking-wider transition-all ${
                    isActive
                      ? 'bg-[#C5A880]/15 text-[#C5A880] dark:text-[#D4B996] border border-[#C5A880]/30 shadow-sm'
                      : 'text-muted-foreground hover:text-foreground hover:bg-muted/60'
                  }`}
                >
                  <span className="material-symbols-outlined text-[20px]">{item.icon}</span>
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* Bottom Actions: Return to Storefront & Theme */}
        <div className="p-4 border-t border-border space-y-2">
          <Link
            to="/"
            className="flex items-center justify-center gap-2 w-full py-2.5 px-4 bg-muted/60 hover:bg-muted text-foreground text-xs font-semibold uppercase tracking-wider rounded border border-border transition-colors"
          >
            <span className="material-symbols-outlined text-[18px]">storefront</span>
            <span>Back to Store</span>
          </Link>
          <div className="flex items-center justify-between px-3 py-2 text-xs text-muted-foreground">
            <span>Interface Mode</span>
            <button
              onClick={toggleTheme}
              aria-label="Toggle dark/light mode"
              className="p-1.5 hover:text-foreground rounded hover:bg-muted transition-colors"
            >
              <span className="material-symbols-outlined text-[18px]">
                {isDark ? 'light_mode' : 'dark_mode'}
              </span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Arena */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top App Bar */}
        <header className="h-16 bg-card border-b border-border px-4 sm:px-8 flex items-center justify-between sticky top-0 z-30 backdrop-blur-md bg-card/95">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="md:hidden p-2 text-muted-foreground hover:text-foreground"
            >
              <span className="material-symbols-outlined">menu</span>
            </button>
            <div>
              <span className="eyebrow text-[#C5A880] text-[0.62rem] block tracking-[0.2em]">
                APNAMART STUDIO
              </span>
              <h2 className="font-display text-lg sm:text-xl font-semibold text-foreground truncate">
                {getPageTitle()}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-600 border border-emerald-500/20 text-[10px] font-bold uppercase tracking-wider">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              API Connected
            </span>
            <Link
              to="/profile"
              className="w-8 h-8 rounded-full bg-[#C5A880]/20 border border-[#C5A880]/40 flex items-center justify-center text-xs font-bold text-[#C5A880]"
            >
              AM
            </Link>
          </div>
        </header>

        {/* Dynamic Page Content */}
        <main className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
