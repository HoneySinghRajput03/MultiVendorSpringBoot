import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authApi, wishlistApi, getStoredToken, setStoredToken } from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [authUser, setAuthUser] = useState(null);
  const [vendorId, setVendorId] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [wishlistItems, setWishlistItems] = useState([]);

  const refreshWishlist = useCallback(async () => {
    if (!getStoredToken()) {
      setWishlistItems([]);
      return;
    }
    try {
      const items = await wishlistApi.getMine();
      setWishlistItems(Array.isArray(items) ? items : []);
    } catch {
      setWishlistItems([]);
    }
  }, []);

  const hydrateSession = useCallback(async () => {
    const token = getStoredToken();
    if (!token) {
      setAuthUser(null);
      setVendorId(null);
      setWishlistItems([]);
      setAuthLoading(false);
      return;
    }
    try {
      const res = await authApi.me();
      setAuthUser(res.user || null);
      setVendorId(res.vendorId || null);
      await refreshWishlist();
    } catch {
      setStoredToken('');
      setAuthUser(null);
      setVendorId(null);
      setWishlistItems([]);
    } finally {
      setAuthLoading(false);
    }
  }, [refreshWishlist]);

  useEffect(() => {
    hydrateSession();
  }, [hydrateSession]);

  const login = async (email, password) => {
    const res = await authApi.login({ email, password });
    if (res?.token) {
      setStoredToken(res.token);
      setAuthUser(res.user || null);
      setVendorId(res.vendorId || null);
      await refreshWishlist();
    }
    return res;
  };

  const register = async (payload) => {
    const res = await authApi.register(payload);
    if (res?.token) {
      setStoredToken(res.token);
      setAuthUser(res.user || null);
      setVendorId(res.vendorId || null);
      setWishlistItems([]);
    }
    return res;
  };

  const logout = () => {
    setStoredToken('');
    setAuthUser(null);
    setVendorId(null);
    setWishlistItems([]);
  };

  const wishlistIds = wishlistItems.map((w) => w.productId);

  const isInWishlist = (productId) => wishlistIds.some((id) => Number(id) === Number(productId));

  const toggleWishlist = async (productId) => {
    if (!getStoredToken()) {
      window.location.href = '/login';
      return;
    }
    try {
      if (isInWishlist(productId)) {
        await wishlistApi.remove(productId);
        setWishlistItems((prev) => prev.filter((item) => Number(item.productId) !== Number(productId)));
      } else {
        const added = await wishlistApi.add(productId);
        setWishlistItems((prev) => [added, ...prev]);
      }
    } catch (err) {
      console.warn('[Wishlist] Toggle error:', err.message);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        authUser,
        setAuthUser,
        vendorId,
        setVendorId,
        authLoading,
        login,
        register,
        logout,
        hydrateSession,
        wishlistItems,
        wishlistIds,
        isInWishlist,
        toggleWishlist,
        refreshWishlist,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
};
