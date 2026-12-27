/**
 * Centralized Spring Boot REST API Client for ApnaMart
 * Communicates directly with http://localhost:8080
 */
const rawBaseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';
export const API_BASE_URL = rawBaseUrl.replace(/\/+$/, '');

async function request(endpoint, options = {}) {
  const url = `${API_BASE_URL}${endpoint}`;
  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  };

  try {
    const response = await fetch(url, config);
    if (!response.ok) {
      let errorMessage = response.statusText;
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

// 1. Users API -> /users
export const usersApi = {
  getAll: (page = 0, size = 5) => request(`/users?page=${page}&size=${size}`),
  create: (userDTO) => request('/users', { method: 'POST', body: JSON.stringify(userDTO) }),
  getById: (id) => request(`/users/${id}`),
  update: (id, userDTO) => request(`/users/${id}`, { method: 'PUT', body: JSON.stringify(userDTO) }),
  delete: (id) => request(`/users/${id}`, { method: 'DELETE' }),
  search: (keyword = '', page = 0, size = 5) =>
    request(`/users/search?keyword=${encodeURIComponent(keyword)}&page=${page}&size=${size}`),
};

// 2. Products API -> /products
export const productsApi = {
  getAll: (page = 0, size = 5) => request(`/products?page=${page}&size=${size}`),
  create: (productDTO) => request('/products', { method: 'POST', body: JSON.stringify(productDTO) }),
  getById: (id) => request(`/products/${id}`),
  update: (id, productDTO) => request(`/products/${id}`, { method: 'PUT', body: JSON.stringify(productDTO) }),
  delete: (id) => request(`/products/${id}`, { method: 'DELETE' }),
  search: (keyword = '', page = 0, size = 5) =>
    request(`/products/search?keyword=${encodeURIComponent(keyword)}&page=${page}&size=${size}`),
};

// 3. Categories API -> /categories
export const categoriesApi = {
  getAll: (page = 0, size = 5) => request(`/categories?page=${page}&size=${size}`),
  create: (categoryDTO) => request('/categories', { method: 'POST', body: JSON.stringify(categoryDTO) }),
  getById: (id) => request(`/categories/${id}`),
  update: (id, categoryDTO) => request(`/categories/${id}`, { method: 'PUT', body: JSON.stringify(categoryDTO) }),
  delete: (id) => request(`/categories/${id}`, { method: 'DELETE' }),
  search: (keyword = '', page = 0, size = 5) =>
    request(`/categories/search?keyword=${encodeURIComponent(keyword)}&page=${page}&size=${size}`),
};

// 4. Orders API -> /orders
export const ordersApi = {
  getAll: (page = 0, size = 5) => request(`/orders?page=${page}&size=${size}`),
  create: (orderDTO) => request('/orders', { method: 'POST', body: JSON.stringify(orderDTO) }),
  getById: (id) => request(`/orders/${id}`),
  update: (id, orderDTO) => request(`/orders/${id}`, { method: 'PUT', body: JSON.stringify(orderDTO) }),
  delete: (id) => request(`/orders/${id}`, { method: 'DELETE' }),
};

// 5. Order Items API -> /orderItems
export const orderItemsApi = {
  getAll: (page = 0, size = 5) => request(`/orderItems?page=${page}&size=${size}`),
  create: (orderItemDTO) => request('/orderItems', { method: 'POST', body: JSON.stringify(orderItemDTO) }),
  getById: (id) => request(`/orderItems/${id}`),
  update: (id, orderItemDTO) => request(`/orderItems/${id}`, { method: 'PUT', body: JSON.stringify(orderItemDTO) }),
  delete: (id) => request(`/orderItems/${id}`, { method: 'DELETE' }),
};

// 6. Customer Profiles API -> /customerProfile
export const customerProfileApi = {
  getAll: (page = 0, size = 5) => request(`/customerProfile?page=${page}&size=${size}`),
  create: (profileDTO) => request('/customerProfile', { method: 'POST', body: JSON.stringify(profileDTO) }),
  getById: (id) => request(`/customerProfile/${id}`),
  update: (id, profileDTO) =>
    request(`/customerProfile/${id}`, { method: 'PUT', body: JSON.stringify(profileDTO) }),
  delete: (id) => request(`/customerProfile/${id}`, { method: 'DELETE' }),
};

// 7. Carts API -> /carts
export const cartsApi = {
  getAll: (page = 0, size = 5) => request(`/carts?page=${page}&size=${size}`),
  create: (cartDTO) => request('/carts', { method: 'POST', body: JSON.stringify(cartDTO) }),
  getById: (id) => request(`/carts/${id}`),
  update: (id, cartDTO) => request(`/carts/${id}`, { method: 'PUT', body: JSON.stringify(cartDTO) }),
  delete: (id) => request(`/carts/${id}`, { method: 'DELETE' }),
};

export default {
  users: usersApi,
  products: productsApi,
  categories: categoriesApi,
  orders: ordersApi,
  orderItems: orderItemsApi,
  customerProfile: customerProfileApi,
  carts: cartsApi,
};
