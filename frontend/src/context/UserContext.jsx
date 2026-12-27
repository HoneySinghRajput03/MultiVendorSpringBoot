import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { usersApi, customerProfileApi, ordersApi, getStoredToken } from '../services/api';
import { useAuth } from './AuthContext';

const UserContext = createContext();

export const UserProvider = ({ children }) => {
  const { authUser, setAuthUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);

  const loadUserData = useCallback(async () => {
    if (!authUser || !getStoredToken()) {
      setProfile(null);
      setOrders([]);
      return;
    }
    setLoading(true);
    try {
      const [profilesRes, ordersRes] = await Promise.all([
        customerProfileApi.getAll(0, 20),
        ordersApi.getByCustomer(authUser.id),
      ]);
      const allProfiles = profilesRes?.content || [];
      const mine = allProfiles.find((p) => Number(p.userId) === Number(authUser.id)) || null;
      setProfile(mine);
      setOrders(Array.isArray(ordersRes) ? ordersRes : []);
    } catch (err) {
      console.info('[UserContext] Load notice:', err.message);
    } finally {
      setLoading(false);
    }
  }, [authUser]);

  useEffect(() => {
    loadUserData();
  }, [loadUserData]);

  const createNewOrder = async (cartItems, totalAmount) => {
    const today = new Date().toISOString().split('T')[0];
    const orderPayload = {
      orderDate: today,
      totalAmount,
      customerId: authUser?.id || null,
      items: (cartItems || [])
        .filter((item) => item.productId)
        .map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
          price: item.price,
        })),
    };

    const createdOrder = await ordersApi.create(orderPayload);
    if (createdOrder && createdOrder.id) {
      setOrders((prev) => [createdOrder, ...prev]);
    }
    return createdOrder;
  };

  const updateUserProfile = async (updatedData) => {
    if (!authUser?.id) {
      throw new Error('Please sign in to update your profile.');
    }
    const userPayload = {
      firstName: updatedData.firstName !== undefined ? updatedData.firstName.trim() : authUser.firstName,
      lastName: updatedData.lastName !== undefined ? updatedData.lastName.trim() : authUser.lastName,
      email: updatedData.email !== undefined ? updatedData.email.trim() : authUser.email,
      phone: updatedData.phone !== undefined ? updatedData.phone.trim() : authUser.phone,
    };
    const updatedUser = await usersApi.update(authUser.id, userPayload);
    if (updatedUser && updatedUser.id) {
      setAuthUser(updatedUser);
    }

    if (updatedData.address !== undefined || updatedData.city !== undefined || updatedData.state !== undefined || updatedData.pincode !== undefined) {
      const profilePayload = {
        address: updatedData.address || '',
        city: updatedData.city || '',
        state: updatedData.state || '',
        pincode: updatedData.pincode || '',
        userId: authUser.id,
      };
      if (profile?.id) {
        const updatedProfile = await customerProfileApi.update(profile.id, profilePayload);
        setProfile(updatedProfile);
      } else {
        const createdProfile = await customerProfileApi.create(profilePayload);
        setProfile(createdProfile);
      }
    }
    return updatedUser;
  };

  return (
    <UserContext.Provider
      value={{
        user: authUser,
        profile,
        orders,
        loading,
        createNewOrder,
        updateUserProfile,
        refreshUserData: loadUserData,
      }}
    >
      {children}
    </UserContext.Provider>
  );
};

export const useUser = () => {
  const ctx = useContext(UserContext);
  if (!ctx) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return ctx;
};
