import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useUser } from '../context/UserContext';
import { useAuth } from '../context/AuthContext';

export const CartPage = () => {
  const { cartItems, totalItemsCount, subtotal, total, removeFromCart, updateQuantity, clearCart, showToast } = useCart();
  const { createNewOrder } = useUser();
  const { authUser } = useAuth();
  const navigate = useNavigate();
  const [isCheckingOut, setIsCheckingOut] = useState(false);

  const handleCheckout = async () => {
    if (!authUser) {
      showToast('Please sign in to place your order.');
      navigate('/login?redirect=/cart');
      return;
    }

    setIsCheckingOut(true);
    try {
      const validatedItems = cartItems.map((item) => {
        const availableStock = item.stock !== undefined && item.stock !== null ? item.stock : item.quantity;
        return {
          ...item,
          quantity: Math.max(1, Math.min(item.quantity, availableStock)),
        };
      });
      const validatedTotal = validatedItems.reduce((acc, item) => acc + item.price * item.quantity, 0);

      await createNewOrder(validatedItems, validatedTotal);
      await clearCart();
      navigate('/orders');
    } catch (err) {
      showToast(err.message || 'Unable to place order.');
    } finally {
      setIsCheckingOut(false);
    }
  };

  return (
    <main className="pt-[104px] min-h-screen bg-[#F7F5F0] text-[#292820]">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-14">
        <div className="border-b border-[#DDD6C8] pb-8 mb-10">
          <span className="eyebrow block mb-2">Your Selections</span>
          <h1 className="font-display text-4xl sm:text-5xl font-normal text-[#292820]">
            Shopping Bag
          </h1>
          <p className="text-xs uppercase tracking-[0.18em] text-[#6B675B] mt-2">
            {totalItemsCount} {totalItemsCount === 1 ? 'Item' : 'Items'}
          </p>
        </div>

        {cartItems.length === 0 ? (
          <div className="bg-[#FFFFFF] border border-[#DDD6C8] p-16 text-center">
            <h3 className="font-display text-3xl text-[#292820] mb-3">Your bag is empty</h3>
            <p className="text-sm text-[#6B675B] mb-8">
              Explore curated essentials from our independent sellers.
            </p>
            <Link to="/products" className="btn-editorial-primary">
              Browse Collection
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-8 space-y-4">
              {cartItems.map((item) => (
                <div
                  key={item.id}
                  className="bg-[#FFFFFF] border border-[#E9E4DA] p-5 flex flex-col sm:flex-row justify-between gap-6"
                >
                  <div className="flex gap-5">
                    <Link
                      to={`/products/${item.productId}`}
                      className="w-24 h-32 bg-[#E9E4DA] flex-shrink-0 overflow-hidden"
                    >
                      <img
                        src={item.imageUrl}
                        alt={item.productName}
                        className="w-full h-full object-cover object-center"
                      />
                    </Link>
                    <div className="flex flex-col justify-between">
                      <div>
                        <span className="text-[10px] uppercase tracking-[0.18em] text-[#777B65] block mb-1">
                          {item.categoryName || 'Collection'}
                        </span>
                        <h3 className="font-display text-xl text-[#292820] font-medium mb-1">
                          {item.productName}
                        </h3>
                        <p className="text-sm text-[#575449]">
                          ₹{(item.price || 0).toLocaleString('en-IN')}
                        </p>
                      </div>

                      <div className="flex items-center gap-5 mt-4">
                        <div className="flex items-center border border-[#DDD6C8]">
                          <button
                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                            disabled={item.quantity <= 1}
                            className="w-8 h-8 flex items-center justify-center hover:bg-[#E9E4DA] disabled:opacity-30 disabled:cursor-not-allowed"
                          >
                            <span className="material-symbols-outlined text-[15px]">remove</span>
                          </button>
                          <span className="w-9 text-center text-xs font-medium">{item.quantity}</span>
                          <button
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            disabled={item.stock !== undefined && item.quantity >= item.stock}
                            className="w-8 h-8 flex items-center justify-center hover:bg-[#E9E4DA] disabled:opacity-30 disabled:cursor-not-allowed"
                          >
                            <span className="material-symbols-outlined text-[15px]">add</span>
                          </button>
                        </div>

                        <button
                          onClick={() => removeFromCart(item.id)}
                          className="text-[10px] uppercase tracking-[0.18em] text-[#6B675B] hover:text-[#8F3A32] border-b border-transparent hover:border-[#8F3A32]"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="flex sm:flex-col justify-between items-end">
                    <span className="text-base font-medium text-[#292820]">
                      ₹{((item.price || 0) * item.quantity).toLocaleString('en-IN')}
                    </span>
                    {item.stock !== undefined && (
                      <span className="text-[10px] uppercase tracking-[0.14em] text-[#777B65]">
                        Stock: {item.stock}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="lg:col-span-4 bg-[#FFFFFF] border border-[#DDD6C8] p-7 space-y-6">
              <h2 className="font-display text-2xl text-[#292820] border-b border-[#E9E4DA] pb-4">
                Order Summary
              </h2>

              <div className="space-y-3 text-sm text-[#575449]">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="text-[#292820]">₹{subtotal.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between">
                  <span>Shipping</span>
                  <span className="text-[#777B65] uppercase text-[11px] tracking-[0.14em]">Complimentary</span>
                </div>
                <div className="flex justify-between">
                  <span>Taxes</span>
                  <span className="text-[#292820]">Included</span>
                </div>
                <div className="border-t border-[#E9E4DA] pt-4 flex justify-between text-base font-medium text-[#292820]">
                  <span>Total</span>
                  <span>₹{total.toLocaleString('en-IN')}</span>
                </div>
              </div>

              <button
                onClick={handleCheckout}
                disabled={isCheckingOut}
                className="btn-editorial-primary w-full"
              >
                {isCheckingOut ? 'Placing Order...' : authUser ? 'Place Order' : 'Sign In to Checkout'}
              </button>

              <Link to="/products" className="btn-editorial-subtle w-full">
                Continue Shopping
              </Link>
            </div>
          </div>
        )}
      </div>
    </main>
  );
};
