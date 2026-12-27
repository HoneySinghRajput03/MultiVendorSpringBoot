import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { productsApi } from '../services/api';
import { ProductCard } from '../components/common/ProductCard';
import { ShimmerButton } from '@/components/ui/shimmer-button';

export const HomePage = () => {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchProducts() {
      setLoading(true);
      setError(null);
      try {
        const res = await productsApi.getAll(0, 4);
        if (res && res.content) {
          setFeaturedProducts(res.content);
        } else if (Array.isArray(res)) {
          setFeaturedProducts(res.slice(0, 4));
        } else {
          setFeaturedProducts([]);
        }
      } catch (err) {
        setError(err.message || 'Failed to load products from server');
        setFeaturedProducts([]);
      } finally {
        setLoading(false);
      }
    }
    fetchProducts();
  }, []);

  return (
    <main className="pt-[86px] md:pt-[92px] w-full bg-background transition-colors duration-300">
      {/* Editorial Hero Campaign with Bright, High-Resolution Fashion Imagery */}
      <section
        className="relative min-h-[88vh] flex items-center justify-center overflow-hidden w-full bg-cover bg-no-repeat bg-center"
        style={{
          backgroundImage: "url('/hero-fashion.png')",
          backgroundPosition: "center center",
          backgroundSize: "cover",
          backgroundRepeat: "no-repeat",
        }}
      >
        {/* Left-side readability veil in light mode; subtle dark contrast in dark mode */}
        <div className="absolute inset-0 bg-gradient-to-r from-background/45 via-background/15 to-transparent dark:from-black/75 dark:via-black/35 dark:to-transparent pointer-events-none transition-colors duration-300" />
        
        {/* Soft, Minimal Bottom Transition in Dark Mode - Reduced Height and Subdued Contrast */}
        <div className="absolute inset-x-0 bottom-0 h-28 md:h-40 bg-gradient-to-t from-background/60 to-transparent dark:from-[#121011]/85 dark:via-[#121011]/35 dark:to-transparent pointer-events-none transition-colors duration-300" />

        {/* Hero Copy Canvas */}
        <div className="relative z-10 w-full px-4 sm:px-8 md:px-12 lg:px-16 text-center md:text-left flex flex-col items-center md:items-start gap-5 fade-in-up py-16 md:py-24">
          <span className="eyebrow text-[#C5A880] dark:text-[#D4B996] px-4 py-1.5 border border-[#C5A880]/40 dark:border-[#D4B996]/40 rounded-full bg-card/85 dark:bg-[#1A1819]/85 backdrop-blur-md shadow-soft">
            ApnaMart Premium Collection
          </span>
          <h1 className="font-display text-5xl sm:text-6xl md:text-7xl lg:text-8xl text-foreground font-semibold leading-[1.04] tracking-tight max-w-4xl drop-shadow-[0_2px_12px_rgba(0,0,0,0.15)] dark:drop-shadow-[0_2px_16px_rgba(0,0,0,0.7)]">
            Everything You Love.<br />
            <span className="italic font-normal text-[#C5A880] dark:text-[#D4B996]">All in One Place.</span>
          </h1>
          <p className="text-base md:text-lg text-foreground/90 dark:text-[#F8F6F0]/95 max-w-2xl leading-relaxed font-normal drop-shadow-[0_1px_8px_rgba(0,0,0,0.1)] dark:drop-shadow-[0_1px_10px_rgba(0,0,0,0.6)]">
            Discover a curated multi-vendor marketplace of luxury apparel, timeless essentials, and artisanal craftsmanship designed for the modern lifestyle.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 mt-3 w-full sm:w-auto">
            <Link to="/products">
              <ShimmerButton className="!rounded-full !px-9 !py-4 shadow-luxe">
                <span>Shop The Collection</span>
                <span className="material-symbols-outlined text-[16px] transition-transform duration-300 group-hover:translate-x-1.5">
                  arrow_forward
                </span>
              </ShimmerButton>
            </Link>
            <Link
              to="/categories"
              className="btn-pill-secondary group"
            >
              <span>Explore Categories</span>
            </Link>
          </div>
        </div>
      </section>

      {/* ApnaMart Values Highlight Bar */}
      <section className="reveal-on-scroll border-y border-border/60 dark:border-white/[0.04] bg-card py-9 transition-colors duration-300 w-full">
        <div className="w-full px-4 sm:px-8 md:px-12 lg:px-16 grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8 divide-x-0 md:divide-x divide-border/40 dark:divide-white/[0.04]">
          <div className="flex items-center gap-3.5 px-2 md:px-4">
            <span className="material-symbols-outlined text-[#C5A880] dark:text-[#D4B996] text-2xl">
              verified
            </span>
            <div>
              <h4 className="eyebrow text-foreground text-[0.68rem] tracking-[0.2em]">
                AUTHENTIC QUALITY
              </h4>
              <p className="text-xs text-muted-foreground mt-0.5">
                Verified multi-vendor artisans
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3.5 px-2 md:px-4">
            <span className="material-symbols-outlined text-[#C5A880] dark:text-[#D4B996] text-2xl">
              diamond
            </span>
            <div>
              <h4 className="eyebrow text-foreground text-[0.68rem] tracking-[0.2em]">
                CURATED LUXURY
              </h4>
              <p className="text-xs text-muted-foreground mt-0.5">
                Premium materials & design
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3.5 px-2 md:px-4">
            <span className="material-symbols-outlined text-[#C5A880] dark:text-[#D4B996] text-2xl">
              local_shipping
            </span>
            <div>
              <h4 className="eyebrow text-foreground text-[0.68rem] tracking-[0.2em]">
                EXPRESS DISPATCH
              </h4>
              <p className="text-xs text-muted-foreground mt-0.5">
                Complimentary insured delivery
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3.5 px-2 md:px-4">
            <span className="material-symbols-outlined text-[#C5A880] dark:text-[#D4B996] text-2xl">
              workspace_premium
            </span>
            <div>
              <h4 className="eyebrow text-foreground text-[0.68rem] tracking-[0.2em]">
                ATELIER GUARANTEE
              </h4>
              <p className="text-xs text-muted-foreground mt-0.5">
                Bespoke support & protection
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Pieces Grid */}
      <section className="reveal-on-scroll py-section-gap w-full px-4 sm:px-8 md:px-12 lg:px-16 transition-colors duration-300">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-12 border-b border-border/60 pb-6 gap-4">
          <div>
            <span className="eyebrow text-[#C5A880] dark:text-[#D4B996] block mb-1">
              APNAMART ATELIER
            </span>
            <h2 className="font-display text-3xl sm:text-4xl md:text-5xl text-foreground font-semibold">
              Curated Selections
            </h2>
          </div>
          <Link
            to="/products"
            className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-[#1E1B1C] dark:text-[#F8F6F0] hover:text-[#C5A880] dark:hover:text-[#D4B996] transition-colors"
          >
            <span>View Full Archive</span>
            <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-gutter">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="bg-card rounded-md aspect-[3/4] animate-pulse border border-border/30" />
            ))}
          </div>
        ) : error ? (
          <div className="text-center py-16 bg-card rounded-md border border-border/40">
            <span className="material-symbols-outlined text-4xl text-muted-foreground mb-3">error_outline</span>
            <h3 className="font-display text-2xl text-foreground font-semibold mb-2">
              Unable to Load Featured Creations
            </h3>
            <p className="text-sm text-muted-foreground max-w-md mx-auto mb-6">
              {error}
            </p>
          </div>
        ) : featuredProducts.length === 0 ? (
          <div className="text-center py-16 bg-card rounded-md border border-border/40">
            <span className="material-symbols-outlined text-4xl text-muted-foreground mb-3">inventory_2</span>
            <h3 className="font-display text-2xl text-foreground font-semibold mb-2">
              No Products in Database
            </h3>
            <p className="text-sm text-muted-foreground max-w-md mx-auto">
              Please add products via the API or backend admin.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-gutter">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* Brand Ethos & Narrative Bento Section */}
      <section className="reveal-on-scroll py-section-gap border-t border-border/60 bg-muted/40 w-full px-4 sm:px-8 md:px-12 lg:px-16 transition-colors duration-300">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center max-w-6xl mx-auto">
          <div className="lg:col-span-6 space-y-6">
            <span className="eyebrow text-[#C5A880] dark:text-[#D4B996] tracking-[0.25em]">
              THE APNAMART PHILOSOPHY
            </span>
            <h2 className="font-display text-4xl sm:text-5xl text-foreground font-semibold leading-tight">
              Where Exceptional Vendors Meet Discerning Patrons.
            </h2>
            <p className="text-sm sm:text-base text-muted-foreground leading-relaxed font-light">
              Every creation featured in ApnaMart represents meticulous dedication to craft, premium materials, and sustainable luxury. We unite premier designers, independent craftsmen, and established ateliers into one cohesive, effortless shopping experience.
            </p>
            <div className="pt-2">
              <Link to="/categories">
                <button className="px-8 py-3.5 bg-foreground text-background text-xs font-semibold uppercase tracking-[0.2em] rounded-full hover:opacity-90 transition-opacity">
                  Discover Our Departments
                </button>
              </Link>
            </div>
          </div>
          <div className="lg:col-span-6 aspect-[4/3] rounded-md overflow-hidden border border-border/60 shadow-soft">
            <img
              src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1000&q=85"
              alt="ApnaMart Boutique Interior"
              className="w-full h-full object-cover object-center"
            />
          </div>
        </div>
      </section>
    </main>
  );
};
