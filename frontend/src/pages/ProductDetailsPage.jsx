import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { productsApi } from '../services/api';
import { useCart } from '../context/CartContext';
import { ShimmerButton } from '@/components/ui/shimmer-button';
import { getProductImage } from '../components/common/ProductCard';

export const ProductDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart, cartItems } = useCart();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [isAdding, setIsAdding] = useState(false);

  useEffect(() => {
    async function loadProduct() {
      setLoading(true);
      setError(null);
      try {
        const backendProd = await productsApi.getById(id);
        if (backendProd && (backendProd.id || backendProd.productName)) {
          setProduct(backendProd);
        } else {
          setError('Product not found');
        }
      } catch (err) {
        setError(err.message || 'Product not found on server');
      } finally {
        setLoading(false);
      }
    }
    loadProduct();
  }, [id]);

  if (loading) {
    return (
      <main className="w-full px-4 sm:px-8 md:px-12 lg:px-16 pt-36 md:pt-40 pb-20 md:pb-28 bg-background text-foreground animate-pulse">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 max-w-6xl mx-auto">
          <div className="md:col-span-6 aspect-[3/4] bg-card rounded-md border border-border/30" />
          <div className="md:col-span-6 space-y-4 pt-4">
            <div className="h-4 bg-card rounded w-24" />
            <div className="h-10 bg-card rounded w-3/4" />
            <div className="h-6 bg-card rounded w-32" />
            <div className="h-24 bg-card rounded w-full" />
            <div className="h-12 bg-card rounded w-full" />
          </div>
        </div>
      </main>
    );
  }

  if (error || !product) {
    return (
      <main className="w-full px-4 sm:px-8 md:px-12 lg:px-16 pt-40 pb-32 text-center bg-background text-foreground">
        <span className="material-symbols-outlined text-5xl text-muted-foreground mb-4">search_off</span>
        <h1 className="font-display text-3xl font-semibold mb-3">Creation Not Found</h1>
        <p className="text-sm text-muted-foreground mb-8 max-w-md mx-auto">
          The requested product does not exist in the database or may have been removed.
        </p>
        <Link
          to="/products"
          className="btn-pill-secondary"
        >
          <span>Return to Collection</span>
        </Link>
      </main>
    );
  }

  const name = product.productName || product.name || product.title;
  const image = getProductImage(product);
  const category = product.categoryName || product.category || 'Luxury Goods';
  const price = product.price || 0;
  const stock = product.stock !== undefined ? product.stock : 10;
  const description = product.description || 'Artisanal piece crafted with highest-grade materials.';

  const currentInBag = cartItems?.find(
    (item) => String(item.productId) === String(product?.id || id)
  )?.quantity || 0;
  const remainingStock = Math.max(0, stock - currentInBag);

  const handleAddToCart = () => {
    if (remainingStock <= 0) return;
    setIsAdding(true);
    const safeQty = Math.min(quantity, remainingStock);
    addToCart(product, safeQty);
    setQuantity(1);
    setTimeout(() => {
      setIsAdding(false);
    }, 600);
  };

  return (
    <main className="w-full px-4 sm:px-8 md:px-12 lg:px-16 pt-36 md:pt-40 pb-20 md:pb-28 bg-background text-foreground transition-colors duration-300">
      {/* Breadcrumbs */}
      <nav aria-label="Breadcrumb" className="flex items-center text-xs tracking-wider uppercase text-muted-foreground mb-8">
        <Link to="/" className="hover:text-foreground transition-colors">
          Home
        </Link>
        <span className="material-symbols-outlined mx-1.5 text-[14px]">chevron_right</span>
        <Link to="/products" className="hover:text-foreground transition-colors">
          {category}
        </Link>
        <span className="material-symbols-outlined mx-1.5 text-[14px]">chevron_right</span>
        <span className="text-foreground font-medium truncate max-w-xs">{name}</span>
      </nav>

      {/* Main Grid: Gallery & Product Info */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-10 lg:gap-14 max-w-6xl mx-auto">
        {/* Left: Product Imagery */}
        <div className="md:col-span-6 flex flex-col gap-4">
          <div className="aspect-[3/4] relative bg-muted rounded-md overflow-hidden border border-border/40 shadow-soft">
            <img
              src={image}
              alt={name}
              className="w-full h-full object-cover object-center"
            />
          </div>
        </div>

        {/* Right: Product Narrative & Actions */}
        <div className="md:col-span-6 flex flex-col justify-start">
          <div className="border-b border-border/60 pb-6 mb-6">
            <span className="eyebrow text-[#C5A880] dark:text-[#D4B996] tracking-[0.25em] block mb-1 font-semibold">
              {category}
            </span>
            <h1 className="font-display text-3xl sm:text-4xl md:text-5xl font-semibold text-foreground tracking-tight mb-3">
              {name}
            </h1>
            <p className="font-display text-2xl md:text-3xl font-semibold text-[#C5A880] dark:text-[#D4B996]">
              ₹{price.toLocaleString('en-IN')}
            </p>
          </div>

          {/* Description */}
          <div className="mb-8">
            <h3 className="eyebrow text-foreground text-xs tracking-[0.2em] font-semibold mb-2">
              CREATION DETAILS
            </h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {description}
            </p>
          </div>

          {/* Stock Status */}
          <div className="mb-6 flex items-center gap-2">
            <span className={`w-2.5 h-2.5 rounded-full ${remainingStock > 0 ? 'bg-emerald-500' : 'bg-rose-500'}`} />
            <span className="text-xs text-muted-foreground tracking-wide font-medium">
              {stock > 0
                ? currentInBag > 0
                  ? `In Stock (${stock} available · ${currentInBag} in bag)`
                  : `In Stock (${stock} available)`
                : 'Currently Out of Stock'}
            </span>
          </div>

          {/* Quantity & CTA */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 mb-8">
            {/* Quantity Selector */}
            <div className="flex items-center border border-border rounded-full bg-card px-3 py-1.5 w-fit">
              <button
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="p-1 hover:text-[#C5A880] transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                disabled={quantity <= 1 || remainingStock <= 0}
              >
                <span className="material-symbols-outlined text-[16px]">remove</span>
              </button>
              <span className="px-4 text-xs font-semibold text-foreground min-w-[2rem] text-center">
                {remainingStock > 0 ? Math.min(quantity, remainingStock) : 0}
              </span>
              <button
                onClick={() => setQuantity(Math.min(remainingStock, quantity + 1))}
                className="p-1 hover:text-[#C5A880] transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                disabled={remainingStock <= 0 || quantity >= remainingStock}
              >
                <span className="material-symbols-outlined text-[16px]">add</span>
              </button>
            </div>

            {/* Shimmer Add to Bag Button */}
            <ShimmerButton
              onClick={handleAddToCart}
              disabled={stock === 0 || remainingStock <= 0 || isAdding}
              className="flex-grow !py-4 !px-8 !rounded-full !text-xs font-semibold tracking-[0.2em] uppercase shadow-luxe disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <span className="material-symbols-outlined text-[18px]">shopping_bag</span>
              <span>
                {remainingStock <= 0
                  ? 'All Available Units in Bag'
                  : isAdding
                  ? 'Adding To Bag...'
                  : 'Add To Shopping Bag'}
              </span>
            </ShimmerButton>
          </div>

          {/* Value Props Strip */}
          <div className="border-t border-border/40 pt-6 grid grid-cols-2 gap-4 text-xs text-muted-foreground">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[#C5A880] text-[18px]">local_shipping</span>
              <span>Complimentary insured shipping</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[#C5A880] text-[18px]">verified_user</span>
              <span>100% Authenticity guaranteed</span>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
};
