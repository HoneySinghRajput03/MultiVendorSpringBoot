import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { LuxuryLogo } from '../common/LuxuryLogo';
import { ShimmerButton } from '@/components/ui/shimmer-button';

export const Footer = () => {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (email) {
      setSubscribed(true);
      setEmail('');
      setTimeout(() => setSubscribed(false), 4000);
    }
  };

  return (
    <footer className="reveal-on-scroll w-full bg-card border-t border-border/50 dark:border-white/[0.04] mt-auto transition-colors duration-300">
      {/* Newsletter Strip */}
      <div className="border-b border-border/40 dark:border-white/[0.04] py-12 px-4 sm:px-8 md:px-12 lg:px-16 w-full">
        <div className="w-full flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="text-center md:text-left">
            <span className="eyebrow text-secondary dark:text-gold block mb-1">
              APNAMART EXCLUSIVE DISPATCH
            </span>
            <h3 className="font-display text-2xl md:text-3xl text-foreground font-semibold">
              Subscribe for Private Releases, Curated Arrivals & Special Offers
            </h3>
          </div>
          <form onSubmit={handleSubscribe} className="w-full md:w-auto flex flex-col sm:flex-row max-w-md gap-3">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email address"
              className="px-4 py-3 bg-background border border-border/60 dark:border-white/[0.08] rounded-full text-sm text-foreground focus:outline-none focus:border-secondary focus:ring-1 focus:ring-secondary w-full sm:w-80 tracking-wide placeholder:text-muted-foreground/60"
              required
            />
            <ShimmerButton
              type="submit"
              className="!px-7 !py-3 !rounded-full !text-xs font-semibold whitespace-nowrap"
            >
              <span>{subscribed ? 'Subscribed' : 'Subscribe'}</span>
            </ShimmerButton>
          </form>
        </div>
      </div>

      {/* Main Footer Links */}
      <div className="py-16 px-4 sm:px-8 md:px-12 lg:px-16 w-full">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12">
          {/* Brand Description */}
          <div className="md:col-span-4 flex flex-col gap-4">
            <LuxuryLogo size="large" showTagline={true} />
            <p className="text-sm text-muted-foreground leading-relaxed mt-2 max-w-sm">
              ApnaMart is a scalable multi-vendor retail storefront delivering modern elegance, premium craftsmanship, and timeless quality. Discover curated fashion, tailored essentials, and luxury lifestyle creations.
            </p>
          </div>

          {/* Column: Departments */}
          <div className="md:col-span-2 flex flex-col gap-3">
            <h4 className="eyebrow text-foreground text-xs tracking-[0.2em] font-semibold mb-2">
              COLLECTIONS
            </h4>
            <Link to="/products?filter=Dresses" className="text-xs text-muted-foreground hover:text-secondary dark:hover:text-gold transition-colors link-underline w-fit">
              Haute Couture
            </Link>
            <Link to="/products?filter=Coats" className="text-xs text-muted-foreground hover:text-secondary dark:hover:text-gold transition-colors link-underline w-fit">
              Outerwear & Capes
            </Link>
            <Link to="/products?filter=Footwear" className="text-xs text-muted-foreground hover:text-secondary dark:hover:text-gold transition-colors link-underline w-fit">
              Footwear Atelier
            </Link>
            <Link to="/products?filter=Jewelry" className="text-xs text-muted-foreground hover:text-secondary dark:hover:text-gold transition-colors link-underline w-fit">
              Fine Jewelry
            </Link>
          </div>

          {/* Column: Customer Concierge */}
          <div className="md:col-span-3 flex flex-col gap-3">
            <h4 className="eyebrow text-foreground text-xs tracking-[0.2em] font-semibold mb-2">
              CLIENT SERVICES
            </h4>
            <Link to="/orders" className="text-xs text-muted-foreground hover:text-secondary dark:hover:text-gold transition-colors link-underline w-fit">
              Order Status & Tracking
            </Link>
            <Link to="/profile" className="text-xs text-muted-foreground hover:text-secondary dark:hover:text-gold transition-colors link-underline w-fit">
              Delivery Residences
            </Link>
            <span className="text-xs text-muted-foreground">
              Complimentary White-Glove Shipping
            </span>
            <span className="text-xs text-muted-foreground">
              Authenticity Verification
            </span>
          </div>

          {/* Column: Multi-Vendor Marketplace */}
          <div className="md:col-span-3 flex flex-col gap-3">
            <h4 className="eyebrow text-foreground text-xs tracking-[0.2em] font-semibold mb-2">
              APNAMART ATELIER
            </h4>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Curated merchant partners across fashion, artisanal decor, and luxury lifestyle.
            </p>
            <div className="mt-3 flex items-center gap-3">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" />
              <span className="text-xs text-muted-foreground font-medium">
                Backend REST API Connected
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-border/30 dark:border-white/[0.04] py-6 px-4 sm:px-8 md:px-12 lg:px-16 w-full flex flex-col sm:flex-row justify-between items-center gap-4 text-xs text-muted-foreground">
        <p>© {new Date().getFullYear()} ApnaMart Inc. All rights reserved.</p>
        <p className="font-serif italic text-muted-foreground/80">
          The Curated Multi-Vendor Marketplace
        </p>
      </div>
    </footer>
  );
};
