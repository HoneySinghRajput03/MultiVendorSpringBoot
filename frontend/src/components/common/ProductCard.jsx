import React from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { ShimmerButton } from '@/components/ui/shimmer-button';

// Curated high-resolution images matching user-provided product photography
export const getProductImage = (product) => {
  const name = (product?.productName || product?.name || '').toLowerCase();
  const cat = (product?.categoryName || product?.category || '').toLowerCase();

  if (name.includes('iphone 15 pro') || (name.includes('iphone') && cat.includes('mobile'))) {
    return '/images/iphone-15-pro.jpg';
  }
  if (name.includes('s24') || name.includes('s25') || name.includes('samsung') || (name.includes('galaxy') && cat.includes('mobile'))) {
    return '/images/samsung-s24-ultra.jpg';
  }
  if (name.includes('apple watch') || name.includes('series 9')) {
    return '/images/apple-watch-s9.jpg';
  }
  if (name.includes('noise') || name.includes('colorfit') || cat.includes('watch')) {
    return '/images/noise-colorfit-pro-5.jpg';
  }

  return product?.imageUrl || product?.image || '/images/iphone-15-pro.jpg';
};

export const ProductCard = ({ product }) => {
  const { addToCart } = useCart();

  const handleQuickAdd = (e) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart(product, 1);
  };

  const name = product.productName || product.name || product.title;
  const image = getProductImage(product);
  const category = product.categoryName || product.category || 'Atelier Collection';
  const price = product.price || 0;

  return (
    <div className="group block relative bg-card dark:bg-[#1A1819] rounded-md overflow-hidden border border-border/40 dark:border-white/[0.05] hover:border-[#C5A880]/50 dark:hover:border-[#D4B996]/50 transition-all duration-300 shadow-soft hover:shadow-luxe">
      <Link to={`/products/${product.id}`} className="block">
        {/* Product Portrait Container (3:4 ratio) */}
        <div className="aspect-[3/4] relative overflow-hidden bg-muted">
          <img
            src={image}
            alt={name}
            className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700 ease-out"
            loading="lazy"
          />

          {/* Category Badge - Crystal Clear, High-Contrast Visibility in BOTH Light & Dark Modes */}
          <div className="absolute top-3 left-3 bg-[#FAF8F5]/95 dark:bg-[#1A1819]/95 text-[#1E1B1C] dark:text-[#F8F6F0] border border-black/15 dark:border-white/15 px-3 py-1 rounded-full text-[0.62rem] tracking-[0.22em] font-bold uppercase z-10 shadow-md backdrop-blur-md">
            {category}
          </div>

          {/* Quick Add Action (Bag Icon Only) */}
          <div className="absolute right-3 bottom-3 opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-y-2 group-hover:translate-y-0 z-20">
            <ShimmerButton
              onClick={handleQuickAdd}
              aria-label="Add to shopping bag"
              className="!w-10 !h-10 !p-0 !rounded-full shadow-luxe flex items-center justify-center"
            >
              <span className="material-symbols-outlined text-[19px]">shopping_bag</span>
            </ShimmerButton>
          </div>
        </div>

        {/* Product Meta */}
        <div className="p-4 text-center">
          <p className="eyebrow text-muted-foreground dark:text-[#9E9895] mb-1 text-[0.62rem] tracking-[0.24em]">
            {category}
          </p>
          <h3 className="font-display text-[1.15rem] leading-snug text-foreground mb-1.5 line-clamp-1 group-hover:text-[#C5A880] dark:group-hover:text-[#D4B996] transition-colors font-medium">
            {name}
          </h3>
          <p className="font-display text-lg font-semibold text-[#C5A880] dark:text-[#D4B996]">
            ₹{price.toLocaleString('en-IN')}
          </p>
        </div>
      </Link>
    </div>
  );
};
