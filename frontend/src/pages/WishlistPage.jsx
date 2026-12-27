import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ProductCard } from '../components/common/ProductCard';

export const WishlistPage = () => {
  const { authUser, wishlistItems } = useAuth();

  return (
    <main className="pt-[104px] min-h-screen bg-[#F7F5F0] text-[#292820]">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-14">
        <div className="border-b border-[#DDD6C8] pb-8 mb-10">
          <span className="eyebrow block mb-2">Saved Edit</span>
          <h1 className="font-display text-4xl sm:text-5xl font-normal text-[#292820]">
            Wishlist
          </h1>
        </div>

        {!authUser ? (
          <div className="bg-[#FFFFFF] border border-[#DDD6C8] p-16 text-center">
            <h3 className="font-display text-3xl text-[#292820] mb-3">Sign in to view saved pieces</h3>
            <Link to="/login?redirect=/wishlist" className="btn-editorial-primary mt-4">
              Sign In
            </Link>
          </div>
        ) : wishlistItems.length === 0 ? (
          <div className="bg-[#FFFFFF] border border-[#DDD6C8] p-16 text-center">
            <h3 className="font-display text-3xl text-[#292820] mb-3">Your wishlist is empty</h3>
            <p className="text-sm text-[#6B675B] mb-8">Save pieces you love to revisit them anytime.</p>
            <Link to="/products" className="btn-editorial-primary">
              Browse Collection
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {wishlistItems.map((entry) =>
              entry.product ? <ProductCard key={entry.id} product={entry.product} /> : null
            )}
          </div>
        )}
      </div>
    </main>
  );
};
