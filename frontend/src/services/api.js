/**
 * Centralized Spring Boot REST API Client for ApnaMart
 * Automatically attaches JWT Bearer token when authenticated.
 */
const rawBaseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';
export const API_BASE_URL = rawBaseUrl.replace(/\/+$/, '');
export const TOKEN_STORAGE_KEY = 'apnamart-token';

export const getStoredToken = () => {
  try {
    return localStorage.getItem(TOKEN_STORAGE_KEY) || '';
  } catch {
    return '';
  }
};

export const setStoredToken = (token) => {
  try {
    if (token) {
      localStorage.setItem(TOKEN_STORAGE_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  } catch {}
};

async function request(endpoint, options = {}) {
  const url = `${API_BASE_URL}${endpoint}`;
  const token = getStoredToken();
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const config = {
    ...options,
    headers,
  };

  try {
    const response = await fetch(url, config);
    if (!response.ok) {
      let errorMessage = response.status === 401 ? 'Please sign in to continue.' : response.status === 403 ? 'You do not have permission for this action.' : response.statusText;
      try {
        const errorJson = await response.json();
        errorMessage = errorJson.message || errorJson.error || errorMessage;
      } catch {
        const text = await response.text();
        if (text) errorMessage = text;
      }
      const error = new Error(errorMessage);
      error.status = response.status;
      throw error;
    }
    const contentType = response.headers.get('content-type');
    if (contentType && contentType.includes('application/json')) {
      return await response.json();
    }
    return await response.text();
  } catch (err) {
    console.warn(`[Backend API] Request to "${endpoint}" failed:`, err.message);
    throw err;
  }
}

// Auth API -> /auth
export const authApi = {
  register: (payload) => request('/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  login: (payload) => request('/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  me: () => request('/auth/me'),
};

// 1. Users API -> /users
export const usersApi = {
  getAll: (page = 0, size = 10) => request(`/users?page=${page}&size=${size}`),
  create: (userDTO) => request('/users', { method: 'POST', body: JSON.stringify(userDTO) }),
  getById: (id) => request(`/users/${id}`),
  update: (id, userDTO) => request(`/users/${id}`, { method: 'PUT', body: JSON.stringify(userDTO) }),
  delete: (id) => request(`/users/${id}`, { method: 'DELETE' }),
  search: (keyword = '', page = 0, size = 10) =>
    request(`/users/search?keyword=${encodeURIComponent(keyword)}&page=${page}&size=${size}`),
};

// 2. Products API -> /products
export const productsApi = {
  getAll: (page = 0, size = 12) => request(`/products?page=${page}&size=${size}`),
  filter: ({ categoryId, minPrice, maxPrice, keyword, sort = 'newest', page = 0, size = 12 } = {}) => {
    const params = new URLSearchParams();
    if (categoryId) params.append('categoryId', categoryId);
    if (minPrice !== '' && minPrice !== undefined && minPrice !== null) params.append('minPrice', minPrice);
    if (maxPrice !== '' && maxPrice !== undefined && maxPrice !== null) params.append('maxPrice', maxPrice);
    if (keyword && keyword.trim()) params.append('keyword', keyword.trim());
    params.append('sort', sort);
    params.append('page', page);
    params.append('size', size);
    return request(`/products/filter?${params.toString()}`);
  },
  create: (productDTO) => request('/products', { method: 'POST', body: JSON.stringify(productDTO) }),
  getById: (id) => request(`/products/${id}`),
  update: (id, productDTO) => request(`/products/${id}`, { method: 'PUT', body: JSON.stringify(productDTO) }),
  delete: (id) => request(`/products/${id}`, { method: 'DELETE' }),
  restore: (id) => request(`/products/${id}/restore`, { method: 'PUT' }),
  bulkInsert: (products) => request('/products/bulk', { method: 'POST', body: JSON.stringify(products) }),
  bulkUpdate: (products) => request('/products/bulk', { method: 'PUT', body: JSON.stringify(products) }),
  search: (keyword = '', page = 0, size = 12) =>
    request(`/products/search?keyword=${encodeURIComponent(keyword)}&page=${page}&size=${size}`),
};

// 3. Categories API -> /categories
export const categoriesApi = {
  getAll: (page = 0, size = 20) => request(`/categories?page=${page}&size=${size}`),
  create: (categoryDTO) => request('/categories', { method: 'POST', body: JSON.stringify(categoryDTO) }),
  getById: (id) => request(`/categories/${id}`),
  update: (id, categoryDTO) => request(`/categories/${id}`, { method: 'PUT', body: JSON.stringify(categoryDTO) }),
  delete: (id) => request(`/categories/${id}`, { method: 'DELETE' }),
  search: (keyword = '', page = 0, size = 20) =>
    request(`/categories/search?keyword=${encodeURIComponent(keyword)}&page=${page}&size=${size}`),
};

// 4. Orders API -> /orders
export const ordersApi = {
  getAll: (page = 0, size = 20) => request(`/orders?page=${page}&size=${size}`),
  create: (orderDTO) => request('/orders', { method: 'POST', body: JSON.stringify(orderDTO) }),
  getById: (id) => request(`/orders/${id}`),
  getByCustomer: (customerId) => request(`/orders/customer/${customerId}`),
  getByCustomerPaged: (customerId, page = 0, size = 10) =>
    request(`/orders/customer/${customerId}/paged?page=${page}&size=${size}`),
  update: (id, orderDTO) => request(`/orders/${id}`, { method: 'PUT', body: JSON.stringify(orderDTO) }),
  addItem: (orderId, orderItemDTO) =>
    request(`/orders/${orderId}/items`, { method: 'POST', body: JSON.stringify(orderItemDTO) }),
  removeItem: (orderId, itemId) =>
    request(`/orders/${orderId}/items/${itemId}`, { method: 'DELETE' }),
  delete: (id) => request(`/orders/${id}`, { method: 'DELETE' }),
};

// 5. Order Items API -> /orderItems
export const orderItemsApi = {
  getAll: (page = 0, size = 20) => request(`/orderItems?page=${page}&size=${size}`),
  create: (orderItemDTO) => request('/orderItems', { method: 'POST', body: JSON.stringify(orderItemDTO) }),
  getById: (id) => request(`/orderItems/${id}`),
  update: (id, orderItemDTO) => request(`/orderItems/${id}`, { method: 'PUT', body: JSON.stringify(orderItemDTO) }),
  delete: (id) => request(`/orderItems/${id}`, { method: 'DELETE' }),
};

// 6. Customer Profiles API -> /customerProfile
export const customerProfileApi = {
  getAll: (page = 0, size = 20) => request(`/customerProfile?page=${page}&size=${size}`),
  create: (profileDTO) => request('/customerProfile', { method: 'POST', body: JSON.stringify(profileDTO) }),
  getById: (id) => request(`/customerProfile/${id}`),
  update: (id, profileDTO) =>
    request(`/customerProfile/${id}`, { method: 'PUT', body: JSON.stringify(profileDTO) }),
  delete: (id) => request(`/customerProfile/${id}`, { method: 'DELETE' }),
};

// 7. Carts API -> /carts
export const cartsApi = {
  getAll: (page = 0, size = 20) => request(`/carts?page=${page}&size=${size}`),
  create: (cartDTO) => request('/carts', { method: 'POST', body: JSON.stringify(cartDTO) }),
  getById: (id) => request(`/carts/${id}`),
  update: (id, cartDTO) => request(`/carts/${id}`, { method: 'PUT', body: JSON.stringify(cartDTO) }),
  delete: (id) => request(`/carts/${id}`, { method: 'DELETE' }),
};

// 8. Wishlist API -> /wishlist
export const wishlistApi = {
  getMine: () => request('/wishlist/me'),
  add: (productId) => request(`/wishlist/${productId}`, { method: 'POST' }),
  remove: (productId) => request(`/wishlist/${productId}`, { method: 'DELETE' }),
};

// 9. Vendors API -> /vendors
export const vendorsApi = {
  register: (vendorDTO) => request('/vendors/register', { method: 'POST', body: JSON.stringify(vendorDTO) }),
  getAll: (page = 0, size = 20) => request(`/vendors?page=${page}&size=${size}`),
  getById: (id) => request(`/vendors/${id}`),
  update: (id, vendorDTO) => request(`/vendors/${id}`, { method: 'PUT', body: JSON.stringify(vendorDTO) }),
  delete: (id) => request(`/vendors/${id}`, { method: 'DELETE' }),
  search: (keyword = '', page = 0, size = 20) =>
    request(`/vendors/search?keyword=${encodeURIComponent(keyword)}&page=${page}&size=${size}`),
  getProducts: (vendorId, page = 0, size = 20) =>
    request(`/vendors/${vendorId}/products?page=${page}&size=${size}`),
  addProduct: (vendorId, productDTO) =>
    request(`/vendors/${vendorId}/products`, { method: 'POST', body: JSON.stringify(productDTO) }),
  updateInventory: (vendorId, productId, { stock, price } = {}) => {
    const params = new URLSearchParams();
    if (stock !== undefined && stock !== null) params.append('stock', stock);
    if (price !== undefined && price !== null) params.append('price', price);
    return request(`/vendors/${vendorId}/products/${productId}/inventory?${params.toString()}`, {
      method: 'PATCH',
    });
  },
  getOrders: (vendorId) => request(`/vendors/${vendorId}/orders`),
  getAnalytics: (vendorId) => request(`/vendors/${vendorId}/analytics`),
};

// 10. Admin API -> /admin
export const adminApi = {
  getAnalytics: () => request('/admin/analytics'),
  getAllVendors: (page = 0, size = 20) => request(`/admin/vendors?page=${page}&size=${size}`),
  updateVendorStatus: (vendorId, status) =>
    request(`/admin/vendors/${vendorId}/status?status=${encodeURIComponent(status)}`, { method: 'PATCH' }),
  getAllProducts: (page = 0, size = 20) => request(`/admin/products?page=${page}&size=${size}`),
  getInactiveProducts: (page = 0, size = 20) => request(`/admin/products/inactive?page=${page}&size=${size}`),
  restoreProduct: (productId) => request(`/admin/products/${productId}/restore`, { method: 'PUT' }),
  setProductAvailability: (productId, active) =>
    request(`/admin/products/${productId}/availability?active=${active}`, { method: 'PATCH' }),
  getCategories: (page = 0, size = 20) => request(`/admin/categories?page=${page}&size=${size}`),
};

// 11. Health API -> /health
export const healthApi = {
  check: () => request('/health'),
};

export default {
  auth: authApi,
  users: usersApi,
  products: productsApi,
  categories: categoriesApi,
  orders: ordersApi,
  orderItems: orderItemsApi,
  customerProfile: customerProfileApi,
  carts: cartsApi,
  wishlist: wishlistApi,
  vendors: vendorsApi,
  admin: adminApi,
  health: healthApi,
};
