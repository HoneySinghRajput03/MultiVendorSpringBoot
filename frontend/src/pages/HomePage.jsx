import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { productsApi, categoriesApi, vendorsApi } from '../services/api';
import { ProductCard } from '../components/common/ProductCard';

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
          categoriesApi.getAll(0, 6),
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
      {/* Editorial Split Hero — Flat, No Gradients */}
      <section className="border-b border-[#DDD6C8]">
        <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-12 min-h-[78vh]">
          <div className="lg:col-span-6 flex flex-col justify-center px-6 sm:px-10 lg:px-14 py-16 lg:py-20 bg-[#F7F5F0]">
            <span className="eyebrow text-[#777B65] mb-5">Curated Multi-Vendor Edit</span>
            <h1 className="font-display text-5xl sm:text-6xl xl:text-[4.5rem] font-normal leading-[1.06] tracking-[-0.01em] text-[#292820] mb-6">
              Refined essentials,<br />
              <span className="italic text-[#777B65]">crafted to endure.</span>
            </h1>
            <p className="text-sm sm:text-base text-[#575449] leading-relaxed max-w-md mb-10">
              Thoughtfully selected products from independent sellers across electronics, watches, accessories, and everyday living — delivered directly to your door.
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

          <div className="lg:col-span-6 bg-[#E9E4DA] relative min-h-[420px] lg:min-h-full overflow-hidden border-t lg:border-t-0 lg:border-l border-[#DDD6C8]">
            <img
              src="/hero-fashion.png"
              alt="ApnaMart curated collection"
              className="w-full h-full object-cover object-center"
            />
          </div>
        </div>
      </section>

      {/* Editorial Promise Strip */}
      <section className="bg-[#FFFFFF] border-b border-[#DDD6C8]">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-8 grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
          <div>
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#292820] font-medium mb-1">
              Verified Sellers
            </p>
            <p className="text-xs text-[#6B675B]">Curated independent storefronts</p>
          </div>
          <div className="md:border-x md:border-[#E9E4DA]">
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#292820] font-medium mb-1">
              Insured Delivery
            </p>
            <p className="text-xs text-[#6B675B]">Complimentary shipping on all orders</p>
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#292820] font-medium mb-1">
              Secure Checkout
            </p>
            <p className="text-xs text-[#6B675B]">Stock-verified order fulfillment</p>
          </div>
        </div>
      </section>

      {/* Featured Categories */}
      {categories.length > 0 && (
        <section className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-20">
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

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                to={`/products?categoryId=${cat.id}`}
                className="group bg-[#FFFFFF] border border-[#E9E4DA] hover:border-[#292820] p-6 flex flex-col justify-between min-h-[128px] transition-colors"
              >
                <span className="text-[10px] uppercase tracking-[0.2em] text-[#777B65]">
                  Edit
                </span>
                <div>
                  <h3 className="font-display text-xl text-[#292820] font-medium group-hover:text-[#777B65] transition-colors">
                    {cat.categoryName}
                  </h3>
                  <p className="text-[11px] text-[#6B675B] mt-1 line-clamp-1">
                    {cat.description || 'Browse collection'}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* New Arrivals / Featured Products */}
      <section className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 pb-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10 border-b border-[#DDD6C8] pb-5">
          <div>
            <span className="eyebrow block mb-2">Selected Pieces</span>
            <h2 className="font-display text-3xl sm:text-4xl font-normal text-[#292820]">
              New Arrivals
            </h2>
          </div>
          <Link to="/products" className="link-editorial w-fit">
            Browse All Products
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
            <p className="text-sm text-[#8F3A32] mb-2">{error}</p>
            <p className="text-xs text-[#6B675B]">Please verify the backend API is running and try again.</p>
          </div>
        ) : products.length === 0 ? (
          <div className="bg-[#FFFFFF] border border-[#DDD6C8] p-14 text-center">
            <h3 className="font-display text-2xl text-[#292820] mb-2">Catalog is awaiting new arrivals</h3>
            <p className="text-sm text-[#6B675B] mb-6">
              Add categories and products from the Vendor Studio or Admin Console to populate the storefront.
            </p>
            <Link to="/dashboard" className="btn-editorial-secondary">
              Open Admin Console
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

      {/* Featured Vendors */}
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
                <h3 className="font-display text-2xl text-[#292820] mb-1">Sell on ApnaMart</h3>
                <p className="text-sm text-[#575449]">
                  Launch your independent storefront and manage inventory, bulk catalogs, and orders in one place.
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
                  className="bg-[#F7F5F0] border border-[#DDD6C8] hover:border-[#292820] p-7 flex flex-col justify-between min-h-[168px] transition-colors"
                >
                  <div>
                    <span className="text-[10px] uppercase tracking-[0.2em] text-[#777B65] block mb-2">
                      {v.status || 'ACTIVE'} Seller
                    </span>
                    <h3 className="font-display text-2xl text-[#292820] font-medium mb-2">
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
    </main>
  );
};
