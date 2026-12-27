import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ordersApi, orderItemsApi, productsApi } from '../services/api';
import { ShimmerButton } from '@/components/ui/shimmer-button';
import { getProductImage } from '../components/common/ProductCard';

export const OrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [orderItems, setOrderItems] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedOrder, setSelectedOrder] = useState(null);

  useEffect(() => {
    async function loadOrdersAndData() {
      setLoading(true);
      setError(null);
      try {
        const [ordersRes, itemsRes, prodsRes] = await Promise.all([
          ordersApi.getAll(0, 50),
          orderItemsApi.getAll(0, 100),
          productsApi.getAll(0, 100),
        ]);

        const orderList = ordersRes?.content || (Array.isArray(ordersRes) ? ordersRes : []);
        const allItems = itemsRes?.content || (Array.isArray(itemsRes) ? itemsRes : []);
        const allProds = prodsRes?.content || (Array.isArray(prodsRes) ? prodsRes : []);

        setOrders(orderList);
        setOrderItems(allItems);
        setProducts(allProds);

        if (orderList.length > 0) {
          setSelectedOrder(orderList[0]);
        }
      } catch (err) {
        setError(err.message || 'Failed to retrieve orders');
        setOrders([]);
      } finally {
        setLoading(false);
      }
    }
    loadOrdersAndData();
  }, []);

  // Map items for selected order
  const currentOrderItems = selectedOrder
    ? orderItems.filter((item) => Number(item.orderId) === Number(selectedOrder.id))
    : [];

  const productMap = new Map(products.map((p) => [p.id, p]));

  return (
    <main className="flex-grow pt-36 md:pt-40 lg:pt-44 pb-section-gap w-full px-4 sm:px-8 md:px-12 lg:px-16 bg-background text-foreground transition-colors duration-300">
      {/* Header */}
      <div className="mb-10 text-center md:text-left border-b border-border/60 pb-6">
        <span className="eyebrow text-[#C5A880] dark:text-[#D4B996] block mb-1">
          CLIENT CONCIERGE
        </span>
        <h1 className="font-display text-4xl sm:text-5xl md:text-6xl text-foreground font-semibold tracking-tight">
          Order Archives
        </h1>
        <p className="text-sm text-muted-foreground mt-2 max-w-xl">
          Review your purchase history, track shipments, and inspect acquisition line items.
        </p>
      </div>

      {loading ? (
        <div className="space-y-4 max-w-5xl mx-auto">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-28 bg-card rounded-md border border-border/40 animate-pulse" />
          ))}
        </div>
      ) : error ? (
        <div className="text-center py-20 bg-card rounded-md border border-border/40 max-w-3xl mx-auto">
          <span className="material-symbols-outlined text-4xl text-muted-foreground mb-3">error_outline</span>
          <h3 className="font-display text-2xl text-foreground font-semibold mb-2">
            Failed to Load Orders
          </h3>
          <p className="text-sm text-muted-foreground max-w-md mx-auto">
            {error}
          </p>
        </div>
      ) : orders.length === 0 ? (
        <div className="text-center py-24 bg-card rounded-md border border-border/40 max-w-3xl mx-auto">
          <span className="material-symbols-outlined text-5xl text-muted-foreground mb-4">receipt_long</span>
          <h2 className="font-display text-3xl font-semibold mb-2 text-foreground">
            No Orders Placed Yet
          </h2>
          <p className="text-sm text-muted-foreground max-w-md mx-auto mb-8">
            Your archive is currently empty. Explore our curated catalog to acquire your first piece.
          </p>
          <Link to="/products">
            <ShimmerButton className="!rounded-full !px-8 !py-3.5">
              <span>Explore Collection</span>
            </ShimmerButton>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 max-w-6xl mx-auto">
          {/* Order List */}
          <div className="lg:col-span-5 flex flex-col gap-4">
            {orders.map((order) => {
              const isSelected = selectedOrder?.id === order.id;
              const formattedDate = order.orderDate
                ? new Date(order.orderDate).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  })
                : 'Recent Order';

              return (
                <div
                  key={order.id}
                  onClick={() => setSelectedOrder(order)}
                  className={`p-5 rounded-md border transition-all cursor-pointer bg-card ${
                    isSelected
                      ? 'border-[#C5A880] shadow-soft ring-1 ring-[#C5A880]/30'
                      : 'border-border/60 hover:border-border'
                  }`}
                >
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <span className="eyebrow text-[#C5A880] text-[0.62rem] block mb-0.5">
                        ORDER #{order.id}
                      </span>
                      <span className="text-xs text-muted-foreground">{formattedDate}</span>
                    </div>
                    <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 font-semibold uppercase tracking-wider">
                      Confirmed
                    </span>
                  </div>

                  <div className="flex justify-between items-end mt-4 pt-3 border-t border-border/40">
                    <span className="text-xs text-muted-foreground">Total Valuation</span>
                    <span className="font-display text-lg font-semibold text-foreground">
                      ₹{(order.totalAmount || 0).toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Selected Order Detail */}
          {selectedOrder && (
            <div className="lg:col-span-7 bg-card p-6 md:p-8 rounded-md border border-border/60 shadow-soft">
              <div className="flex justify-between items-start border-b border-border/60 pb-6 mb-6">
                <div>
                  <span className="eyebrow text-[#C5A880] text-xs block mb-1">
                    ORDER SUMMARY
                  </span>
                  <h3 className="font-display text-2xl font-semibold text-foreground">
                    Order #{selectedOrder.id}
                  </h3>
                  <p className="text-xs text-muted-foreground mt-1">
                    Placed on{' '}
                    {selectedOrder.orderDate
                      ? new Date(selectedOrder.orderDate).toLocaleDateString('en-US', {
                          month: 'long',
                          day: 'numeric',
                          year: 'numeric',
                        })
                      : 'Recently'}
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-xs text-muted-foreground block mb-1">Total Paid</span>
                  <span className="font-display text-2xl font-semibold text-[#C5A880] dark:text-[#D4B996]">
                    ₹{(selectedOrder.totalAmount || 0).toLocaleString('en-IN')}
                  </span>
                </div>
              </div>

              {/* Status Tracker */}
              <div className="bg-muted/40 p-4 rounded-md mb-6 border border-border/40">
                <div className="flex items-center gap-3">
                  <span className="material-symbols-outlined text-emerald-500">check_circle</span>
                  <div>
                    <h4 className="text-xs font-semibold text-foreground">Order Processed & Dispatched</h4>
                    <p className="text-[11px] text-muted-foreground">
                      Your order has been verified in the database and prepared for bespoke packaging.
                    </p>
                  </div>
                </div>
              </div>

              {/* Line Items List */}
              <div className="mb-6">
                <h4 className="eyebrow text-xs text-muted-foreground mb-3 tracking-[0.2em]">
                  ACQUISITION PIECES ({currentOrderItems.length || 'Summary'})
                </h4>
                {currentOrderItems.length > 0 ? (
                  <div className="space-y-3">
                    {currentOrderItems.map((item) => {
                      const prod = productMap.get(item.productId);
                      const name = prod?.productName || prod?.name || `Product #${item.productId}`;
                      const img = prod ? getProductImage(prod) : '/images/iphone-15-pro.jpg';
                      const unitPrice = item.price || prod?.price || 0;

                      return (
                        <div
                          key={item.id}
                          className="flex items-center justify-between p-3 rounded bg-background border border-border/40"
                        >
                          <div className="flex items-center gap-3">
                            <img
                              src={img}
                              alt={name}
                              className="w-12 h-14 object-cover rounded border border-border/40"
                            />
                            <div>
                              <h5 className="font-display text-sm font-semibold text-foreground">
                                {name}
                              </h5>
                              <p className="text-[11px] text-muted-foreground">
                                Qty: {item.quantity || 1} × ₹{unitPrice.toLocaleString('en-IN')}
                              </p>
                            </div>
                          </div>
                          <span className="font-display text-sm font-semibold text-foreground">
                            ₹{((unitPrice) * (item.quantity || 1)).toLocaleString('en-IN')}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-xs text-muted-foreground italic">
                    Consolidated order valuation: ₹{(selectedOrder.totalAmount || 0).toLocaleString('en-IN')}
                  </p>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex gap-4 pt-4 border-t border-border/40">
                <Link to="/products" className="flex-grow">
                  <ShimmerButton className="w-full !py-3 !rounded-full !text-xs font-semibold">
                    <span>Continue Shopping</span>
                  </ShimmerButton>
                </Link>
              </div>
            </div>
          )}
        </div>
      )}
    </main>
  );
};
