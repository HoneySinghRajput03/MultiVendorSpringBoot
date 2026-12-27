import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { vendorsApi } from '../services/api';
import { ProductCard } from '../components/common/ProductCard';

export const VendorStorefrontPage = () => {
  const { id } = useParams();
  const [vendor, setVendor] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const [vRes, pRes] = await Promise.all([
          vendorsApi.getById(id),
          vendorsApi.getProducts(id, 0, 50),
        ]);
        setVendor(vRes);
        setProducts(pRes?.content || []);
      } catch (err) {
        setError(err.message || 'Vendor not found');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id]);

  if (loading) {
    return (
      <main className="pt-[120px] max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 pb-20">
        <div className="h-44 bg-[#E9E4DA] animate-pulse" />
      </main>
    );
  }

  if (error || !vendor) {
    return (
      <main className="pt-[140px] min-h-screen bg-[#F7F5F0] text-center px-6">
        <h1 className="font-display text-4xl text-[#292820] mb-3">Vendor Not Found</h1>
        <Link to="/vendors" className="btn-editorial-secondary mt-4">Back to Vendors</Link>
      </main>
    );
  }

  return (
    <main className="pt-[104px] min-h-screen bg-[#F7F5F0] text-[#292820]">
      <section className="bg-[#E9E4DA] border-b border-[#DDD6C8]">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-16">
          <span className="eyebrow text-[#777B65] block mb-2">{vendor.status || 'ACTIVE'} Vendor Storefront</span>
          <h1 className="font-display text-5xl font-normal text-[#292820] mb-4">
            {vendor.businessName}
          </h1>
          <p className="text-sm text-[#575449] max-w-2xl leading-relaxed mb-4">
            {vendor.description || 'Independent seller offering curated goods on ApnaMart.'}
          </p>
          <div className="flex flex-wrap gap-6 text-xs text-[#6B675B]">
            <span>{vendor.businessEmail}</span>
            {vendor.phone && <span>{vendor.phone}</span>}
            {vendor.address && <span>{vendor.address}</span>}
          </div>
        </div>
      </section>

      <section className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-14">
        <h2 className="font-display text-3xl text-[#292820] border-b border-[#DDD6C8] pb-4 mb-8">
          Collection ({products.length})
        </h2>
        {products.length === 0 ? (
          <div className="bg-[#FFFFFF] border border-[#DDD6C8] p-12 text-center text-sm text-[#6B675B]">
            This vendor has not listed any products yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>
    </main>
  );
};
