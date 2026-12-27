import React, { createContext, useContext, useState, useEffect } from 'react';
import { usersApi, customerProfileApi, ordersApi, orderItemsApi } from '../services/api';

const UserContext = createContext();

export const UserProvider = ({ children }) => {
  const [user, setUser] = useState({
    id: 2,
    firstName: 'Honeyraj',
    lastName: 'Singh Thakur',
    email: 'rjpthoney99@gmail.com',
    password: '6778',
    phone: '09399826817',
    role: 'PATRON',
  });
  const [profile, setProfile] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  // Sync user profile & orders on mount (strictly GET requests only)
  useEffect(() => {
    async function loadData() {
      setLoading(true);

      // 1. Fetch real active user from Spring Boot database
      try {
        const allUsers = await usersApi.getAll(0, 5);
        if (allUsers && allUsers.content && allUsers.content.length > 0) {
          setUser(allUsers.content[0]);
        }
      } catch (err) {
        console.info('[UserContext] Users query info:', err.message);
      }

      // 2. Fetch real active customer profile from Spring Boot database
      try {
        const allProfiles = await customerProfileApi.getAll(0, 5);
        if (allProfiles && allProfiles.content && allProfiles.content.length > 0) {
          setProfile(allProfiles.content[0]);
        }
      } catch (err) {
        console.info('[UserContext] Profile query info:', err.message);
      }

      // 3. Fetch real orders from Spring Boot database
      try {
        const ordersRes = await ordersApi.getAll(0, 20);
        if (ordersRes && ordersRes.content) {
          setOrders(ordersRes.content);
        }
      } catch (err) {
        console.info('[UserContext] Orders query info:', err.message);
      }

      setLoading(false);
    }
    loadData();
  }, []);

  const createNewOrder = async (cartItems, totalAmount) => {
    const today = new Date().toISOString().split('T')[0];
    const orderPayload = {
      orderDate: today,
      totalAmount: totalAmount,
    };

    try {
      const createdOrder = await ordersApi.create(orderPayload);
      if (createdOrder && createdOrder.id) {
        // Persist OrderItems for each item in the shopping bag
        if (cartItems && cartItems.length > 0) {
          for (const item of cartItems) {
            try {
              await orderItemsApi.create({
                orderId: createdOrder.id,
                productId: item.productId,
                quantity: item.quantity,
                price: item.price,
              });
            } catch (itemErr) {
              console.info('[UserContext] OrderItem persistence notice:', itemErr.message);
            }
          }
        }

        setOrders((prev) => [createdOrder, ...prev]);
        return createdOrder;
      }
    } catch {
      const localOrder = {
        id: Date.now(),
        orderDate: today,
        totalAmount: totalAmount,
      };
      setOrders((prev) => [localOrder, ...prev]);
      return localOrder;
    }
  };

  const updateUserProfile = async (updatedData) => {
    const userPayload = {
      id: user?.id || 2,
      firstName: updatedData.firstName !== undefined ? updatedData.firstName.trim() : (user?.firstName || ''),
      lastName: updatedData.lastName !== undefined ? updatedData.lastName.trim() : (user?.lastName || ''),
      email: updatedData.email !== undefined ? updatedData.email.trim() : (user?.email || ''),
      password: user?.password || '6778',
      phone: updatedData.phone !== undefined ? updatedData.phone.trim() : (user?.phone || ''),
    };

    // 1. Update User entity on Spring Boot
    if (userPayload.id) {
      const updated = await usersApi.update(userPayload.id, userPayload);
      if (updated && updated.id) {
        setUser(updated);
      }
    } else {
      const created = await usersApi.create(userPayload);
      if (created && created.id) {
        setUser(created);
      }
    }

    // 2. Update Customer Profile info (ensure valid userId is attached)
    if (updatedData.address || updatedData.city || updatedData.pincode || updatedData.state) {
      const profilePayload = {
        id: profile?.id,
        address: updatedData.address || profile?.address || '',
        city: updatedData.city || profile?.city || '',
        state: updatedData.state || profile?.state || '',
        pincode: updatedData.pincode || profile?.pincode || '',
        userId: user?.id || profile?.userId || 2,
      };

      try {
        if (profilePayload.id) {
          const updatedP = await customerProfileApi.update(profilePayload.id, profilePayload);
          if (updatedP && updatedP.id) {
            setProfile(updatedP);
          }
        } else {
          const createdP = await customerProfileApi.create(profilePayload);
          if (createdP && createdP.id) {
            setProfile(createdP);
          }
        }
      } catch (err) {
        console.error('[UserContext] Failed to update customer profile:', err.message);
      }
    }
  };

  const addAddress = async (newAddress) => {
    const profilePayload = {
      address: newAddress.street || newAddress.address || '',
      city: newAddress.city || '',
      state: newAddress.state || '',
      pincode: newAddress.zipCode || newAddress.pincode || '',
      userId: user?.id || 2,
    };

    try {
      const created = await customerProfileApi.create(profilePayload);
      if (created && created.id) {
        setProfile(created);
      } else {
        setProfile(profilePayload);
      }
    } catch {
      setProfile(profilePayload);
    }
  };

  return (
    <UserContext.Provider
      value={{
        user,
        profile,
        orders,
        loading,
        createNewOrder,
        updateUserProfile,
        addAddress,
      }}
    >
      {children}
    </UserContext.Provider>
  );
};

export const useUser = () => {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
};
