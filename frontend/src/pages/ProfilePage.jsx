import React, { useState } from 'react';
import { useUser } from '../context/UserContext';
import { AddressModal } from '../components/common/AddressModal';
import { ShimmerButton } from '@/components/ui/shimmer-button';

export const ProfilePage = () => {
  const { user, profile, updateUserProfile } = useUser();
  const [isAddressModalOpen, setIsAddressModalOpen] = useState(false);
  const [isEditUserOpen, setIsEditUserOpen] = useState(false);
  const [formError, setFormError] = useState(null);
  const [successNotification, setSuccessNotification] = useState(null);
  const [isSaving, setIsSaving] = useState(false);

  const [userForm, setUserForm] = useState({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    email: user?.email || '',
    phone: user?.phone || '',
  });

  const handleOpenEdit = () => {
    setUserForm({
      firstName: user?.firstName || '',
      lastName: user?.lastName || '',
      email: user?.email || '',
      phone: user?.phone || '',
    });
    setFormError(null);
    setIsEditUserOpen(true);
  };

  const handleSaveUser = async (e) => {
    e.preventDefault();
    setFormError(null);
    setIsSaving(true);
    try {
      await updateUserProfile(userForm);
      setSuccessNotification('Profile updated successfully.');
      setIsEditUserOpen(false);
      setTimeout(() => setSuccessNotification(null), 4000);
    } catch (err) {
      const msg = err.message || '';
      if (msg.toLowerCase().includes('email')) {
        setFormError('This email is already registered.');
      } else if (msg.toLowerCase().includes('name')) {
        setFormError('This name is already in use.');
      } else {
        setFormError(msg || 'Unable to update profile. Please check the provided information.');
      }
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <main className="flex-grow pt-36 md:pt-40 lg:pt-44 pb-section-gap w-full px-4 sm:px-8 md:px-12 lg:px-16 bg-background text-foreground transition-colors duration-300">
      {/* Toast Notification Banner */}
      {successNotification && (
        <div className="fixed top-24 right-4 sm:right-8 z-50 bg-card border border-emerald-500/40 text-foreground px-5 py-3 rounded-md shadow-luxe flex items-center gap-3 animate-fade-in-up">
          <span className="material-symbols-outlined text-emerald-500 text-[20px]">check_circle</span>
          <span className="text-xs font-semibold tracking-wide">{successNotification}</span>
        </div>
      )}

      {/* Profile Header */}
      <div className="mb-12 border-b border-border/60 pb-6">
        <span className="eyebrow text-[#C5A880] dark:text-[#D4B996] block mb-1">
          CLIENT PROFILE
        </span>
        <h1 className="font-display text-4xl sm:text-5xl text-foreground font-semibold">
          Account & Delivery Preferences
        </h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
        {/* User Card */}
        <div className="md:col-span-6 bg-card rounded-md p-8 border border-border shadow-soft flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-6">
              <span className="eyebrow text-[#C5A880] dark:text-[#D4B996]">PERSONAL INFORMATION</span>
              <button
                onClick={handleOpenEdit}
                className="flex items-center gap-1 text-xs font-semibold tracking-wider uppercase text-foreground hover:text-[#C5A880] dark:hover:text-[#D4B996] transition-colors"
              >
                <span className="material-symbols-outlined text-[16px]">edit</span>
                <span>Edit</span>
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <span className="text-[11px] uppercase tracking-wider text-muted-foreground block mb-1">
                  Full Name
                </span>
                <p className="font-display text-2xl font-medium text-foreground">
                  {user?.firstName} {user?.lastName}
                </p>
              </div>

              <div>
                <span className="text-[11px] uppercase tracking-wider text-muted-foreground block mb-1">
                  Email Address
                </span>
                <p className="text-sm font-medium text-foreground">{user?.email}</p>
              </div>

              <div>
                <span className="text-[11px] uppercase tracking-wider text-muted-foreground block mb-1">
                  Contact Number
                </span>
                <p className="text-sm font-medium text-foreground">{user?.phone}</p>
              </div>

              <div>
                <span className="text-[11px] uppercase tracking-wider text-muted-foreground block mb-1">
                  Membership Tier
                </span>
                <span className="inline-block px-3 py-1 bg-[#FAF8F5] dark:bg-[#2A2522] border border-[#C5A880]/30 text-[#C5A880] dark:text-[#D4B996] rounded text-[10px] font-bold tracking-widest uppercase">
                  ATELIER CLIENT
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Delivery Address Card */}
        <div className="md:col-span-6 bg-card rounded-md p-8 border border-border shadow-soft flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-6">
              <span className="eyebrow text-[#C5A880] dark:text-[#D4B996]">PRIMARY RESIDENCE</span>
              <button
                onClick={() => setIsAddressModalOpen(true)}
                className="flex items-center gap-1 text-xs font-semibold tracking-wider uppercase text-foreground hover:text-[#C5A880] dark:hover:text-[#D4B996] transition-colors"
              >
                <span className="material-symbols-outlined text-[16px]">add_location_alt</span>
                <span>Update Address</span>
              </button>
            </div>

            {profile ? (
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <span className="material-symbols-outlined text-[#C5A880] mt-0.5 text-[20px]">
                    location_on
                  </span>
                  <div>
                    <p className="text-sm font-medium text-foreground leading-relaxed capitalize">
                      {profile.address}
                    </p>
                    <p className="text-xs text-muted-foreground capitalize mt-0.5">
                      {profile.city}, {profile.state} - {profile.pincode}
                    </p>
                  </div>
                </div>

                <div className="pt-4 border-t border-border/40 text-[11px] text-muted-foreground">
                  <span className="inline-block w-2 h-2 rounded-full bg-emerald-500 mr-2" />
                  Verified Delivery Address for Express Shipping
                </div>
              </div>
            ) : (
              <div className="text-center py-8">
                <span className="material-symbols-outlined text-4xl text-muted-foreground mb-2">
                  home_pin
                </span>
                <p className="text-xs text-muted-foreground mb-4">
                  No delivery address is currently registered in your profile.
                </p>
                <button
                  onClick={() => setIsAddressModalOpen(true)}
                  className="px-5 py-2 border border-border rounded-full text-xs font-semibold uppercase tracking-wider hover:border-[#C5A880]"
                >
                  Add Primary Address
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Edit User Modal */}
      {isEditUserOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in-up">
          <div className="bg-card w-full max-w-md rounded-md p-6 sm:p-8 border border-border shadow-luxe">
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-display text-2xl font-semibold text-foreground">
                Edit Profile Info
              </h3>
              <button
                onClick={() => setIsEditUserOpen(false)}
                className="text-muted-foreground hover:text-foreground p-1"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            {/* Error Notification Alert */}
            {formError && (
              <div className="mb-5 p-3 rounded bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-400 text-xs flex items-center gap-2">
                <span className="material-symbols-outlined text-[18px]">error</span>
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleSaveUser} className="space-y-4">
              <div>
                <label className="block text-xs uppercase tracking-wider text-muted-foreground mb-1">
                  First Name
                </label>
                <input
                  type="text"
                  value={userForm.firstName}
                  onChange={(e) => {
                    setUserForm({ ...userForm, firstName: e.target.value });
                    if (formError) setFormError(null);
                  }}
                  className="w-full px-4 py-2.5 bg-background border border-border rounded text-sm text-foreground focus:outline-none focus:border-[#C5A880]"
                  required
                />
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-muted-foreground mb-1">
                  Last Name
                </label>
                <input
                  type="text"
                  value={userForm.lastName}
                  onChange={(e) => {
                    setUserForm({ ...userForm, lastName: e.target.value });
                    if (formError) setFormError(null);
                  }}
                  className="w-full px-4 py-2.5 bg-background border border-border rounded text-sm text-foreground focus:outline-none focus:border-[#C5A880]"
                  required
                />
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-muted-foreground mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  value={userForm.email}
                  onChange={(e) => {
                    setUserForm({ ...userForm, email: e.target.value });
                    if (formError) setFormError(null);
                  }}
                  className="w-full px-4 py-2.5 bg-background border border-border rounded text-sm text-foreground focus:outline-none focus:border-[#C5A880]"
                  required
                />
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-muted-foreground mb-1">
                  Phone Number
                </label>
                <input
                  type="tel"
                  value={userForm.phone}
                  onChange={(e) => {
                    setUserForm({ ...userForm, phone: e.target.value });
                    if (formError) setFormError(null);
                  }}
                  className="w-full px-4 py-2.5 bg-background border border-border rounded text-sm text-foreground focus:outline-none focus:border-[#C5A880]"
                  required
                />
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setIsEditUserOpen(false)}
                  disabled={isSaving}
                  className="px-5 py-2.5 border border-border rounded text-xs font-semibold uppercase tracking-wider text-foreground hover:bg-muted"
                >
                  Cancel
                </button>
                <ShimmerButton
                  type="submit"
                  disabled={isSaving}
                  className="!px-6 !py-2.5 !rounded !text-xs font-semibold uppercase tracking-wider"
                >
                  <span>{isSaving ? 'Saving...' : 'Save Changes'}</span>
                </ShimmerButton>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Address Modal */}
      {isAddressModalOpen && (
        <AddressModal isOpen={isAddressModalOpen} onClose={() => setIsAddressModalOpen(false)} />
      )}
    </main>
  );
};
