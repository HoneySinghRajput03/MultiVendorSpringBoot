import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { categoriesApi } from '../services/api';

export const CategoriesPage = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function loadCategories() {
      setLoading(true);
      setError(null);
      try {
        const res = await categoriesApi.getAll(0, 50);
        if (res && res.content) {
          setCategories(res.content);
        } else if (Array.isArray(res)) {
          setCategories(res);
        } else {
          setCategories([]);
        }
      } catch (err) {
        setError(err.message || 'Failed to load categories');
        setCategories([]);
      } finally {
        setLoading(false);
      }
    }
    loadCategories();
  }, []);

  return (
    <main className="flex-grow pt-36 md:pt-40 lg:pt-44 pb-section-gap w-full px-4 sm:px-8 md:px-12 lg:px-16 bg-background text-foreground transition-colors duration-300">
      <div className="mb-12 text-center md:text-left border-b border-border/60 pb-6">
        <span className="eyebrow text-[#C5A880] dark:text-[#D4B996] block mb-1">
          APNAMART DEPARTMENTS
        </span>
        <h1 className="font-display text-4xl sm:text-5xl md:text-6xl text-foreground font-semibold tracking-tight">
          Explore Categories
        </h1>
        <p className="text-sm text-muted-foreground mt-2 max-w-xl">
          Browse our tailored departments curated for every style, season, and occasion.
        </p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-8">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="bg-card rounded-md h-[380px] animate-pulse border border-border/30" />
          ))}
        </div>
      ) : error ? (
        <div className="text-center py-20 bg-card rounded-md border border-border/40">
          <span className="material-symbols-outlined text-4xl text-muted-foreground mb-3">error_outline</span>
          <h3 className="font-display text-2xl text-foreground font-semibold mb-2">
            Failed to Load Categories
          </h3>
          <p className="text-sm text-muted-foreground max-w-md mx-auto">
            {error}
          </p>
        </div>
      ) : categories.length === 0 ? (
        <div className="text-center py-20 bg-card rounded-md border border-border/40">
          <span className="material-symbols-outlined text-4xl text-muted-foreground mb-3">category</span>
          <h3 className="font-display text-2xl text-foreground font-semibold mb-2">
            No Categories Found
          </h3>
          <p className="text-sm text-muted-foreground max-w-md mx-auto">
            No category records exist in the database.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-8">
          {categories.map((category) => (
            <Link
              key={category.id}
              to={`/products?filter=${encodeURIComponent(category.categoryName.trim())}`}
              className="group relative rounded-md overflow-hidden shadow-soft hover:shadow-luxe h-[380px] flex flex-col justify-end p-8 border border-border transition-all duration-300 transform hover:-translate-y-1 bg-card"
            >
              {/* Image Background */}
              <div className="absolute inset-0 z-0">
                <img
                  src={category.imageUrl || (category.categoryName.toLowerCase().includes('phone') ? 'https://images.unsplash.com/photo-1695048133142-1a20484d2569?auto=format&fit=crop&w=1000&q=80' : 'https://images.unsplash.com/photo-1434494878577-86c23bcb06b9?auto=format&fit=crop&w=1000&q=80')}
                  alt={category.categoryName}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 brightness-90 group-hover:brightness-95"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent" />
              </div>

              {/* Content overlay */}
              <div className="relative z-10 text-white">
                <div className="flex items-center justify-between mb-2">
                  <span className="eyebrow text-[0.62rem] text-[#D4B996] bg-black/40 px-3 py-1 rounded backdrop-blur-sm border border-[#D4B996]/30 font-bold">
                    ATELIER DEPARTMENT
                  </span>
                  <span className="material-symbols-outlined text-white/80 group-hover:translate-x-1 group-hover:text-[#D4B996] transition-all text-xl">
                    arrow_forward
                  </span>
                </div>
                <h3 className="font-display text-3xl font-semibold mb-2">
                  {category.categoryName}
                </h3>
                <p className="text-xs text-white/80 line-clamp-2 max-w-md font-light">
                  {category.description || `Curated selections in ${category.categoryName}.`}
                </p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </main>
  );
};
