import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { productsApi, categoriesApi } from '../services/api';
import { ProductCard } from '../components/common/ProductCard';

export const ProductsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const searchParamQuery = searchParams.get('search') || '';
  const filterParam = searchParams.get('filter') || 'all';

  const [searchQuery, setSearchQuery] = useState(searchParamQuery);
  const [activeFilter, setActiveFilter] = useState(filterParam);
  const [sortBy, setSortBy] = useState('featured');
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    setSearchQuery(searchParamQuery);
    setActiveFilter(filterParam);
  }, [searchParamQuery, filterParam]);

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      setError(null);
      try {
        if (searchParamQuery.trim()) {
          const searchRes = await productsApi.search(searchParamQuery.trim(), 0, 50);
          if (searchRes && searchRes.content) {
            setProducts(searchRes.content);
          } else if (Array.isArray(searchRes)) {
            setProducts(searchRes);
          } else {
            setProducts([]);
          }
        } else {
          const allRes = await productsApi.getAll(0, 50);
          if (allRes && allRes.content) {
            setProducts(allRes.content);
          } else if (Array.isArray(allRes)) {
            setProducts(allRes);
          } else {
            setProducts([]);
          }
        }
      } catch (err) {
        setError(err.message || 'Error loading products from server');
        setProducts([]);
      } finally {
        setLoading(false);
      }

      try {
        const catRes = await categoriesApi.getAll(0, 50);
        if (catRes && catRes.content) {
          setCategories(catRes.content);
        } else if (Array.isArray(catRes)) {
          setCategories(catRes);
        }
      } catch {}
    }
    loadData();
  }, [searchParamQuery]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const params = new URLSearchParams(searchParams);
    if (searchQuery.trim()) {
      params.set('search', searchQuery.trim());
    } else {
      params.delete('search');
    }
    setSearchParams(params);
  };

  const handleFilterChange = (categoryName) => {
    setActiveFilter(categoryName);
    const params = new URLSearchParams(searchParams);
    if (categoryName === 'all') {
      params.delete('filter');
    } else {
      params.set('filter', categoryName);
    }
    setSearchParams(params);
  };

  const filteredAndSortedProducts = useMemo(() => {
    let result = [...products];

    // Filter by Category
    if (activeFilter !== 'all') {
      const activeFilterLower = activeFilter.toLowerCase().trim();
      result = result.filter((p) => {
        const catName = (p.categoryName || '').toLowerCase().trim();
        return catName === activeFilterLower || catName.includes(activeFilterLower);
      });
    }

    // Sort
    if (sortBy === 'price-low') {
      result.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-high') {
      result.sort((a, b) => b.price - a.price);
    } else if (sortBy === 'name') {
      result.sort((a, b) => (a.productName || '').localeCompare(b.productName || ''));
    }

    return result;
  }, [products, activeFilter, sortBy]);

  return (
    <main className="flex-grow pt-36 md:pt-40 lg:pt-44 pb-section-gap w-full px-4 sm:px-8 md:px-12 lg:px-16 bg-background text-foreground transition-colors duration-300">
      {/* Header */}
      <div className="mb-10 text-center md:text-left border-b border-border/60 pb-6">
        <span className="eyebrow text-[#C5A880] dark:text-[#D4B996] block mb-1">
          APNAMART CATALOG
        </span>
        <h1 className="font-display text-4xl sm:text-5xl md:text-6xl text-foreground font-semibold tracking-tight">
          {searchParamQuery ? `Search: "${searchParamQuery}"` : 'The Curated Collection'}
        </h1>
        <p className="text-sm text-muted-foreground mt-2 max-w-xl">
          Explore multi-vendor creations crafted for elegance, luxury, and longevity.
        </p>
      </div>

      {/* Controls Bar: Search, Category Filters, Sort */}
      <div className="flex flex-col lg:flex-row justify-between items-stretch lg:items-center gap-4 mb-10">
        {/* Category Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 lg:pb-0 scrollbar-hide">
          <button
            onClick={() => handleFilterChange('all')}
            className={`px-5 py-2 rounded-full text-xs font-semibold tracking-wider uppercase transition-all whitespace-nowrap ${
              activeFilter === 'all'
                ? 'bg-[#1E1B1C] text-white dark:bg-[#F8F6F0] dark:text-[#121011] shadow-sm font-bold'
                : 'bg-card border border-border text-[#1E1B1C]/80 dark:text-[#F8F6F0]/80 hover:border-[#C5A880] hover:text-[#C5A880]'
            }`}
          >
            All Products ({products.length})
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => handleFilterChange(cat.categoryName.trim())}
              className={`px-5 py-2 rounded-full text-xs font-semibold tracking-wider uppercase transition-all whitespace-nowrap ${
                activeFilter.toLowerCase().trim() === cat.categoryName.toLowerCase().trim()
                  ? 'bg-[#1E1B1C] text-white dark:bg-[#F8F6F0] dark:text-[#121011] shadow-sm font-bold'
                  : 'bg-card border border-border text-[#1E1B1C]/80 dark:text-[#F8F6F0]/80 hover:border-[#C5A880] hover:text-[#C5A880]'
              }`}
            >
              {cat.categoryName.trim()}
            </button>
          ))}
        </div>

        {/* Search Input & Sort Dropdown */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <form onSubmit={handleSearchSubmit} className="relative flex-grow sm:w-64">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search products..."
              className="w-full pl-9 pr-4 py-2 bg-card border border-border rounded-full text-xs text-foreground focus:outline-none focus:border-[#C5A880] focus:ring-1 focus:ring-[#C5A880] tracking-wide placeholder:text-muted-foreground/60"
            />
            <span className="material-symbols-outlined absolute left-3 top-2.5 text-muted-foreground text-[16px]">
              search
            </span>
          </form>

          {/* Sort */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground uppercase tracking-wider hidden sm:inline">
              Sort:
            </span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-card border border-border text-xs text-foreground px-3 py-2 rounded-md focus:outline-none focus:border-[#C5A880] cursor-pointer"
            >
              <option value="featured">Featured</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="name">Alphabetical</option>
            </select>
          </div>
        </div>
      </div>

      {/* Products Grid / State */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-gutter">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
            <div key={n} className="bg-card rounded-md aspect-[3/4] animate-pulse border border-border/30" />
          ))}
        </div>
      ) : error ? (
        <div className="text-center py-20 bg-card rounded-md border border-border/40">
          <span className="material-symbols-outlined text-4xl text-muted-foreground mb-3">error_outline</span>
          <h3 className="font-display text-2xl text-foreground font-semibold mb-2">
            Failed to Load Products
          </h3>
          <p className="text-sm text-muted-foreground max-w-md mx-auto mb-6">
            {error}
          </p>
        </div>
      ) : filteredAndSortedProducts.length === 0 ? (
        <div className="text-center py-20 bg-card rounded-md border border-border/40">
          <span className="material-symbols-outlined text-4xl text-muted-foreground mb-3">inventory_2</span>
          <h3 className="font-display text-2xl text-foreground font-semibold mb-2">
            No Products Found
          </h3>
          <p className="text-sm text-muted-foreground max-w-md mx-auto mb-6">
            {searchParamQuery
              ? `No products match your search keyword "${searchParamQuery}".`
              : activeFilter !== 'all'
              ? `No products found under the "${activeFilter}" category.`
              : 'There are currently no products available in the database.'}
          </p>
          {(searchParamQuery || activeFilter !== 'all') && (
            <button
              onClick={() => {
                setSearchParams({});
                setActiveFilter('all');
                setSearchQuery('');
              }}
              className="px-6 py-2.5 bg-foreground text-background text-xs font-semibold tracking-widest uppercase rounded-full hover:opacity-90"
            >
              Reset Filters
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-gutter">
          {filteredAndSortedProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </main>
  );
};
