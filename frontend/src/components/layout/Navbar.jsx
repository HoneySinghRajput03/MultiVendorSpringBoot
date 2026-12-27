import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { LuxuryLogo } from '../common/LuxuryLogo';

export const Navbar = () => {
  const { totalItemsCount } = useCart();
  const { authUser, wishlistIds, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchKeyword, setSearchKeyword] = useState('');
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchKeyword.trim()) {
      navigate(`/products?search=${encodeURIComponent(searchKeyword.trim())}`);
      setSearchOpen(false);
      setSearchKeyword('');
    }
  };

  const navLinks = [
    { label: 'Home', path: '/' },
    { label: 'Shop', path: '/products' },
    { label: 'Categories', path: '/categories' },
    { label: 'Vendors', path: '/vendors' },
    { label: 'Orders', path: '/orders' },
  ];

  const dashboardPath =
    authUser?.role === 'ADMIN'
      ? '/dashboard'
      : authUser?.role === 'VENDOR'
      ? '/vendor'
      : null;

  return (
    <header className="fixed top-0 left-0 w-full z-50 bg-[#F7F5F0]">
      {/* Flat announcement bar */}
      <div className="bg-[#292820] text-[#F7F5F0] py-2 px-4 text-[10px] tracking-[0.22em] uppercase text-center">
        Complimentary Insured Shipping on Curated Multi-Vendor Orders
      </div>

      {/* Main navigation bar */}
      <nav className="w-full bg-[#F7F5F0] border-b border-[#DDD6C8]">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 h-[70px] flex items-center justify-between gap-6">
          {/* Brand Wordmark */}
          <Link to="/" className="flex-shrink-0">
            <LuxuryLogo size="normal" showTagline={true} />
          </Link>

          {/* Desktop Links */}
          <div className="hidden lg:flex items-center gap-8">
            {navLinks.map((link) => (
              <NavLink
                key={link.path}
                to={link.path}
                end={link.path === '/'}
                className={({ isActive }) =>
                  isActive
                    ? 'text-[11px] font-medium uppercase tracking-[0.18em] text-[#292820] border-b border-[#292820] pb-1'
                    : 'text-[11px] font-normal uppercase tracking-[0.18em] text-[#6B675B] hover:text-[#292820] pb-1 transition-colors'
                }
              >
                {link.label}
              </NavLink>
            ))}
            {dashboardPath && (
              <NavLink
                to={dashboardPath}
                className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#777B65] hover:text-[#292820] pb-1 transition-colors"
              >
                {authUser.role === 'ADMIN' ? 'Admin' : 'Vendor Studio'}
              </NavLink>
            )}
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2 sm:gap-3 text-[#292820]">
            <button
              aria-label="Search"
              onClick={() => setSearchOpen((prev) => !prev)}
              className="p-2 hover:text-[#A58B70] transition-colors"
            >
              <span className="material-symbols-outlined text-[21px]">search</span>
            </button>

            <Link
              to="/wishlist"
              aria-label="Wishlist"
              className="relative p-2 hover:text-[#A58B70] transition-colors hidden sm:inline-flex"
            >
              <span className="material-symbols-outlined text-[21px]">favorite</span>
              {wishlistIds.length > 0 && (
                <span className="absolute top-1 right-0.5 min-w-[16px] h-[16px] bg-[#777B65] text-white text-[9px] flex items-center justify-center px-1">
                  {wishlistIds.length}
                </span>
              )}
            </Link>

            <Link
              to={authUser ? '/profile' : '/login'}
              aria-label="Account"
              className="p-2 hover:text-[#A58B70] transition-colors"
            >
              <span className="material-symbols-outlined text-[21px]">person</span>
            </Link>

            <Link
              to="/cart"
              aria-label="Shopping Bag"
              className="relative p-2 hover:text-[#A58B70] transition-colors"
            >
              <span className="material-symbols-outlined text-[21px]">shopping_bag</span>
              {totalItemsCount > 0 && (
                <span className="absolute top-1 right-0.5 min-w-[16px] h-[16px] bg-[#292820] text-[#F7F5F0] text-[9px] flex items-center justify-center px-1">
                  {totalItemsCount}
                </span>
              )}
            </Link>

            {authUser && (
              <button
                onClick={() => {
                  logout();
                  navigate('/');
                }}
                className="hidden md:inline-flex text-[10px] uppercase tracking-[0.16em] text-[#6B675B] hover:text-[#292820] ml-1"
              >
                Sign Out
              </button>
            )}

            <button
              aria-label="Menu"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="lg:hidden p-2 hover:text-[#A58B70] transition-colors"
            >
              <span className="material-symbols-outlined text-[22px]">
                {mobileMenuOpen ? 'close' : 'menu'}
              </span>
            </button>
          </div>
        </div>

        {/* Inline flat search bar */}
        {searchOpen && (
          <div className="border-t border-[#DDD6C8] bg-[#FFFFFF]">
            <form
              onSubmit={handleSearch}
              className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-3.5 flex items-center gap-3"
            >
              <span className="material-symbols-outlined text-[20px] text-[#777B65]">search</span>
              <input
                type="text"
                autoFocus
                value={searchKeyword}
                onChange={(e) => setSearchKeyword(e.target.value)}
                placeholder="Search products, categories, or essentials..."
                className="flex-grow bg-transparent border-0 text-sm text-[#292820] placeholder-[#8A8579] focus:ring-0 focus:outline-none"
              />
              <button type="submit" className="btn-editorial-primary !py-2 !px-5">
                Search
              </button>
            </form>
          </div>
        )}

        {/* Mobile menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-[#DDD6C8] bg-[#F7F5F0] px-5 py-5 space-y-4">
            {navLinks.map((link) => (
              <NavLink
                key={link.path}
                to={link.path}
                end={link.path === '/'}
                onClick={() => setMobileMenuOpen(false)}
                className="block text-xs uppercase tracking-[0.2em] text-[#292820] py-1.5 border-b border-[#E9E4DA]"
              >
                {link.label}
              </NavLink>
            ))}
            <Link
              to="/wishlist"
              onClick={() => setMobileMenuOpen(false)}
              className="block text-xs uppercase tracking-[0.2em] text-[#292820] py-1.5 border-b border-[#E9E4DA]"
            >
              Wishlist ({wishlistIds.length})
            </Link>
            <Link
              to="/vendor"
              onClick={() => setMobileMenuOpen(false)}
              className="block text-xs uppercase tracking-[0.2em] text-[#777B65] py-1.5 border-b border-[#E9E4DA]"
            >
              Vendor Studio
            </Link>
            <Link
              to="/dashboard"
              onClick={() => setMobileMenuOpen(false)}
              className="block text-xs uppercase tracking-[0.2em] text-[#777B65] py-1.5 border-b border-[#E9E4DA]"
            >
              Admin Console
            </Link>
          </div>
        )}
      </nav>
    </header>
  );
};
