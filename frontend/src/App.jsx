import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { UserProvider } from './context/UserContext';
import { CartProvider } from './context/CartContext';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { Toast } from './components/common/Toast';
import { BackToTop } from './components/common/BackToTop';

import { HomePage } from './pages/HomePage';
import { ProductsPage } from './pages/ProductsPage';
import { ProductDetailsPage } from './pages/ProductDetailsPage';
import { CartPage } from './pages/CartPage';
import { OrdersPage } from './pages/OrdersPage';
import { ProfilePage } from './pages/ProfilePage';
import { CategoriesPage } from './pages/CategoriesPage';
import { WishlistPage } from './pages/WishlistPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { VendorsPage } from './pages/VendorsPage';
import { VendorStorefrontPage } from './pages/VendorStorefrontPage';
import { VendorDashboardPage } from './pages/VendorDashboardPage';

import { DashboardLayout } from './components/dashboard/DashboardLayout';
import { DashboardOverview } from './pages/dashboard/DashboardOverview';
import { ProductManagement } from './pages/dashboard/ProductManagement';
import { CategoryManagement } from './pages/dashboard/CategoryManagement';
import { UserManagement } from './pages/dashboard/UserManagement';
import { OrderManagement } from './pages/dashboard/OrderManagement';
import { VendorManagement } from './pages/dashboard/VendorManagement';
import { InactiveProductsManagement } from './pages/dashboard/InactiveProductsManagement';

const ScrollManager = () => {
  const { pathname, search } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [pathname, search]);
  return null;
};

const StorefrontShell = ({ children }) => (
  <div className="flex flex-col min-h-screen bg-[#F7F5F0] text-[#292820]">
    <Navbar />
    <div className="flex-grow">{children}</div>
    <Toast />
    <BackToTop />
    <Footer />
  </div>
);

export const App = () => {
  return (
    <AuthProvider>
      <UserProvider>
        <CartProvider>
          <BrowserRouter>
            <ScrollManager />
            <Routes>
              <Route path="/" element={<StorefrontShell><HomePage /></StorefrontShell>} />
              <Route path="/products" element={<StorefrontShell><ProductsPage /></StorefrontShell>} />
              <Route path="/products/:id" element={<StorefrontShell><ProductDetailsPage /></StorefrontShell>} />
              <Route path="/categories" element={<StorefrontShell><CategoriesPage /></StorefrontShell>} />
              <Route path="/vendors" element={<StorefrontShell><VendorsPage /></StorefrontShell>} />
              <Route path="/vendors/:id" element={<StorefrontShell><VendorStorefrontPage /></StorefrontShell>} />
              <Route path="/vendor" element={<StorefrontShell><VendorDashboardPage /></StorefrontShell>} />
              <Route path="/cart" element={<StorefrontShell><CartPage /></StorefrontShell>} />
              <Route path="/orders" element={<StorefrontShell><OrdersPage /></StorefrontShell>} />
              <Route path="/wishlist" element={<StorefrontShell><WishlistPage /></StorefrontShell>} />
              <Route path="/profile" element={<StorefrontShell><ProfilePage /></StorefrontShell>} />
              <Route path="/login" element={<StorefrontShell><LoginPage /></StorefrontShell>} />
              <Route path="/register" element={<StorefrontShell><RegisterPage /></StorefrontShell>} />

              <Route path="/dashboard" element={<DashboardLayout />}>
                <Route index element={<DashboardOverview />} />
                <Route path="vendors" element={<VendorManagement />} />
                <Route path="products" element={<ProductManagement />} />
                <Route path="inactive" element={<InactiveProductsManagement />} />
                <Route path="categories" element={<CategoryManagement />} />
                <Route path="users" element={<UserManagement />} />
                <Route path="orders" element={<OrderManagement />} />
              </Route>

              <Route path="*" element={<StorefrontShell><HomePage /></StorefrontShell>} />
            </Routes>
          </BrowserRouter>
        </CartProvider>
      </UserProvider>
    </AuthProvider>
  );
};

export default App;
