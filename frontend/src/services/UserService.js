import api from "../api/axios";

export const getUsers = (page = 0, size = 5) => {
	return api.get(`/users?page=${page}&size=${size}`);
};

export const getUserById = (id) => {
	return api.get(`/users/${id}`);
};

export const addUser = (user) => {
	return api.post("/users", user);
};

export const updateUser = (id, user) => {
	return api.put(`/users/${id}`, user);
};

export const deleteUser = (id) => {
	return api.delete(`/users/${id}`);
};

export const searchUsers = (keyword, page = 0, size = 5) => {
	return api.get(
		`/users/search?keyword=${keyword}&page=${page}&size=${size}`
	);
};