import { BrowserRouter, Routes, Route } from "react-router-dom";

import MainLayout from "../layouts/MainLayout";

import Dashboard from "../pages/dashboard/Dashboard";

import UserList from "../pages/users/UserList";
import UserForm from "../pages/users/UserForm";

import ProductList from "../pages/products/ProductList";
import CategoryList from "../pages/categories/CategoryList";
import OrderList from "../pages/orders/OrderList";
import Cart from "../pages/cart/Cart";
import Profile from "../pages/profile/Profile";

import Login from "../pages/auth/Login";
import NotFound from "../pages/notfound/NotFound";
import CategoryForm from "../pages/categories/CategoryForm";

function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>

        <Route path="/login" element={<Login />} />

        <Route element={<MainLayout />}>

          <Route path="/" element={<Dashboard />} />

          <Route path="/users" element={<UserList />} />

          <Route path="/users/add" element={<UserForm />} />

          <Route path="/users/edit/:id" element={<UserForm />} />

          <Route path="/products" element={<ProductList />} />

          <Route path="/categories" element={<CategoryList />} />

          <Route path="/orders" element={<OrderList />} />

          <Route path="/cart" element={<Cart />} />

          <Route path="/profile" element={<Profile />} />
		  

        </Route>

        <Route path="*" element={<NotFound />} />
		<Route path="/categories/add" element={<CategoryForm />} />

		<Route path="/categories/edit/:id" element={<CategoryForm />} />

      </Routes>
    </BrowserRouter>
  );
}

export default AppRoutes;