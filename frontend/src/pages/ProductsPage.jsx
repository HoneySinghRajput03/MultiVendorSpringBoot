import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { productsApi, categoriesApi } from '../services/api';
import { ProductCard } from '../components/common/ProductCard';

export const ProductsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [pageInfo, setPageInfo] = useState({ number: 0, totalPages: 1, totalElements: 0 });

  const initialSearch = searchParams.get('search') || '';
  const initialCat = searchParams.get('categoryId') || '';

  const [keyword, setKeyword] = useState(initialSearch);
  const [categoryId, setCategoryId] = useState(initialCat);
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [sort, setSort] = useState('newest');
  const [page, setPage] = useState(0);

  useEffect(() => {
    setKeyword(searchParams.get('search') || '');
    setCategoryId(searchParams.get('categoryId') || '');
    setPage(0);
  }, [searchParams]);

  useEffect(() => {
    categoriesApi
      .getAll(0, 50)
      .then((res) => setCategories(res?.content || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    async function fetchFiltered() {
      setLoading(true);
      setError(null);
      try {
        const res = await productsApi.filter({
          categoryId: categoryId || undefined,
          minPrice: minPrice !== '' ? Number(minPrice) : undefined,
          maxPrice: maxPrice !== '' ? Number(maxPrice) : undefined,
          keyword: keyword || undefined,
          sort,
          page,
          size: 12,
        });
        setProducts(res?.content || []);
        setPageInfo({
          number: res?.number || 0,
          totalPages: res?.totalPages || 1,
          totalElements: res?.totalElements || 0,
        });
      } catch (err) {
        setError(err.message || 'Failed to load products');
        setProducts([]);
      } finally {
        setLoading(false);
      }
    }
    fetchFiltered();
  }, [categoryId, minPrice, maxPrice, keyword, sort, page]);

  const handleReset = () => {
    setKeyword('');
    setCategoryId('');
    setMinPrice('');
    setMaxPrice('');
    setSort('newest');
    setPage(0);
    setSearchParams({});
  };

  return (
    <main className="pt-[104px] min-h-screen bg-[#F7F5F0] text-[#292820]">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-14">
        {/* Header */}
        <div className="border-b border-[#DDD6C8] pb-8 mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <span className="eyebrow block mb-2">ApnaMart Catalog</span>
            <h1 className="font-display text-4xl sm:text-5xl font-normal text-[#292820]">
              Shop Collection
            </h1>
          </div>
          <p className="text-xs uppercase tracking-[0.18em] text-[#6B675B]">
            {pageInfo.totalElements} {pageInfo.totalElements === 1 ? 'Product' : 'Products'}
          </p>
        </div>

        {/* Flat Filter Toolbar */}
        <div className="bg-[#FFFFFF] border border-[#DDD6C8] p-5 mb-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4 items-end">
          <div className="lg:col-span-2">
            <label className="text-[10px] uppercase tracking-[0.18em] text-[#6B675B] block mb-1.5">
              Search
            </label>
            <input
              type="text"
              value={keyword}
              onChange={(e) => {
                setKeyword(e.target.value);
                setPage(0);
              }}
              placeholder="Search by product name..."
              className="input-editorial !py-2.5"
            />
          </div>

          <div>
            <label className="text-[10px] uppercase tracking-[0.18em] text-[#6B675B] block mb-1.5">
              Category
            </label>
            <select
              value={categoryId}
              onChange={(e) => {
                setCategoryId(e.target.value);
                setPage(0);
              }}
              className="input-editorial !py-2.5"
            >
              <option value="">All Categories</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.categoryName}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-[10px] uppercase tracking-[0.18em] text-[#6B675B] block mb-1.5">
                Min ₹
              </label>
              <input
                type="number"
                min="0"
                value={minPrice}
                onChange={(e) => {
                  setMinPrice(e.target.value);
                  setPage(0);
                }}
                placeholder="0"
                className="input-editorial !py-2.5 !px-3"
              />
            </div>
            <div>
              <label className="text-[10px] uppercase tracking-[0.18em] text-[#6B675B] block mb-1.5">
                Max ₹
              </label>
              <input
                type="number"
                min="0"
                value={maxPrice}
                onChange={(e) => {
                  setMaxPrice(e.target.value);
                  setPage(0);
                }}
                placeholder="Any"
                className="input-editorial !py-2.5 !px-3"
              />
            </div>
          </div>

          <div>
            <label className="text-[10px] uppercase tracking-[0.18em] text-[#6B675B] block mb-1.5">
              Sort By
            </label>
            <select
              value={sort}
              onChange={(e) => {
                setSort(e.target.value);
                setPage(0);
              }}
              className="input-editorial !py-2.5"
            >
              <option value="newest">Newest</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="name_asc">Name: A to Z</option>
            </select>
          </div>

          <div>
            <button onClick={handleReset} className="btn-editorial-subtle w-full !py-2.5">
              Clear Filters
            </button>
          </div>
        </div>

        {/* Results Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
              <div key={n} className="aspect-[3/4] bg-[#E9E4DA] animate-pulse" />
            ))}
          </div>
        ) : error ? (
          <div className="bg-[#FFFFFF] border border-[#DDD6C8] p-12 text-center">
            <p className="text-sm text-[#8F3A32]">{error}</p>
          </div>
        ) : products.length === 0 ? (
          <div className="bg-[#FFFFFF] border border-[#DDD6C8] p-16 text-center">
            <h3 className="font-display text-2xl text-[#292820] mb-2">No matching products found</h3>
            <p className="text-sm text-[#6B675B] mb-6">
              Try adjusting your filters or clearing the search term.
            </p>
            <button onClick={handleReset} className="btn-editorial-secondary">
              Reset All Filters
            </button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>

            {pageInfo.totalPages > 1 && (
              <div className="mt-12 flex items-center justify-center gap-4 border-t border-[#DDD6C8] pt-8">
                <button
                  disabled={page <= 0}
                  onClick={() => setPage((p) => Math.max(0, p - 1))}
                  className="btn-editorial-subtle"
                >
                  Previous
                </button>
                <span className="text-xs uppercase tracking-[0.18em] text-[#575449]">
                  Page {pageInfo.number + 1} of {pageInfo.totalPages}
                </span>
                <button
                  disabled={page + 1 >= pageInfo.totalPages}
                  onClick={() => setPage((p) => p + 1)}
                  className="btn-editorial-subtle"
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </main>
  );
};
