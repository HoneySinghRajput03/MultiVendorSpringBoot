import React from 'react';
import { Link } from 'react-router-dom';
import { LuxuryLogo } from '../common/LuxuryLogo';

export const Footer = () => {
  return (
    <footer className="bg-[#E9E4DA] border-t border-[#DDD6C8] text-[#292820]">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-16 grid grid-cols-1 md:grid-cols-12 gap-10">
        <div className="md:col-span-4 space-y-4">
          <LuxuryLogo size="normal" showTagline={true} />
          <p className="text-sm text-[#575449] leading-relaxed max-w-sm">
            A considered multi-vendor marketplace bringing together independent sellers, thoughtful design, and enduring everyday pieces.
          </p>
        </div>

        <div className="md:col-span-2 space-y-3">
          <h4 className="eyebrow text-[#292820]">Shop</h4>
          <ul className="space-y-2.5 text-sm text-[#575449]">
            <li><Link to="/products" className="hover:text-[#292820] transition-colors">All Products</Link></li>
            <li><Link to="/categories" className="hover:text-[#292820] transition-colors">Categories</Link></li>
            <li><Link to="/vendors" className="hover:text-[#292820] transition-colors">Vendors</Link></li>
            <li><Link to="/wishlist" className="hover:text-[#292820] transition-colors">Wishlist</Link></li>
          </ul>
        </div>

        <div className="md:col-span-3 space-y-3">
          <h4 className="eyebrow text-[#292820]">Account</h4>
          <ul className="space-y-2.5 text-sm text-[#575449]">
            <li><Link to="/profile" className="hover:text-[#292820] transition-colors">My Profile</Link></li>
            <li><Link to="/orders" className="hover:text-[#292820] transition-colors">Order History</Link></li>
            <li><Link to="/cart" className="hover:text-[#292820] transition-colors">Shopping Bag</Link></li>
            <li><Link to="/login" className="hover:text-[#292820] transition-colors">Sign In</Link></li>
          </ul>
        </div>

        <div className="md:col-span-3 space-y-3">
          <h4 className="eyebrow text-[#292820]">Marketplace</h4>
          <ul className="space-y-2.5 text-sm text-[#575449]">
            <li><Link to="/vendor" className="hover:text-[#292820] transition-colors">Vendor Studio</Link></li>
            <li><Link to="/dashboard" className="hover:text-[#292820] transition-colors">Admin Console</Link></li>
          </ul>
          <p className="text-xs text-[#6B675B] pt-2">
            Built with Spring Boot, Hibernate Core, PostgreSQL & React.
          </p>
        </div>
      </div>

      <div className="border-t border-[#D5CEC0]">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-5 flex flex-col sm:flex-row justify-between items-center gap-2 text-[11px] uppercase tracking-[0.16em] text-[#6B675B]">
          <span>© {new Date().getFullYear()} ApnaMart. All rights reserved.</span>
          <span>Warm Ivory Edition</span>
        </div>
      </div>
    </footer>
  );
};
