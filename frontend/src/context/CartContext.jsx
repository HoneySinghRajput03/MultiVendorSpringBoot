import React, { createContext, useContext, useState, useEffect } from 'react';
import { cartsApi, getStoredToken } from '../services/api';
import { getProductImage } from '../components/common/ProductCard';

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState(() => {
    try {
      const saved = localStorage.getItem('apnamart-cart');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [toastMessage, setToastMessage] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem('apnamart-cart', JSON.stringify(cartItems));
    } catch (e) {
      console.warn('Failed to save cart to localStorage', e);
    }
  }, [cartItems]);

  const showToast = (message) => {
    setToastMessage(message);
    setTimeout(() => {
      setToastMessage(null);
    }, 3000);
  };

  const addToCart = async (product, quantity = 1) => {
    const productId = product.id;
    const productName = product.productName || product.name || product.title;
    const price = product.price || 0;
    const imageUrl = getProductImage(product);
    const categoryName = product.categoryName || product.category || 'Collection';
    const availableStock = product.stock !== undefined && product.stock !== null ? product.stock : 999;

    const existingIndex = cartItems.findIndex((item) => item.productId === productId);
    const currentQtyInBag = existingIndex > -1 ? cartItems[existingIndex].quantity : 0;

    if (currentQtyInBag >= availableStock) {
      showToast(`All ${availableStock} available units are already in your bag.`);
      return;
    }

    const safeAddQuantity = Math.min(quantity, availableStock - currentQtyInBag);
    if (safeAddQuantity <= 0) {
      showToast(`Only ${availableStock} units available in stock.`);
      return;
    }

    let createdBackendCartId = null;
    if (getStoredToken() && productId) {
      try {
        const createdCart = await cartsApi.create({
          quantity: safeAddQuantity,
          productIds: [productId],
        });
        if (createdCart && createdCart.id) {
          createdBackendCartId = createdCart.id;
        }
      } catch (err) {
        console.info('[CartContext] Cart sync notice:', err.message);
      }
    }

    setCartItems((prev) => {
      const idx = prev.findIndex((item) => item.productId === productId);
      if (idx > -1) {
        const updated = [...prev];
        updated[idx] = {
          ...updated[idx],
          quantity: Math.min(availableStock, updated[idx].quantity + safeAddQuantity),
          stock: availableStock,
          backendCartId: createdBackendCartId || updated[idx].backendCartId,
        };
        return updated;
      }
      return [
        {
          id: createdBackendCartId || Date.now(),
          backendCartId: createdBackendCartId,
          productId,
          productName,
          price,
          quantity: safeAddQuantity,
          stock: availableStock,
          imageUrl,
          categoryName,
        },
        ...prev,
      ];
    });

    if (safeAddQuantity < quantity) {
      showToast(`Added ${safeAddQuantity} × ${productName} (max stock: ${availableStock}).`);
    } else {
      showToast(`Added ${safeAddQuantity} × ${productName} to your bag.`);
    }
  };

  const removeFromCart = async (itemId) => {
    const targetItem = cartItems.find((item) => item.id === itemId);
    if (targetItem?.backendCartId && getStoredToken()) {
      try {
        await cartsApi.delete(targetItem.backendCartId);
      } catch (err) {
        console.info('[CartContext] Backend cart delete notice:', err.message);
      }
    }
    setCartItems((prev) => prev.filter((item) => item.id !== itemId));
    showToast('Item removed from bag.');
  };

  const updateQuantity = async (itemId, newQuantity) => {
    if (newQuantity <= 0) {
      removeFromCart(itemId);
      return;
    }

    const targetItem = cartItems.find((item) => item.id === itemId);
    const maxStock = targetItem?.stock !== undefined && targetItem?.stock !== null ? targetItem.stock : 999;

    let clampedQuantity = newQuantity;
    if (newQuantity > maxStock) {
      showToast(`Cannot exceed available stock (${maxStock} units).`);
      clampedQuantity = maxStock;
    }

    if (targetItem?.backendCartId && getStoredToken()) {
      try {
        await cartsApi.update(targetItem.backendCartId, {
          quantity: clampedQuantity,
          productIds: [targetItem.productId],
        });
      } catch (err) {
        console.info('[CartContext] Backend cart update notice:', err.message);
      }
    }

    setCartItems((prev) =>
      prev.map((item) => (item.id === itemId ? { ...item, quantity: clampedQuantity, stock: maxStock } : item))
    );
  };

  const clearCart = async () => {
    const currentItems = [...cartItems];
    setCartItems([]);
    try {
      localStorage.removeItem('apnamart-cart');
    } catch {}

    if (getStoredToken()) {
      for (const item of currentItems) {
        if (item.backendCartId) {
          try {
            await cartsApi.delete(item.backendCartId);
          } catch {}
        }
      }
    }
  };

  const totalItemsCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);
  const subtotal = cartItems.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const total = subtotal;

  return (
    <CartContext.Provider
      value={{
        cartItems,
        totalItemsCount,
        subtotal,
        total,
        toastMessage,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        showToast,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
