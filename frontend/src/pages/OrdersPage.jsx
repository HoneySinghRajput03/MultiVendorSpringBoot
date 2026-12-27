import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { ordersApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export const OrdersPage = () => {
  const { authUser, authLoading } = useAuth();
  const { showToast } = useCart();
  const [orders, setOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadOrders = useCallback(async () => {
    if (!authUser) {
      setOrders([]);
      setSelectedOrder(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const list = await ordersApi.getByCustomer(authUser.id);
      const safeList = Array.isArray(list) ? list : [];
      setOrders(safeList);
      setSelectedOrder((prev) => {
        if (prev) {
          const match = safeList.find((o) => o.id === prev.id);
          if (match) return match;
        }
        return safeList.length > 0 ? safeList[0] : null;
      });
    } catch (err) {
      setError(err.message || 'Failed to load orders');
    } finally {
      setLoading(false);
    }
  }, [authUser]);

  useEffect(() => {
    if (!authLoading) {
      loadOrders();
    }
  }, [authLoading, loadOrders]);

  const handleRemoveItem = async (orderId, itemId) => {
    try {
      const updatedOrder = await ordersApi.removeItem(orderId, itemId);
      setOrders((prev) => prev.map((o) => (o.id === orderId ? updatedOrder : o)));
      setSelectedOrder(updatedOrder);
      showToast('Item removed from order (orphan record deleted).');
    } catch (err) {
      showToast(err.message || 'Failed to remove order item.');
    }
  };

  return (
    <main className="pt-[104px] min-h-screen bg-[#F7F5F0] text-[#292820]">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-14">
        <div className="border-b border-[#DDD6C8] pb-8 mb-10">
          <span className="eyebrow block mb-2">Account History</span>
          <h1 className="font-display text-4xl sm:text-5xl font-normal text-[#292820]">
            Orders
          </h1>
          <p className="text-sm text-[#6B675B] mt-2">
            Retrieved using optimized single-query JOIN FETCH order loading.
          </p>
        </div>

        {!authUser ? (
          <div className="bg-[#FFFFFF] border border-[#DDD6C8] p-16 text-center">
            <h3 className="font-display text-3xl text-[#292820] mb-3">Sign in to view your orders</h3>
            <p className="text-sm text-[#6B675B] mb-8">
              Track past purchases and inspect order line items.
            </p>
            <Link to="/login?redirect=/orders" className="btn-editorial-primary">
              Sign In
            </Link>
          </div>
        ) : loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-24 bg-[#E9E4DA] animate-pulse" />
            ))}
          </div>
        ) : error ? (
          <div className="bg-[#FFFFFF] border border-[#DDD6C8] p-12 text-center">
            <p className="text-sm text-[#8F3A32]">{error}</p>
          </div>
        ) : orders.length === 0 ? (
          <div className="bg-[#FFFFFF] border border-[#DDD6C8] p-16 text-center">
            <h3 className="font-display text-3xl text-[#292820] mb-3">No orders yet</h3>
            <p className="text-sm text-[#6B675B] mb-8">
              Once you place an order, it will appear here with full item details.
            </p>
            <Link to="/products" className="btn-editorial-primary">
              Start Shopping
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5 space-y-3">
              {orders.map((order) => (
                <button
                  key={order.id}
                  onClick={() => setSelectedOrder(order)}
                  className={`w-full text-left bg-[#FFFFFF] border p-5 transition-colors ${
                    selectedOrder?.id === order.id
                      ? 'border-[#292820]'
                      : 'border-[#E9E4DA] hover:border-[#A58B70]'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-medium uppercase tracking-[0.16em] text-[#292820]">
                      Order #{order.id}
                    </span>
                    <span className="text-[10px] uppercase tracking-[0.16em] text-[#777B65] border border-[#DDD6C8] px-2.5 py-0.5">
                      {order.status || 'CONFIRMED'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs text-[#6B675B]">
                    <span>{order.orderDate}</span>
                    <span className="text-sm font-medium text-[#292820]">
                      ₹{(order.totalAmount || 0).toLocaleString('en-IN')}
                    </span>
                  </div>
                </button>
              ))}
            </div>

            <div className="lg:col-span-7 bg-[#FFFFFF] border border-[#DDD6C8] p-7">
              {selectedOrder && (
                <>
                  <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E9E4DA] pb-5 mb-6">
                    <div>
                      <span className="eyebrow block mb-1">Order Details</span>
                      <h2 className="font-display text-3xl text-[#292820]">
                        Order #{selectedOrder.id}
                      </h2>
                      <p className="text-xs text-[#6B675B] mt-1">
                        Placed on {selectedOrder.orderDate}
                      </p>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] uppercase tracking-[0.18em] text-[#6B675B] block">
                        Total Amount
                      </span>
                      <span className="text-2xl font-normal text-[#292820]">
                        ₹{(selectedOrder.totalAmount || 0).toLocaleString('en-IN')}
                      </span>
                    </div>
                  </div>

                  {!selectedOrder.items || selectedOrder.items.length === 0 ? (
                    <p className="text-sm text-[#6B675B] py-8">No items remaining in this order.</p>
                  ) : (
                    <div className="divide-y divide-[#E9E4DA]">
                      {selectedOrder.items.map((item) => (
                        <div key={item.id} className="py-4 flex items-center justify-between gap-4">
                          <div>
                            <h4 className="font-display text-xl text-[#292820]">
                              {item.productName || `Product #${item.productId}`}
                            </h4>
                            <div className="flex flex-wrap gap-3 text-xs text-[#6B675B] mt-0.5">
                              <span>Qty: {item.quantity}</span>
                              <span>Unit: ₹{(item.price || 0).toLocaleString('en-IN')}</span>
                              {item.vendorName && (
                                <span className="text-[#777B65]">Seller: {item.vendorName}</span>
                              )}
                            </div>
                          </div>
                          <div className="text-right flex flex-col items-end gap-2">
                            <span className="text-sm font-medium text-[#292820]">
                              ₹{((item.price || 0) * (item.quantity || 1)).toLocaleString('en-IN')}
                            </span>
                            <button
                              onClick={() => handleRemoveItem(selectedOrder.id, item.id)}
                              className="text-[10px] uppercase tracking-[0.16em] text-[#6B675B] hover:text-[#8F3A32]"
                            >
                              Remove Item
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </main>
  );
};
