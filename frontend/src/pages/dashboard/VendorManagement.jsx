import React, { useState, useEffect } from 'react';
import { adminApi } from '../../services/api';
import { useCart } from '../../context/CartContext';

export const VendorManagement = () => {
  const { showToast } = useCart();
  const [vendors, setVendors] = useState([]);
  const [error, setError] = useState(null);

  const load = () => {
    adminApi
      .getAllVendors(0, 50)
      .then((res) => {
        setVendors(res?.content || []);
        setError(null);
      })
      .catch((err) => setError(err.message || 'Admin access required.'));
  };

  useEffect(() => {
    load();
  }, []);

  const handleStatus = async (vendorId, status) => {
    try {
      await adminApi.updateVendorStatus(vendorId, status);
      showToast(`Vendor status updated to ${status}.`);
      load();
    } catch (err) {
      showToast(err.message || 'Failed to update status.');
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
            <th className="px-5 py-3">Business</th>
            <th className="px-5 py-3">Email</th>
            <th className="px-5 py-3">Status</th>
            <th className="px-5 py-3 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#E9E4DA]">
          {vendors.map((v) => (
            <tr key={v.id}>
              <td className="px-5 py-4 font-display text-xl text-[#292820]">{v.businessName}</td>
              <td className="px-5 py-4 text-xs text-[#6B675B]">{v.businessEmail}</td>
              <td className="px-5 py-4 text-[10px] uppercase tracking-[0.16em] text-[#777B65]">{v.status}</td>
              <td className="px-5 py-4 text-right space-x-2">
                {['ACTIVE', 'PENDING', 'SUSPENDED'].map((st) => (
                  <button
                    key={st}
                    onClick={() => handleStatus(v.id, st)}
                    disabled={v.status === st}
                    className="btn-editorial-subtle !py-1.5 !px-3"
                  >
                    {st}
                  </button>
                ))}
              </td>
            </tr>
          ))}
          {vendors.length === 0 && (
            <tr><td colSpan="4" className="px-5 py-10 text-center text-[#6B675B]">No vendors found.</td></tr>
          )}
        </tbody>
      </table>
    </div>
  );
};
