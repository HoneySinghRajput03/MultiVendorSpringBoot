import React, { useState, useEffect } from 'react';
import { ordersApi, orderItemsApi, productsApi } from '../../services/api';
import { getProductImage } from '../../components/common/ProductCard';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';

export const OrderManagement = () => {
  const [orders, setOrders] = useState([]);
  const [orderItems, setOrderItems] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [orderToDelete, setOrderToDelete] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [notification, setNotification] = useState(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const [ordersRes, itemsRes, prodsRes] = await Promise.all([
        ordersApi.getAll(0, 100),
        orderItemsApi.getAll(0, 200),
        productsApi.getAll(0, 100),
      ]);

      const orderList = ordersRes?.content || (Array.isArray(ordersRes) ? ordersRes : []);
      const allItems = itemsRes?.content || (Array.isArray(itemsRes) ? itemsRes : []);
      const allProds = prodsRes?.content || (Array.isArray(prodsRes) ? prodsRes : []);

      setOrders(orderList);
      setOrderItems(allItems);
      setProducts(allProds);
    } catch (err) {
      showNotice(err.message || 'Failed to load orders', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const showNotice = (message, type = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3500);
  };

  const handleDeleteOrder = async () => {
    if (!orderToDelete) return;
    setIsSubmitting(true);
    try {
      await ordersApi.delete(orderToDelete.id);
      showNotice(`Order #${orderToDelete.id} removed successfully.`);
      setDeleteConfirmOpen(false);
      setOrderToDelete(null);
      if (selectedOrder?.id === orderToDelete.id) {
        setSelectedOrder(null);
      }
      loadData();
    } catch (err) {
      showNotice(err.message || 'Failed to delete order', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const productMap = new Map(products.map((p) => [p.id, p]));

  return (
    <div className="space-y-6 animate-fade-in-up">
      {/* Toast Notification Banner */}
      {notification && (
        <div
          className={`fixed top-20 right-6 z-50 px-5 py-3 rounded-md shadow-luxe flex items-center gap-3 border ${
            notification.type === 'error'
              ? 'bg-rose-500/10 border-rose-500/30 text-rose-500'
              : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-500'
          }`}
        >
          <span className="material-symbols-outlined text-[20px]">
            {notification.type === 'error' ? 'error' : 'check_circle'}
          </span>
          <span className="text-xs font-semibold">{notification.message}</span>
        </div>
      )}

      {/* Action Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-6">
        <div>
          <span className="eyebrow text-[#C5A880] text-xs">TRANSACTION AUDIT</span>
          <h1 className="font-display text-3xl font-semibold text-foreground">
            Acquisitions & Orders
          </h1>
        </div>
        <span className="text-xs text-muted-foreground">
          {orders.length} {orders.length === 1 ? 'Recorded Order' : 'Recorded Orders'} in Database
        </span>
      </div>

      {/* Orders Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Orders List */}
        <div className="lg:col-span-6 space-y-3">
          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((n) => (
                <div key={n} className="h-20 bg-card rounded border border-border/40 animate-pulse" />
              ))}
            </div>
          ) : orders.length === 0 ? (
            <div className="text-center py-16 bg-card rounded-md border border-border">
              <span className="material-symbols-outlined text-4xl text-muted-foreground mb-2">
                receipt_long
              </span>
              <p className="text-sm font-semibold">No Orders Recorded</p>
              <p className="text-xs text-muted-foreground mt-1">
                Client acquisitions will appear here in real-time.
              </p>
            </div>
          ) : (
            orders.map((ord) => {
              const isSelected = selectedOrder?.id === ord.id;
              const formattedDate = ord.orderDate
                ? new Date(ord.orderDate).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  })
                : 'Recent';

              const matchingItems = orderItems.filter((it) => Number(it.orderId) === Number(ord.id));

              return (
                <div
                  key={ord.id}
                  onClick={() => setSelectedOrder(ord)}
                  className={`p-4 rounded-md bg-card border cursor-pointer transition-all flex items-center justify-between ${
                    isSelected
                      ? 'border-[#C5A880] ring-1 ring-[#C5A880]/30 shadow-soft'
                      : 'border-border/60 hover:border-border'
                  }`}
                >
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="eyebrow text-[#C5A880] text-[0.62rem]">
                        ACQUISITION #{ord.id}
                      </span>
                      <span className="text-[10px] text-muted-foreground">{formattedDate}</span>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {matchingItems.length} {matchingItems.length === 1 ? 'line item' : 'line items'}
                    </p>
                  </div>

                  <div className="flex items-center gap-4">
                    <span className="font-display text-base font-semibold text-foreground">
                      ₹{(ord.totalAmount || 0).toLocaleString('en-IN')}
                    </span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setOrderToDelete(ord);
                        setDeleteConfirmOpen(true);
                      }}
                      className="p-1.5 rounded hover:bg-rose-500/10 text-rose-500 transition-colors"
                      title="Delete Order"
                    >
                      <span className="material-symbols-outlined text-[18px]">delete</span>
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Right: Selected Order Dossier */}
        <div className="lg:col-span-6">
          {selectedOrder ? (
            <div className="p-6 rounded-md bg-card border border-border shadow-soft space-y-6">
              <div className="flex items-start justify-between border-b border-border/60 pb-4">
                <div>
                  <span className="eyebrow text-[#C5A880] text-xs">ORDER DETAILS</span>
                  <h3 className="font-display text-2xl font-semibold text-foreground">
                    Order #{selectedOrder.id}
                  </h3>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Recorded Date: {selectedOrder.orderDate || 'Recent'}
                  </p>
                </div>
                <span className="font-display text-2xl font-semibold text-[#C5A880] dark:text-[#D4B996]">
                  ₹{(selectedOrder.totalAmount || 0).toLocaleString('en-IN')}
                </span>
              </div>

              {/* Order Items Breakdown */}
              <div>
                <h4 className="eyebrow text-xs text-muted-foreground tracking-[0.2em] mb-3">
                  LINE ITEMS FROM DATABASE
                </h4>
                {(() => {
                  const matchingItems = orderItems.filter(
                    (it) => Number(it.orderId) === Number(selectedOrder.id)
                  );

                  if (matchingItems.length === 0) {
                    return (
                      <p className="text-xs text-muted-foreground italic py-3">
                        Total consolidated valuation: ₹{(selectedOrder.totalAmount || 0).toLocaleString('en-IN')}
                      </p>
                    );
                  }

                  return (
                    <div className="space-y-2.5">
                      {matchingItems.map((it) => {
                        const prod = productMap.get(it.productId);
                        const name = prod?.productName || prod?.name || `Product #${it.productId}`;
                        const img = prod ? getProductImage(prod) : '/images/iphone-15-pro.jpg';
                        const unitPrice = it.price || prod?.price || 0;

                        return (
                          <div
                            key={it.id}
                            className="flex items-center justify-between p-2.5 rounded bg-background border border-border/40 text-xs"
                          >
                            <div className="flex items-center gap-3">
                              <img
                                src={img}
                                alt={name}
                                className="w-10 h-12 object-cover rounded border border-border/40"
                              />
                              <div>
                                <span className="font-semibold text-foreground block">{name}</span>
                                <span className="text-[11px] text-muted-foreground">
                                  Qty: {it.quantity || 1} × ₹{unitPrice.toLocaleString('en-IN')}
                                </span>
                              </div>
                            </div>
                            <span className="font-display font-semibold text-foreground">
                              ₹{((unitPrice) * (it.quantity || 1)).toLocaleString('en-IN')}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  );
                })()}
              </div>
            </div>
          ) : (
            <div className="h-full flex items-center justify-center p-12 text-center rounded-md bg-card border border-border">
              <div className="text-muted-foreground text-xs">
                <span className="material-symbols-outlined text-3xl mb-1 block">touch_app</span>
                Select an order from the left to inspect detailed line items.
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Delete Order Dialog */}
      <Dialog
        open={deleteConfirmOpen}
        onClose={() => setDeleteConfirmOpen(false)}
        maxWidth="xs"
        fullWidth
        PaperProps={{
          sx: {
            bgcolor: 'var(--card, #1A1819)',
            color: 'inherit',
            borderRadius: 2,
            border: '1px solid var(--border, rgba(255,255,255,0.1))',
          },
        }}
      >
        <DialogTitle className="font-display text-lg font-semibold">
          Delete Order Record
        </DialogTitle>
        <DialogContent>
          <p className="text-xs text-muted-foreground">
            Are you sure you want to remove Order #{orderToDelete?.id} from the database?
          </p>
        </DialogContent>
        <DialogActions className="p-4 border-t border-border gap-2">
          <button
            onClick={() => setDeleteConfirmOpen(false)}
            className="px-4 py-2 border border-border rounded text-xs font-semibold uppercase tracking-wider text-foreground hover:bg-muted"
          >
            Cancel
          </button>
          <button
            onClick={handleDeleteOrder}
            disabled={isSubmitting}
            className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded text-xs font-semibold uppercase tracking-wider"
          >
            {isSubmitting ? 'Deleting...' : 'Delete Order'}
          </button>
        </DialogActions>
      </Dialog>
    </div>
  );
};
