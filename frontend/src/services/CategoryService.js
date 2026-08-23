import api from "../api/axios";

export const getCategories = (page = 0, size = 5) => {
  return api.get(`/categories?page=${page}&size=${size}`);
};

export const getCategoryById = (id) => {
  return api.get(`/categories/${id}`);
};

export const addCategory = (category) => {
  return api.post("/categories", category);
};

export const updateCategory = (id, category) => {
  return api.put(`/categories/${id}`, category);
};

export const deleteCategory = (id) => {
  return api.delete(`/categories/${id}`);
};

export const searchCategories = (keyword, page = 0, size = 5) => {
  return api.get(
    `/categories/search?keyword=${keyword}&page=${page}&size=${size}`
  );
};