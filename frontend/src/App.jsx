import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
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

// Dashboard imports
import { DashboardLayout } from './components/dashboard/DashboardLayout';
import { DashboardOverview } from './pages/dashboard/DashboardOverview';
import { ProductManagement } from './pages/dashboard/ProductManagement';
import { CategoryManagement } from './pages/dashboard/CategoryManagement';
import { UserManagement } from './pages/dashboard/UserManagement';
import { OrderManagement } from './pages/dashboard/OrderManagement';

// Helper component for Route scroll reset & automatic scroll reveal triggers
const ScrollManager = () => {
  const { pathname, search } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });

    // Smooth IntersectionObserver for bottom-to-top scroll animation
    const observerCallback = (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-revealed');
        }
      });
    };

    const observer = new IntersectionObserver(observerCallback, {
      rootMargin: '0px 0px -40px 0px',
      threshold: 0.1,
    });

    const elements = document.querySelectorAll('.reveal-on-scroll');
    elements.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, [pathname, search]);

  return null;
};

// Customer-Facing Storefront Shell
const StorefrontShell = ({ children }) => (
  <div className="flex flex-col min-h-screen bg-background text-foreground transition-colors duration-300">
    <Navbar />
    <div className="flex-grow">{children}</div>
    <Toast />
    <BackToTop />
    <Footer />
  </div>
);

export const App = () => {
  return (
    <ThemeProvider>
      <UserProvider>
        <CartProvider>
          <BrowserRouter>
            <ScrollManager />
            <Routes>
              {/* Customer-Facing ApnaMart Storefront */}
              <Route path="/" element={<StorefrontShell><HomePage /></StorefrontShell>} />
              <Route path="/products" element={<StorefrontShell><ProductsPage /></StorefrontShell>} />
              <Route path="/products/:id" element={<StorefrontShell><ProductDetailsPage /></StorefrontShell>} />
              <Route path="/cart" element={<StorefrontShell><CartPage /></StorefrontShell>} />
              <Route path="/orders" element={<StorefrontShell><OrdersPage /></StorefrontShell>} />
              <Route path="/profile" element={<StorefrontShell><ProfilePage /></StorefrontShell>} />
              <Route path="/categories" element={<StorefrontShell><CategoriesPage /></StorefrontShell>} />

              {/* ApnaMart Management Dashboard */}
              <Route path="/dashboard" element={<DashboardLayout />}>
                <Route index element={<DashboardOverview />} />
                <Route path="products" element={<ProductManagement />} />
                <Route path="categories" element={<CategoryManagement />} />
                <Route path="users" element={<UserManagement />} />
                <Route path="orders" element={<OrderManagement />} />
              </Route>

              {/* Fallback */}
              <Route path="*" element={<StorefrontShell><HomePage /></StorefrontShell>} />
            </Routes>
          </BrowserRouter>
        </CartProvider>
      </UserProvider>
    </ThemeProvider>
  );
};

export default App;
