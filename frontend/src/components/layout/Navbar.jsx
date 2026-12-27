import React, { useState, useEffect } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { useTheme } from '../../context/ThemeContext';
import { LuxuryLogo } from '../common/LuxuryLogo';

export const Navbar = () => {
  const { totalItemsCount } = useCart();
  const { isDark, toggleTheme } = useTheme();
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchKeyword, setSearchKeyword] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 20) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchKeyword.trim()) {
      navigate(`/products?search=${encodeURIComponent(searchKeyword.trim())}`);
      setSearchOpen(false);
      setSearchKeyword('');
    }
  };

  const navLinks = [
    { label: 'HOME', path: '/' },
    { label: 'COLLECTION', path: '/products' },
    { label: 'CATEGORIES', path: '/categories' },
    { label: 'ORDERS', path: '/orders' },
  ];

  return (
    <header className="fixed top-0 left-0 w-full z-50 transition-all duration-300">
      {/* Top Announcement Bar - Soft, Minimal, Non-Bold Luxury Styling */}
      <div className="relative overflow-hidden bg-[#141213] text-[#F8F6F0]/75 py-1.5 px-4 text-[11px] md:text-xs tracking-[0.24em] uppercase font-normal border-b border-white/[0.06] select-none flex items-center justify-center transition-colors duration-300">
        {/* Subtle slow ambient micro-shimmer */}
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/[0.07] to-transparent -translate-x-full animate-luxury-beam pointer-events-none" />

        {/* Stable, light, non-bold centered announcement text */}
        <span className="relative z-10 tracking-[0.24em] font-normal text-white/80 dark:text-[#F8F6F0]/80 select-none">
          Welcome To ApnaMart
        </span>
      </div>

      {/* Main Navbar */}
      <nav
        className={`w-full transition-all duration-300 bg-[#FAF8F5]/95 dark:bg-[#121011]/95 backdrop-blur-md ${
          isScrolled
            ? 'shadow-soft py-3 border-b border-border/40 dark:border-white/5'
            : 'py-3.5 md:py-4 border-b border-border/25 dark:border-white/5'
        }`}
      >
        <div className="w-full px-4 sm:px-8 md:px-12 lg:px-16 flex justify-between items-center gap-8">
          {/* ApnaMart Logo */}
          <Link to="/" className="hover:opacity-90 transition-opacity flex-shrink-0">
            <LuxuryLogo size="normal" showTagline={!isScrolled} />
          </Link>

          {/* Desktop Navigation Links - Gold Accent, ZERO Purple */}
          <div className="hidden md:flex items-center gap-8 lg:gap-10">
            {navLinks.map((link) => (
              <NavLink
                key={link.path}
                to={link.path}
                className={({ isActive }) =>
                  isActive
                    ? 'text-[#1E1B1C] dark:text-[#D4B996] font-semibold text-xs tracking-[0.2em] transition-all border-b-2 border-[#C5A880] dark:border-[#D4B996] pb-1'
                    : 'text-[#1E1B1C]/75 hover:text-[#C5A880] dark:text-[#F8F6F0]/80 dark:hover:text-[#D4B996] link-underline text-xs tracking-[0.2em] transition-colors font-medium'
                }
              >
                {link.label}
              </NavLink>
            ))}
          </div>

          {/* Actions Bar */}
          <div className="flex items-center gap-2 md:gap-3 text-[#1E1B1C] dark:text-[#F8F6F0] flex-shrink-0">
            {/* Search Trigger */}
            <button
              aria-label="Search"
              onClick={() => setSearchOpen(!searchOpen)}
              className="p-2 hover:text-[#C5A880] dark:hover:text-[#D4B996] transition-colors rounded-full hover:bg-black/5 dark:hover:bg-white/10"
            >
              <span className="material-symbols-outlined text-[22px]">search</span>
            </button>

            {/* Profile Link */}
            <Link
              to="/profile"
              aria-label="Account Profile"
              className="p-2 hover:text-[#C5A880] dark:hover:text-[#D4B996] transition-colors rounded-full hover:bg-black/5 dark:hover:bg-white/10"
            >
              <span className="material-symbols-outlined text-[22px]">person</span>
            </Link>

            {/* Cart Button */}
            <Link
              to="/cart"
              aria-label="Shopping Bag"
              className="p-2 hover:text-[#C5A880] dark:hover:text-[#D4B996] transition-colors relative rounded-full hover:bg-black/5 dark:hover:bg-white/10"
            >
              <span className="material-symbols-outlined text-[22px]">shopping_bag</span>
              {totalItemsCount > 0 && (
                <span className="absolute 0 top-0.5 right-0.5 bg-[#C5A880] text-[#141213] text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center shadow-sm">
                  {totalItemsCount}
                </span>
              )}
            </Link>

            {/* Dashboard Shortcut Link */}
            <Link
              to="/dashboard"
              aria-label="Management Dashboard"
              className="p-2 hover:text-[#C5A880] dark:hover:text-[#D4B996] transition-colors rounded-full hover:bg-black/5 dark:hover:bg-white/10"
              title="Atelier Dashboard"
            >
              <span className="material-symbols-outlined text-[22px]">dashboard</span>
            </Link>

            {/* Theme Toggle Button */}
            <button
              aria-label="Toggle Theme"
              onClick={toggleTheme}
              className="p-2 hover:text-[#C5A880] dark:hover:text-[#D4B996] transition-colors rounded-full hover:bg-black/5 dark:hover:bg-white/10"
            >
              <span className="material-symbols-outlined text-[22px]">
                {isDark ? 'light_mode' : 'dark_mode'}
              </span>
            </button>

            {/* Mobile Menu Toggle */}
            <button
              aria-label="Mobile Navigation"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 hover:text-[#C5A880] transition-colors"
            >
              <span className="material-symbols-outlined text-[24px]">
                {mobileMenuOpen ? 'close' : 'menu'}
              </span>
            </button>
          </div>
        </div>

        {/* Search Drawer Overlay */}
        {searchOpen && (
          <div className="border-t border-border/40 bg-card py-4 px-4 sm:px-8 md:px-12 animate-fade-in-up">
            <form onSubmit={handleSearch} className="max-w-3xl mx-auto flex items-center gap-3">
              <span className="material-symbols-outlined text-[#C5A880] text-[22px]">search</span>
              <input
                type="text"
                value={searchKeyword}
                onChange={(e) => setSearchKeyword(e.target.value)}
                placeholder="Search across all categories, items, and collections..."
                className="w-full bg-transparent border-none text-foreground placeholder:text-muted-foreground focus:outline-none text-sm tracking-wide"
                autoFocus
              />
              <button
                type="submit"
                className="px-4 py-1.5 bg-foreground text-background text-xs font-semibold uppercase tracking-widest rounded-full"
              >
                Search
              </button>
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="text-muted-foreground hover:text-foreground text-xs uppercase"
              >
                Close
              </button>
            </form>
          </div>
        )}

        {/* Mobile Menu Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-border/40 bg-card py-6 px-6 space-y-4 animate-fade-in-up">
            <div className="flex flex-col space-y-4">
              {navLinks.map((link) => (
                <NavLink
                  key={link.path}
                  to={link.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    isActive
                      ? 'text-[#C5A880] font-semibold text-sm tracking-[0.2em] transition-colors'
                      : 'text-foreground/80 hover:text-[#C5A880] text-sm tracking-[0.2em] transition-colors'
                  }
                >
                  {link.label}
                </NavLink>
              ))}
              <NavLink
                to="/dashboard"
                onClick={() => setMobileMenuOpen(false)}
                className="text-foreground/80 hover:text-[#C5A880] text-sm tracking-[0.2em] transition-colors flex items-center gap-2"
              >
                <span className="material-symbols-outlined text-[18px]">dashboard</span>
                <span>MANAGEMENT DASHBOARD</span>
              </NavLink>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
};
