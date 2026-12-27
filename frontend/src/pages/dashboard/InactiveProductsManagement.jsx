import React, { useState, useEffect } from 'react';
import { adminApi } from '../../services/api';
import { useCart } from '../../context/CartContext';

export const InactiveProductsManagement = () => {
  const { showToast } = useCart();
  const [products, setProducts] = useState([]);
  const [error, setError] = useState(null);

  const load = () => {
    adminApi
      .getInactiveProducts(0, 50)
      .then((res) => {
        setProducts(res?.content || []);
        setError(null);
      })
      .catch((err) => setError(err.message || 'Admin access required.'));
  };

  useEffect(() => {
    load();
  }, []);

  const handleRestore = async (id) => {
    try {
      await adminApi.restoreProduct(id);
      showToast('Product restored to active catalog.');
      load();
    } catch (err) {
      showToast(err.message || 'Restore failed.');
    }
  };

  if (error) {
    return <div className="bg-[#FFFFFF] border border-[#DDD6C8] p-10 text-sm text-[#8F3A32]">{error}</div>;
  }

  return (
    <div className="space-y-4">
      <p className="text-xs text-[#6B675B]">
        Soft-deleted products are hidden from customers via Hibernate <code className="bg-[#E9E4DA] px-1.5 py-0.5">@SQLRestriction("is_deleted = false")</code> while remaining restorable here.
      </p>
      <div className="bg-[#FFFFFF] border border-[#DDD6C8] overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-[#E9E4DA] text-[10px] uppercase tracking-[0.18em] text-[#575449]">
            <tr>
              <th className="px-5 py-3">ID</th>
              <th className="px-5 py-3">Product</th>
              <th className="px-5 py-3">Price</th>
              <th className="px-5 py-3">Stock</th>
              <th className="px-5 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E9E4DA]">
            {products.map((p) => (
              <tr key={p.id}>
                <td className="px-5 py-4 text-xs text-[#6B675B]">#{p.id}</td>
                <td className="px-5 py-4 font-display text-lg text-[#292820]">{p.productName}</td>
                <td className="px-5 py-4">₹{(p.price || 0).toLocaleString('en-IN')}</td>
                <td className="px-5 py-4">{p.stock}</td>
                <td className="px-5 py-4 text-right">
                  <button onClick={() => handleRestore(p.id)} className="btn-editorial-primary !py-2 !px-4">
                    Restore
                  </button>
                </td>
              </tr>
            ))}
            {products.length === 0 && (
              <tr><td colSpan="5" className="px-5 py-10 text-center text-[#6B675B]">No soft-deleted products found.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
