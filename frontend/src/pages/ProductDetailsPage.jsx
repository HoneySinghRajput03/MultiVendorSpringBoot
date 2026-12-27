import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { productsApi } from '../services/api';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { getProductImage } from '../components/common/ProductCard';

export const ProductDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart, cartItems } = useCart();
  const { isInWishlist, toggleWishlist } = useAuth();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    async function loadProduct() {
      setLoading(true);
      setError(null);
      try {
        const res = await productsApi.getById(id);
        setProduct(res);
      } catch (err) {
        setError(err.message || 'Product not found');
      } finally {
        setLoading(false);
      }
    }
    loadProduct();
  }, [id]);

  if (loading) {
    return (
      <main className="pt-[120px] max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 animate-pulse">
          <div className="lg:col-span-6 aspect-[4/5] bg-[#E9E4DA]" />
          <div className="lg:col-span-6 space-y-5 pt-6">
            <div className="h-3 w-24 bg-[#E9E4DA]" />
            <div className="h-12 w-3/4 bg-[#E9E4DA]" />
            <div className="h-8 w-32 bg-[#E9E4DA]" />
          </div>
        </div>
      </main>
    );
  }

  if (error || !product) {
    return (
      <main className="pt-[140px] pb-28 text-center bg-[#F7F5F0] px-6">
        <h1 className="font-display text-4xl text-[#292820] mb-3">Product Not Found</h1>
        <p className="text-sm text-[#6B675B] mb-8">{error || 'This product may have been removed or is currently unavailable.'}</p>
        <Link to="/products" className="btn-editorial-secondary">
          Return to Collection
        </Link>
      </main>
    );
  }

  const stock = product.stock !== undefined && product.stock !== null ? product.stock : 0;
  const currentInBag =
    cartItems?.find((item) => String(item.productId) === String(product.id))?.quantity || 0;
  const remainingStock = Math.max(0, stock - currentInBag);
  const wished = isInWishlist(product.id);

  const handleAddToCart = () => {
    if (remainingStock <= 0) return;
    addToCart(product, Math.min(quantity, remainingStock));
    setQuantity(1);
  };

  const handleBuyNow = async () => {
    if (remainingStock > 0) {
      await addToCart(product, Math.min(quantity, remainingStock));
    }
    navigate('/cart');
  };

  return (
    <main className="pt-[104px] bg-[#F7F5F0] text-[#292820] min-h-screen">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-12 lg:py-16">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-[10px] uppercase tracking-[0.2em] text-[#6B675B] mb-10">
          <Link to="/" className="hover:text-[#292820]">Home</Link>
          <span>/</span>
          <Link to="/products" className="hover:text-[#292820]">Shop</Link>
          <span>/</span>
          <span className="text-[#292820] truncate max-w-xs">{product.productName}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Editorial Gallery */}
          <div className="lg:col-span-6 bg-[#E9E4DA] border border-[#DDD6C8]">
            <div className="aspect-[4/5] overflow-hidden">
              <img
                src={getProductImage(product)}
                alt={product.productName}
                className="w-full h-full object-cover object-center"
              />
            </div>
          </div>

          {/* Product Details */}
          <div className="lg:col-span-6 flex flex-col">
            <div className="border-b border-[#DDD6C8] pb-6 mb-6">
              <div className="flex items-center justify-between gap-4 mb-2">
                <span className="eyebrow text-[#777B65]">
                  {product.categoryName || 'Collection'}
                </span>
                {product.vendorId && product.vendorName && (
                  <Link
                    to={`/vendors/${product.vendorId}`}
                    className="text-[11px] uppercase tracking-[0.16em] text-[#A58B70] hover:text-[#292820] border-b border-[#A58B70]/40"
                  >
                    Sold by {product.vendorName}
                  </Link>
                )}
              </div>
              <h1 className="font-display text-4xl sm:text-5xl font-normal text-[#292820] leading-tight mb-4">
                {product.productName}
              </h1>
              <p className="text-2xl font-normal text-[#292820]">
                ₹{(product.price || 0).toLocaleString('en-IN')}
              </p>
            </div>

            <div className="mb-8">
              <h3 className="text-[10px] uppercase tracking-[0.2em] text-[#6B675B] mb-2">
                Description
              </h3>
              <p className="text-sm text-[#575449] leading-relaxed">
                {product.description || 'Crafted with thoughtful materials and timeless proportions.'}
              </p>
            </div>

            {/* Stock */}
            <div className="flex items-center gap-2.5 mb-8">
              <span className={`w-2 h-2 ${remainingStock > 0 ? 'bg-[#777B65]' : 'bg-[#8F3A32]'}`} />
              <span className="text-xs uppercase tracking-[0.14em] text-[#575449]">
                {stock > 0
                  ? currentInBag > 0
                    ? `In Stock (${stock} available · ${currentInBag} in bag)`
                    : `In Stock (${stock} available)`
                  : 'Currently Out of Stock'}
              </span>
            </div>

            {/* Quantity & Actions */}
            <div className="space-y-4 mb-10">
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex items-center border border-[#292820] bg-[#FFFFFF] w-fit">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    disabled={quantity <= 1 || remainingStock <= 0}
                    className="w-11 h-12 flex items-center justify-center hover:bg-[#E9E4DA] disabled:opacity-30"
                  >
                    <span className="material-symbols-outlined text-[16px]">remove</span>
                  </button>
                  <span className="w-12 text-center text-xs font-medium">
                    {remainingStock > 0 ? Math.min(quantity, remainingStock) : 0}
                  </span>
                  <button
                    onClick={() => setQuantity(Math.min(remainingStock, quantity + 1))}
                    disabled={remainingStock <= 0 || quantity >= remainingStock}
                    className="w-11 h-12 flex items-center justify-center hover:bg-[#E9E4DA] disabled:opacity-30"
                  >
                    <span className="material-symbols-outlined text-[16px]">add</span>
                  </button>
                </div>

                <button
                  onClick={handleAddToCart}
                  disabled={stock === 0 || remainingStock <= 0}
                  className="btn-editorial-primary flex-grow"
                >
                  {remainingStock <= 0 ? 'All Available Units in Bag' : 'Add to Shopping Bag'}
                </button>

                <button
                  type="button"
                  onClick={() => toggleWishlist(product.id)}
                  aria-label="Toggle wishlist"
                  className="w-12 h-12 bg-[#FFFFFF] border border-[#292820] flex items-center justify-center hover:bg-[#E9E4DA] transition-colors flex-shrink-0"
                >
                  <span
                    className="material-symbols-outlined text-[20px]"
                    style={{ fontVariationSettings: wished ? "'FILL' 1, 'wght' 300" : "'FILL' 0, 'wght' 300" }}
                  >
                    favorite
                  </span>
                </button>
              </div>

              <button
                onClick={handleBuyNow}
                disabled={stock === 0}
                className="btn-editorial-secondary w-full"
              >
                Buy Now
              </button>
            </div>

            {/* Minimal Details Strip */}
            <div className="border-t border-[#DDD6C8] pt-6 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-[#575449]">
              <div className="flex items-center gap-2.5">
                <span className="material-symbols-outlined text-[18px] text-[#777B65]">local_shipping</span>
                <span>Complimentary insured shipping</span>
              </div>
              <div className="flex items-center gap-2.5">
                <span className="material-symbols-outlined text-[18px] text-[#777B65]">verified_user</span>
                <span>Verified multi-vendor authenticity</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
};
