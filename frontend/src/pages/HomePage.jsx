import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { productsApi, categoriesApi, vendorsApi } from '../services/api';
import { ProductCard } from '../components/common/ProductCard';

const getCategoryImage = (name = '') => {
  const n = name.toLowerCase();
  if (n.includes('watch')) return '/images/product-watch.jpg';
  if (n.includes('laptop') || n.includes('electronic') || n.includes('tech')) return '/images/product-laptop.jpg';
  if (n.includes('mobile') || n.includes('phone')) return '/images/product-phone.jpg';
  return '/images/product-home.jpg';
};

export const HomePage = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function loadStorefront() {
      setLoading(true);
      setError(null);
      try {
        const [prodRes, catRes, venRes] = await Promise.all([
          productsApi.getAll(0, 8),
          categoriesApi.getAll(0, 4),
          vendorsApi.getAll(0, 4),
        ]);
        setProducts(prodRes?.content || []);
        setCategories(catRes?.content || []);
        setVendors(venRes?.content || []);
      } catch (err) {
        setError(err.message || 'Unable to load storefront catalog.');
      } finally {
        setLoading(false);
      }
    }
    loadStorefront();
  }, []);

  return (
    <main className="pt-[104px] bg-[#F7F5F0] text-[#292820]">
      {/* 1. Sonnette-Inspired Editorial Masthead Hero (Pure Flat Ivory, Zero Gradients) */}
      <section className="border-b border-[#DDD6C8]">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 pt-10 lg:pt-14 pb-10">
          <div className="grid grid-cols-1 md:grid-cols-12 items-end gap-6 mb-8">
            <div className="md:col-span-3 text-xs text-[#6B675B] leading-relaxed hidden md:block">
              We bring together independent sellers, thoughtful design, and enduring everyday essentials.
            </div>
            <div className="md:col-span-6 text-center">
              <span className="eyebrow text-[#777B65] block mb-2">Multi-Vendor Marketplace</span>
              <h1 className="font-display text-[clamp(3.6rem,11vw,9.5rem)] leading-[0.88] font-normal tracking-[-0.02em] text-[#292820] uppercase">
                ApnaMart
              </h1>
            </div>
            <div className="md:col-span-3 text-xs text-[#6B675B] md:text-right leading-relaxed">
              Curated pieces across living, timepieces, and modern technology — shipped directly to you.
            </div>
          </div>

          {/* Wide Editorial Hero Photograph */}
          <div className="bg-[#E9E4DA] border border-[#DDD6C8] overflow-hidden aspect-[16/9] max-h-[680px] w-full">
            <img
              src="/images/editorial-hero.jpg"
              alt="Curated ApnaMart living and everyday luxury objects"
              className="w-full h-full object-cover object-center"
            />
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-7">
            <p className="text-xs uppercase tracking-[0.2em] text-[#777B65]">
              Seasonal Edit — Direct from Verified Vendors
            </p>
            <div className="flex flex-wrap gap-4">
              <Link to="/products" className="btn-editorial-primary">
                Shop Collection
              </Link>
              <Link to="/vendors" className="btn-editorial-secondary">
                Explore Vendors
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Editorial Statement Band (Sonnette Typography Rhythm) */}
      <section className="bg-[#FFFFFF] border-b border-[#DDD6C8]">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-20 lg:py-24 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-6">
            <span className="eyebrow text-[#A58B70] block">Our Philosophy</span>
            <h2 className="font-display text-4xl sm:text-5xl xl:text-[3.75rem] font-normal leading-[1.08] text-[#292820]">
              We believe everyday objects should be chosen once,{' '}
              <span className="italic text-[#777B65]">and enjoyed for years.</span>
            </h2>
            <p className="text-sm sm:text-base text-[#575449] max-w-xl leading-relaxed">
              Every vendor on ApnaMart is curated for material honesty, quiet aesthetics, and dependable stock fulfillment. Browse by department or explore independent seller storefronts.
            </p>
            <div className="pt-2">
              <Link to="/categories" className="link-editorial">
                Explore All Departments
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="bg-[#E9E4DA] border border-[#DDD6C8] aspect-[3/4] overflow-hidden max-w-md lg:ml-auto">
              <img
                src="/images/editorial-story.jpg"
                alt="Natural folded linens in muted olive, warm taupe, and ivory"
                className="w-full h-full object-cover object-center"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 3. Departments / Shop by Category (Photographic Editorial Cards) */}
      {categories.length > 0 && (
        <section className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-20 lg:py-24">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10 border-b border-[#DDD6C8] pb-5">
            <div>
              <span className="eyebrow block mb-2">Departments</span>
              <h2 className="font-display text-3xl sm:text-4xl font-normal text-[#292820]">
                Shop by Category
              </h2>
            </div>
            <Link to="/categories" className="link-editorial w-fit">
              View All Categories
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                to={`/products?categoryId=${cat.id}`}
                className="group block bg-[#FFFFFF] border border-[#E9E4DA] hover:border-[#292820] transition-colors"
              >
                <div className="aspect-[3/4] bg-[#E9E4DA] overflow-hidden">
                  <img
                    src={getCategoryImage(cat.categoryName)}
                    alt={cat.categoryName}
                    className="w-full h-full object-cover object-center group-hover:scale-[1.02] transition-transform duration-500"
                    loading="lazy"
                  />
                </div>
                <div className="p-5 flex items-center justify-between gap-2">
                  <div>
                    <h3 className="font-display text-2xl text-[#292820] font-normal">
                      {cat.categoryName}
                    </h3>
                    <p className="text-[11px] text-[#6B675B] mt-0.5 line-clamp-1">
                      {cat.description || 'Browse department'}
                    </p>
                  </div>
                  <span className="material-symbols-outlined text-[18px] text-[#777B65]">arrow_forward</span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* 4. New Arrivals / Live Products Grid */}
      <section className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 pb-24">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10 border-b border-[#DDD6C8] pb-5">
          <div>
            <span className="eyebrow block mb-2">Live Catalog</span>
            <h2 className="font-display text-3xl sm:text-4xl font-normal text-[#292820]">
              New Arrivals
            </h2>
          </div>
          <Link to="/products" className="link-editorial w-fit">
            Shop All Products
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="bg-[#E9E4DA] aspect-[3/4] animate-pulse" />
            ))}
          </div>
        ) : error ? (
          <div className="bg-[#FFFFFF] border border-[#DDD6C8] p-12 text-center">
            <p className="text-sm text-[#8F3A32]">{error}</p>
          </div>
        ) : products.length === 0 ? (
          <div className="bg-[#FFFFFF] border border-[#DDD6C8] p-14 text-center">
            <h3 className="font-display text-3xl text-[#292820] mb-2">Catalog is awaiting new arrivals</h3>
            <p className="text-sm text-[#6B675B] mb-6">
              Add categories and products from the Vendor Studio or Admin Console to populate the storefront.
            </p>
            <Link to="/vendor" className="btn-editorial-primary">
              Open Vendor Studio
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* 5. Featured Independent Vendors (Soft Beige Band) */}
      <section className="bg-[#E9E4DA] border-y border-[#DDD6C8]">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-20">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10 border-b border-[#D5CEC0] pb-5">
            <div>
              <span className="eyebrow text-[#777B65] block mb-2">Independent Sellers</span>
              <h2 className="font-display text-3xl sm:text-4xl font-normal text-[#292820]">
                Featured Vendors
              </h2>
            </div>
            <Link to="/vendors" className="link-editorial w-fit">
              View All Vendors
            </Link>
          </div>

          {vendors.length === 0 ? (
            <div className="bg-[#F7F5F0] border border-[#DDD6C8] p-12 flex flex-col md:flex-row items-center justify-between gap-6">
              <div>
                <h3 className="font-display text-3xl text-[#292820] mb-1">Sell on ApnaMart</h3>
                <p className="text-sm text-[#575449]">
                  Launch your independent storefront, update inventory, and fulfill customer orders from one calm workspace.
                </p>
              </div>
              <Link to="/vendor" className="btn-editorial-primary flex-shrink-0">
                Open Vendor Studio
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {vendors.map((v) => (
                <Link
                  key={v.id}
                  to={`/vendors/${v.id}`}
                  className="bg-[#F7F5F0] border border-[#DDD6C8] hover:border-[#292820] p-7 flex flex-col justify-between min-h-[176px] transition-colors"
                >
                  <div>
                    <span className="text-[10px] uppercase tracking-[0.2em] text-[#777B65] block mb-2">
                      {v.status || 'ACTIVE'} Seller
                    </span>
                    <h3 className="font-display text-2xl text-[#292820] font-normal mb-2">
                      {v.businessName}
                    </h3>
                    <p className="text-xs text-[#575449] line-clamp-2">
                      {v.description || 'Curated independent seller on ApnaMart.'}
                    </p>
                  </div>
                  <span className="link-editorial w-fit mt-5">Visit Storefront</span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 6. Oversized Editorial Footer Brand Callout */}
      <section className="bg-[#FFFFFF] border-b border-[#DDD6C8]">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-16 text-center">
          <p className="eyebrow text-[#777B65] mb-3">Built for Independent Sellers & Thoughtful Buyers</p>
          <p className="font-display text-[clamp(2.8rem,8vw,6.5rem)] leading-none text-[#292820] font-normal uppercase tracking-[0.04em]">
            ApnaMart
          </p>
        </div>
      </section>
    </main>
  );
};
