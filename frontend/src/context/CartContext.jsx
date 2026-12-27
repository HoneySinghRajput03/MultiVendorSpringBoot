import React, { createContext, useContext, useState, useEffect } from 'react';
import { cartsApi, productsApi } from '../services/api';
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

  // Sync with Spring Boot backend carts on initial load
  useEffect(() => {
    async function syncBackendCart() {
      try {
        const [cartsRes, productsRes] = await Promise.all([
          cartsApi.getAll(0, 50),
          productsApi.getAll(0, 50),
        ]);

        const backendCarts = cartsRes?.content || (Array.isArray(cartsRes) ? cartsRes : []);
        const allProducts = productsRes?.content || (Array.isArray(productsRes) ? productsRes : []);

        if (backendCarts.length > 0 && allProducts.length > 0) {
          const productMap = new Map(allProducts.map((p) => [p.id, p]));
          const loadedItems = [];

          backendCarts.forEach((cart) => {
            if (cart.productIds && cart.productIds.length > 0) {
              cart.productIds.forEach((pId) => {
                const prod = productMap.get(pId);
                if (prod) {
                  const prodStock = prod.stock !== undefined && prod.stock !== null ? prod.stock : 999;
                  const validQty = Math.max(1, Math.min(prodStock, cart.quantity || 1));
                  loadedItems.push({
                    id: cart.id || Date.now() + Math.random(),
                    backendCartId: cart.id,
                    productId: prod.id,
                    productName: prod.productName || prod.name || 'Product',
                    price: prod.price || 0,
                    quantity: validQty,
                    stock: prodStock,
                    imageUrl: getProductImage(prod),
                    categoryName: prod.categoryName || 'Atelier Collection',
                  });
                }
              });
            }
          });

          if (loadedItems.length > 0) {
            setCartItems(loadedItems);
            localStorage.setItem('apnamart-cart', JSON.stringify(loadedItems));
          }
        }
      } catch (err) {
        console.info('[CartContext] Backend cart sync notice:', err.message);
      }
    }
    syncBackendCart();
  }, []);

  // Save to local storage whenever cartItems change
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
    }, 3200);
  };

  const addToCart = async (product, quantity = 1) => {
    const productId = product.id;
    const productName = product.productName || product.name || product.title;
    const price = product.price || 0;
    const imageUrl = getProductImage(product);
    const categoryName = product.categoryName || product.category || 'Atelier Collection';
    const availableStock = product.stock !== undefined && product.stock !== null ? product.stock : 999;

    const existingIndex = cartItems.findIndex((item) => item.productId === productId);
    const currentQtyInBag = existingIndex > -1 ? cartItems[existingIndex].quantity : 0;

    if (currentQtyInBag >= availableStock) {
      showToast(`Cannot add more. All ${availableStock} available units are already in your bag.`);
      return;
    }

    const safeAddQuantity = Math.min(quantity, availableStock - currentQtyInBag);
    if (safeAddQuantity <= 0) {
      showToast(`Only ${availableStock} units available in stock.`);
      return;
    }

    let createdBackendCartId = null;
    try {
      if (productId) {
        const createdCart = await cartsApi.create({
          quantity: safeAddQuantity,
          productIds: [productId],
        });
        if (createdCart && createdCart.id) {
          createdBackendCartId = createdCart.id;
        }
      }
    } catch (err) {
      console.info('[CartContext] Cart sync notice:', err.message);
    }

    setCartItems((prev) => {
      const idx = prev.findIndex((item) => item.productId === productId);
      if (idx > -1) {
        const updated = [...prev];
        const newTotalQty = Math.min(availableStock, updated[idx].quantity + safeAddQuantity);
        updated[idx].quantity = newTotalQty;
        updated[idx].stock = availableStock;
        if (createdBackendCartId) {
          updated[idx].backendCartId = createdBackendCartId;
        }
        return updated;
      } else {
        const newItem = {
          id: createdBackendCartId || Date.now(),
          backendCartId: createdBackendCartId,
          productId,
          productName,
          price,
          quantity: safeAddQuantity,
          stock: availableStock,
          imageUrl,
          categoryName,
        };
        return [newItem, ...prev];
      }
    });

    if (safeAddQuantity < quantity) {
      showToast(`Added ${safeAddQuantity} × ${productName} (Reached maximum available stock: ${availableStock}).`);
    } else {
      showToast(`Added ${safeAddQuantity} × ${productName} to shopping bag.`);
    }
  };

  const removeFromCart = async (itemId) => {
    const targetItem = cartItems.find((item) => item.id === itemId);
    if (targetItem?.backendCartId) {
      try {
        await cartsApi.delete(targetItem.backendCartId);
      } catch (err) {
        console.info('[CartContext] Backend cart delete notice:', err.message);
      }
    }
    setCartItems((prev) => prev.filter((item) => item.id !== itemId));
    showToast('Item removed from shopping bag.');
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

    if (targetItem?.backendCartId) {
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

    // Clean up backend cart records
    for (const item of currentItems) {
      if (item.backendCartId) {
        try {
          await cartsApi.delete(item.backendCartId);
        } catch {}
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
