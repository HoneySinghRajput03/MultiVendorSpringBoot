import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useUser } from '../context/UserContext';
import { ShimmerButton } from '@/components/ui/shimmer-button';

export const CartPage = () => {
  const { cartItems, totalItemsCount, subtotal, total, removeFromCart, updateQuantity, clearCart } =
    useCart();
  const { createNewOrder } = useUser();
  const navigate = useNavigate();
  const [isCheckingOut, setIsCheckingOut] = useState(false);

  const handleCheckout = async () => {
    setIsCheckingOut(true);
    try {
      // Ensure ordered quantity strictly does not exceed actual available stock
      const validatedCartItems = cartItems.map((item) => {
        const availableStock = item.stock !== undefined && item.stock !== null ? item.stock : item.quantity;
        return {
          ...item,
          quantity: Math.max(1, Math.min(item.quantity, availableStock)),
        };
      });

      const validatedTotal = validatedCartItems.reduce(
        (acc, item) => acc + item.price * item.quantity,
        0
      );

      await createNewOrder(validatedCartItems, validatedTotal);
      await clearCart();
      setIsCheckingOut(false);
      navigate('/orders');
    } catch {
      setIsCheckingOut(false);
      navigate('/orders');
    }
  };

  return (
    <main className="flex-grow pt-36 md:pt-40 lg:pt-44 pb-section-gap w-full px-4 sm:px-8 md:px-12 lg:px-16 bg-background text-foreground transition-colors duration-300">
      {/* Header */}
      <div className="mb-12 border-b border-border/60 pb-6">
        <span className="eyebrow text-[#C5A880] dark:text-[#D4B996] block mb-1">
          YOUR SELECTIONS
        </span>
        <h1 className="font-display text-4xl sm:text-5xl text-foreground font-semibold">
          Shopping Bag
        </h1>
        <p className="text-xs text-muted-foreground tracking-wider uppercase mt-1">
          {totalItemsCount} {totalItemsCount === 1 ? 'Item' : 'Items'} in Your Bag
        </p>
      </div>

      {cartItems.length > 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Cart Items List */}
          <div className="lg:col-span-8 space-y-6">
            {cartItems.map((item) => (
              <div
                key={item.id}
                className="flex flex-col sm:flex-row bg-card rounded-md p-5 border border-border shadow-soft interactive-card justify-between gap-5"
              >
                <div className="flex gap-5">
                  <div
                    className="w-24 h-32 sm:w-28 sm:h-36 bg-muted rounded bg-cover bg-top flex-shrink-0 border border-border"
                    style={{ backgroundImage: `url('${item.imageUrl}')` }}
                  />
                  <div className="flex flex-col justify-between">
                    <div>
                      <span className="eyebrow text-muted-foreground text-[0.62rem] tracking-[0.24em] block mb-1">
                        {item.categoryName || 'Product'}
                      </span>
                      <h3 className="font-display text-xl font-semibold text-foreground mb-1">
                        {item.productName}
                      </h3>
                      <p className="font-display text-base font-semibold text-[#C5A880] dark:text-[#D4B996]">
                        ₹{(item.price || 0).toLocaleString('en-IN')}
                      </p>
                    </div>

                    {/* Quantity Selector */}
                    <div className="flex items-center gap-3 mt-4">
                      <div className="flex items-center border border-border rounded-full bg-background px-2.5 py-1">
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          className="text-muted-foreground hover:text-foreground p-0.5 disabled:opacity-30 disabled:cursor-not-allowed"
                          disabled={item.quantity <= 1}
                        >
                          <span className="material-symbols-outlined text-[16px]">remove</span>
                        </button>
                        <span className="px-3 text-xs font-semibold">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          className="text-muted-foreground hover:text-foreground p-0.5 disabled:opacity-30 disabled:cursor-not-allowed"
                          disabled={item.stock !== undefined && item.quantity >= item.stock}
                        >
                          <span className="material-symbols-outlined text-[16px]">add</span>
                        </button>
                      </div>

                      <button
                        onClick={() => removeFromCart(item.id)}
                        className="text-muted-foreground hover:text-rose-500 text-xs tracking-wider uppercase flex items-center gap-1 transition-colors"
                      >
                        <span className="material-symbols-outlined text-[16px]">delete</span>
                        <span>Remove</span>
                      </button>
                    </div>
                  </div>
                </div>

                <div className="text-right flex sm:flex-col justify-between items-end">
                  <span className="font-display text-xl font-semibold text-foreground">
                    ₹{((item.price || 0) * item.quantity).toLocaleString('en-IN')}
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-4 bg-card rounded-md p-6 sm:p-8 border border-border shadow-soft space-y-6">
            <h3 className="font-display text-2xl font-semibold text-foreground border-b border-border/60 pb-4">
              Valuation Summary
            </h3>

            <div className="space-y-3 text-xs">
              <div className="flex justify-between text-muted-foreground">
                <span>Subtotal</span>
                <span className="font-medium text-foreground">
                  ₹{subtotal.toLocaleString('en-IN')}
                </span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>White-Glove Shipping</span>
                <span className="text-emerald-600 font-semibold uppercase tracking-wider">
                  Complimentary
                </span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>Estimated Taxes</span>
                <span className="font-medium text-foreground">Included</span>
              </div>
              <div className="border-t border-border/60 pt-4 flex justify-between text-base font-semibold text-foreground">
                <span>Total Amount</span>
                <span className="font-display text-2xl text-[#C5A880] dark:text-[#D4B996]">
                  ₹{total.toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            <ShimmerButton
              onClick={handleCheckout}
              disabled={isCheckingOut}
              className="w-full !py-4 !rounded-full !text-xs font-semibold tracking-[0.2em] uppercase shadow-luxe"
            >
              <span>{isCheckingOut ? 'Processing Acquisition...' : 'Place Order & Complete'}</span>
            </ShimmerButton>
          </div>
        </div>
      ) : (
        <div className="text-center py-24 bg-card rounded-md border border-border/40 max-w-2xl mx-auto">
          <span className="material-symbols-outlined text-5xl text-muted-foreground mb-4">
            shopping_bag
          </span>
          <h2 className="font-display text-3xl font-semibold mb-2">Your Bag is Empty</h2>
          <p className="text-sm text-muted-foreground mb-8">
            Your shopping bag is currently unoccupied. Explore our catalogue to curate your wardrobe.
          </p>
          <Link to="/products">
            <ShimmerButton className="!rounded-full !px-8 !py-3.5">
              <span>Explore Collection</span>
            </ShimmerButton>
          </Link>
        </div>
      )}
    </main>
  );
};
