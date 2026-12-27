import React, { useState, useEffect } from 'react';

export const AddressModal = ({ isOpen, onClose, initialData = {}, onSave }) => {
  const [formData, setFormData] = useState({
    address: '',
    city: '',
    state: '',
    pincode: '',
  });
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setFormData({
        address: initialData.address || '',
        city: initialData.city || '',
        state: initialData.state || '',
        pincode: initialData.pincode || '',
      });
      setError('');
    }
  }, [isOpen, initialData]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.address.trim() || !formData.city.trim()) {
      setError('Street address and city are required.');
      return;
    }
    onSave(formData);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-[#292820]/50" onClick={onClose} />
      <div className="relative w-full max-w-lg bg-[#FFFFFF] border border-[#292820] p-7 z-10">
        <div className="flex items-center justify-between border-b border-[#E9E4DA] pb-4 mb-5">
          <h2 className="font-display text-3xl text-[#292820] font-normal">Shipping Address</h2>
          <button onClick={onClose} className="text-[#6B675B] hover:text-[#292820]">
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        {error && (
          <div className="border border-[#8F3A32] bg-[#F7ECE9] text-[#8F3A32] text-xs px-4 py-2.5 mb-4">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            className="input-editorial"
            placeholder="Street Address"
            value={formData.address}
            onChange={(e) => setFormData({ ...formData, address: e.target.value })}
          />
          <div className="grid grid-cols-2 gap-4">
            <input
              className="input-editorial"
              placeholder="City"
              value={formData.city}
              onChange={(e) => setFormData({ ...formData, city: e.target.value })}
            />
            <input
              className="input-editorial"
              placeholder="State"
              value={formData.state}
              onChange={(e) => setFormData({ ...formData, state: e.target.value })}
            />
          </div>
          <input
            className="input-editorial"
            placeholder="Pincode"
            value={formData.pincode}
            onChange={(e) => setFormData({ ...formData, pincode: e.target.value })}
          />
          <div className="flex justify-end gap-3 pt-3 border-t border-[#E9E4DA]">
            <button type="button" onClick={onClose} className="btn-editorial-subtle">
              Cancel
            </button>
            <button type="submit" className="btn-editorial-primary">
              Save Address
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
