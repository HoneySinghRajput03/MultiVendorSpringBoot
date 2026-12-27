import React from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';

export const getProductImage = (product) => {
  const url = product?.imageUrl?.trim();
  // Preserve valid external or new editorial backend image URLs
  if (
    url &&
    !url.includes('iphone-15-pro') &&
    !url.includes('samsung-s24-ultra') &&
    !url.includes('apple-watch-s9') &&
    !url.includes('noise-colorfit-pro-5') &&
    !url.includes('hero-fashion')
  ) {
    return url;
  }

  const name = (product?.productName || product?.name || '').toLowerCase();
  const cat = (product?.categoryName || product?.category || '').toLowerCase();

  if (name.includes('watch') || cat.includes('watch') || name.includes('chrono') || name.includes('strap')) {
    return '/images/product-watch.jpg';
  }
  if (name.includes('laptop') || name.includes('macbook') || name.includes('asus') || name.includes('desk') || cat.includes('laptop') || cat.includes('electronic')) {
    return '/images/product-laptop.jpg';
  }
  if (name.includes('phone') || name.includes('iphone') || name.includes('samsung') || name.includes('galaxy') || cat.includes('mobile')) {
    return '/images/product-phone.jpg';
  }
  return '/images/product-home.jpg';
};

export const ProductCard = ({ product }) => {
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useAuth();

  const handleQuickAdd = (e) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart(product, 1);
  };

  const handleWishlist = (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(product.id);
  };

  const name = product.productName || product.name || product.title;
  const image = getProductImage(product);
  const category = product.categoryName || product.category || 'Collection';
  const price = product.price || 0;
  const stock = product.stock !== undefined && product.stock !== null ? product.stock : 0;
  const wished = isInWishlist(product.id);

  return (
    <article className="group flex flex-col bg-[#FFFFFF] border border-[#E9E4DA] hover:border-[#A58B70] transition-colors duration-200">
      <Link to={`/products/${product.id}`} className="block relative">
        <div className="aspect-[3/4] relative overflow-hidden bg-[#E9E4DA]">
          <img
            src={image}
            alt={name}
            className="w-full h-full object-cover object-center group-hover:scale-[1.02] transition-transform duration-500 ease-out"
            loading="lazy"
          />

          <button
            type="button"
            onClick={handleWishlist}
            aria-label={wished ? 'Remove from wishlist' : 'Save to wishlist'}
            className={`absolute top-3 right-3 w-9 h-9 bg-[#FFFFFF] border flex items-center justify-center transition-colors ${
              wished
                ? 'border-[#292820] text-[#292820]'
                : 'border-[#DDD6C8] text-[#6B675B] hover:border-[#292820] hover:text-[#292820]'
            }`}
          >
            <span
              className="material-symbols-outlined text-[18px]"
              style={{ fontVariationSettings: wished ? "'FILL' 1, 'wght' 300" : "'FILL' 0, 'wght' 300" }}
            >
              favorite
            </span>
          </button>

          {stock === 0 && (
            <div className="absolute bottom-0 inset-x-0 bg-[#292820] text-[#F7F5F0] text-center py-1.5 text-[10px] uppercase tracking-[0.2em]">
              Sold Out
            </div>
          )}
        </div>
      </Link>

      <div className="p-4 flex flex-col flex-grow justify-between gap-3">
        <div>
          <div className="flex items-center justify-between gap-2 mb-1">
            <span className="text-[10px] uppercase tracking-[0.18em] text-[#777B65] truncate">
              {category}
            </span>
            {product.vendorId && product.vendorName && (
              <Link
                to={`/vendors/${product.vendorId}`}
                className="text-[10px] uppercase tracking-[0.14em] text-[#A58B70] hover:text-[#292820] truncate"
              >
                {product.vendorName}
              </Link>
            )}
          </div>
          <Link to={`/products/${product.id}`}>
            <h3 className="font-display text-[1.22rem] leading-snug text-[#292820] font-normal line-clamp-1 hover:text-[#777B65] transition-colors">
              {name}
            </h3>
          </Link>
        </div>

        <div className="flex items-center justify-between pt-2.5 border-t border-[#E9E4DA]">
          <span className="text-sm font-medium text-[#292820]">
            ₹{price.toLocaleString('en-IN')}
          </span>
          <button
            type="button"
            onClick={handleQuickAdd}
            disabled={stock === 0}
            className="text-[10px] font-medium uppercase tracking-[0.18em] text-[#777B65] border-b border-[#777B65]/50 hover:text-[#292820] hover:border-[#292820] pb-0.5 transition-colors disabled:opacity-35 disabled:cursor-not-allowed"
          >
            {stock === 0 ? 'Unavailable' : 'Add to Bag'}
          </button>
        </div>
      </div>
    </article>
  );
};
