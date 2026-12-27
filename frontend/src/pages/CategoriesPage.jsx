import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { categoriesApi } from '../services/api';

export const CategoriesPage = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    categoriesApi
      .getAll(0, 50)
      .then((res) => setCategories(res?.content || []))
      .catch((err) => setError(err.message || 'Failed to load categories'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <main className="pt-[104px] min-h-screen bg-[#F7F5F0] text-[#292820]">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-14">
        <div className="border-b border-[#DDD6C8] pb-8 mb-10">
          <span className="eyebrow block mb-2">Departments</span>
          <h1 className="font-display text-4xl sm:text-5xl font-normal text-[#292820]">
            Categories
          </h1>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-44 bg-[#E9E4DA] animate-pulse" />
            ))}
          </div>
        ) : error ? (
          <div className="bg-[#FFFFFF] border border-[#DDD6C8] p-12 text-center text-sm text-[#8F3A32]">
            {error}
          </div>
        ) : categories.length === 0 ? (
          <div className="bg-[#FFFFFF] border border-[#DDD6C8] p-16 text-center">
            <p className="text-sm text-[#6B675B]">No categories available yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                to={`/products?categoryId=${cat.id}`}
                className="group bg-[#FFFFFF] border border-[#E9E4DA] hover:border-[#292820] p-10 flex flex-col justify-between min-h-[200px] transition-colors"
              >
                <span className="eyebrow text-[#777B65]">Department</span>
                <div>
                  <h2 className="font-display text-3xl text-[#292820] font-normal mb-2 group-hover:text-[#777B65] transition-colors">
                    {cat.categoryName}
                  </h2>
                  <p className="text-sm text-[#6B675B] mb-5">
                    {cat.description || 'Explore curated products in this department.'}
                  </p>
                  <span className="link-editorial">Explore Products</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </main>
  );
};
