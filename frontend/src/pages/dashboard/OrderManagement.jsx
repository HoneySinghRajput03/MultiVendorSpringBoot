import React, { useState, useEffect } from 'react';
import { ordersApi } from '../../services/api';

export const OrderManagement = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const res = await ordersApi.getAll(0, 100);
      setOrders(res?.content || []);
      setError(null);
    } catch (err) {
      setError(err.message || 'Failed to load orders.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleStatusChange = async (order, status) => {
    try {
      await ordersApi.update(order.id, { status });
      load();
    } catch (err) {
      setError(err.message || 'Failed to update status.');
    }
  };

  if (error) {
    return <div className="bg-[#FFFFFF] border border-[#DDD6C8] p-10 text-sm text-[#8F3A32]">{error}</div>;
  }

  return (
    <div className="bg-[#FFFFFF] border border-[#DDD6C8] overflow-x-auto">
      <table className="w-full text-sm text-left">
        <thead className="bg-[#E9E4DA] text-[10px] uppercase tracking-[0.18em] text-[#575449]">
          <tr>
            <th className="px-5 py-3">Order</th>
            <th className="px-5 py-3">Date</th>
            <th className="px-5 py-3">Customer</th>
            <th className="px-5 py-3">Items</th>
            <th className="px-5 py-3">Total</th>
            <th className="px-5 py-3 text-right">Status</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#E9E4DA]">
          {loading ? (
            <tr><td colSpan="6" className="px-5 py-8 text-center text-[#6B675B]">Loading...</td></tr>
          ) : orders.length === 0 ? (
            <tr><td colSpan="6" className="px-5 py-8 text-center text-[#6B675B]">No orders yet.</td></tr>
          ) : (
            orders.map((o) => (
              <tr key={o.id}>
                <td className="px-5 py-4 font-medium">#{o.id}</td>
                <td className="px-5 py-4 text-xs text-[#6B675B]">{o.orderDate}</td>
                <td className="px-5 py-4 text-xs text-[#575449]">{o.customerName || 'Guest'}</td>
                <td className="px-5 py-4 text-xs">{o.items?.length || 0}</td>
                <td className="px-5 py-4 font-medium">₹{(o.totalAmount || 0).toLocaleString('en-IN')}</td>
                <td className="px-5 py-4 text-right">
                  <select
                    value={o.status || 'CONFIRMED'}
                    onChange={(e) => handleStatusChange(o, e.target.value)}
                    className="bg-[#F7F5F0] border border-[#DDD6C8] text-[11px] uppercase tracking-[0.12em] px-2.5 py-1.5"
                  >
                    {['PENDING', 'CONFIRMED', 'SHIPPED', 'DELIVERED', 'CANCELLED'].map((st) => (
                      <option key={st} value={st}>{st}</option>
                    ))}
                  </select>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
};
