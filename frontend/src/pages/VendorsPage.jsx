import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { vendorsApi } from '../services/api';

export const VendorsPage = () => {
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    vendorsApi
      .getAll(0, 50)
      .then((res) => setVendors(res?.content || []))
      .catch((err) => setError(err.message || 'Failed to load vendors'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <main className="pt-[104px] min-h-screen bg-[#F7F5F0] text-[#292820]">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-14">
        <div className="border-b border-[#DDD6C8] pb-8 mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="eyebrow block mb-2">Independent Sellers</span>
            <h1 className="font-display text-4xl sm:text-5xl font-normal text-[#292820]">
              Vendor Directory
            </h1>
          </div>
          <Link to="/vendor" className="btn-editorial-secondary w-fit">
            Become a Vendor
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => <div key={n} className="h-48 bg-[#E9E4DA] animate-pulse" />)}
          </div>
        ) : error ? (
          <div className="bg-[#FFFFFF] border border-[#DDD6C8] p-12 text-center text-sm text-[#8F3A32]">{error}</div>
        ) : vendors.length === 0 ? (
          <div className="bg-[#FFFFFF] border border-[#DDD6C8] p-16 text-center">
            <h3 className="font-display text-2xl text-[#292820] mb-2">No vendors registered yet</h3>
            <p className="text-sm text-[#6B675B] mb-6">Be the first seller to open a storefront on ApnaMart.</p>
            <Link to="/vendor" className="btn-editorial-primary">Open Vendor Studio</Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {vendors.map((v) => (
              <Link
                key={v.id}
                to={`/vendors/${v.id}`}
                className="bg-[#FFFFFF] border border-[#E9E4DA] hover:border-[#292820] p-8 flex flex-col justify-between min-h-[210px] transition-colors"
              >
                <div>
                  <span className="text-[10px] uppercase tracking-[0.2em] text-[#777B65] block mb-2">
                    {v.status || 'ACTIVE'}
                  </span>
                  <h2 className="font-display text-3xl text-[#292820] font-normal mb-2">
                    {v.businessName}
                  </h2>
                  <p className="text-sm text-[#6B675B] line-clamp-2">
                    {v.description || 'Curated seller on ApnaMart.'}
                  </p>
                </div>
                <span className="link-editorial w-fit mt-6">Visit Storefront</span>
              </Link>
            ))}
          </div>
        )}
      </div>
    </main>
  );
};
