import React, { useState, useEffect } from 'react';
import { useUser } from '../../context/UserContext';
import { ShimmerButton } from '@/components/ui/shimmer-button';

export const AddressModal = ({ isOpen, onClose }) => {
  const { profile, updateUserProfile } = useUser();
  const [formData, setFormData] = useState({
    address: '',
    city: '',
    state: '',
    pincode: '',
  });

  useEffect(() => {
    if (profile) {
      setFormData({
        address: profile.address || '',
        city: profile.city || '',
        state: profile.state || '',
        pincode: profile.pincode || '',
      });
    }
  }, [profile, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.address || !formData.pincode) {
      alert('Please fill in your street address and pincode');
      return;
    }

    await updateUserProfile({
      address: formData.address,
      city: formData.city,
      state: formData.state,
      pincode: formData.pincode,
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Modal Card */}
      <div className="relative w-full max-w-lg bg-card rounded-md shadow-luxe border border-border p-6 md:p-8 z-10 animate-fade-in-up">
        <div className="flex items-center justify-between mb-6 pb-3 border-b border-border">
          <div>
            <span className="eyebrow text-secondary dark:text-gold block mb-1">SHIPPING RESIDENCE</span>
            <h2 className="font-display text-2xl text-foreground font-semibold">
              Delivery Address
            </h2>
          </div>
          <button
            onClick={onClose}
            className="text-muted-foreground hover:text-foreground p-1 rounded-full hover:bg-accent transition-colors"
          >
            <span className="material-symbols-outlined text-[22px]">close</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium tracking-wider uppercase text-muted-foreground mb-1.5">
              Street Address & Residence
            </label>
            <input
              type="text"
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              placeholder="e.g. 740 Park Avenue, Apt 12B"
              className="w-full px-4 py-2.5 bg-background border border-border rounded text-sm text-foreground focus:outline-none focus:border-secondary focus:ring-1 focus:ring-secondary tracking-wide"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium tracking-wider uppercase text-muted-foreground mb-1.5">
                City
              </label>
              <input
                type="text"
                value={formData.city}
                onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                placeholder="New York"
                className="w-full px-4 py-2.5 bg-background border border-border rounded text-sm text-foreground focus:outline-none focus:border-secondary focus:ring-1 focus:ring-secondary tracking-wide"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-medium tracking-wider uppercase text-muted-foreground mb-1.5">
                State / Region
              </label>
              <input
                type="text"
                value={formData.state}
                onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                placeholder="NY"
                className="w-full px-4 py-2.5 bg-background border border-border rounded text-sm text-foreground focus:outline-none focus:border-secondary focus:ring-1 focus:ring-secondary tracking-wide"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium tracking-wider uppercase text-muted-foreground mb-1.5">
              Postal / Zip Code
            </label>
            <input
              type="text"
              value={formData.pincode}
              onChange={(e) => setFormData({ ...formData, pincode: e.target.value })}
              placeholder="10021"
              className="w-full px-4 py-2.5 bg-background border border-border rounded text-sm text-foreground focus:outline-none focus:border-secondary focus:ring-1 focus:ring-secondary tracking-wide"
              required
            />
          </div>

          <div className="pt-4 flex items-center justify-end gap-3 border-t border-border">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 text-muted-foreground hover:text-foreground text-xs font-semibold tracking-wider uppercase transition-colors"
            >
              Cancel
            </button>
            <ShimmerButton
              type="submit"
              className="!px-7 !py-2.5 !rounded-full !text-xs"
            >
              <span>Save Address</span>
            </ShimmerButton>
          </div>
        </form>
      </div>
    </div>
  );
};
