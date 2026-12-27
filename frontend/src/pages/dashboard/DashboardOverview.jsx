import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { productsApi, categoriesApi, usersApi, ordersApi, cartsApi } from '../../services/api';
import { ShimmerButton } from '@/components/ui/shimmer-button';

export const DashboardOverview = () => {
  const [stats, setStats] = useState({
    products: 0,
    categories: 0,
    users: 0,
    orders: 0,
    totalRevenue: 0,
    carts: 0,
  });
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadDashboardStats() {
      setLoading(true);
      try {
        const [prodRes, catRes, userRes, orderRes, cartRes] = await Promise.allSettled([
          productsApi.getAll(0, 100),
          categoriesApi.getAll(0, 100),
          usersApi.getAll(0, 100),
          ordersApi.getAll(0, 50),
          cartsApi.getAll(0, 100),
        ]);

        const prodCount = prodRes.status === 'fulfilled' ? (prodRes.value.totalElements ?? prodRes.value.content?.length ?? 0) : 0;
        const catCount = catRes.status === 'fulfilled' ? (catRes.value.totalElements ?? catRes.value.content?.length ?? 0) : 0;
        const userCount = userRes.status === 'fulfilled' ? (userRes.value.totalElements ?? userRes.value.content?.length ?? 0) : 0;
        const cartCount = cartRes.status === 'fulfilled' ? (cartRes.value.totalElements ?? cartRes.value.content?.length ?? 0) : 0;

        let orderCount = 0;
        let revenue = 0;
        let ordersList = [];

        if (orderRes.status === 'fulfilled' && orderRes.value) {
          ordersList = orderRes.value.content || (Array.isArray(orderRes.value) ? orderRes.value : []);
          orderCount = orderRes.value.totalElements ?? ordersList.length;
          revenue = ordersList.reduce((acc, curr) => acc + (curr.totalAmount || 0), 0);
          setRecentOrders(ordersList.slice(0, 5));
        }

        setStats({
          products: prodCount,
          categories: catCount,
          users: userCount,
          orders: orderCount,
          totalRevenue: revenue,
          carts: cartCount,
        });
      } catch (err) {
        console.error('Error loading stats', err);
      } finally {
        setLoading(false);
      }
    }

    loadDashboardStats();
  }, []);

  const cards = [
    { title: 'Total Products', value: stats.products, icon: 'inventory_2', link: '/dashboard/products', color: 'from-amber-500/20 to-transparent' },
    { title: 'Departments', value: stats.categories, icon: 'category', link: '/dashboard/categories', color: 'from-emerald-500/20 to-transparent' },
    { title: 'Registered Patrons', value: stats.users, icon: 'group', link: '/dashboard/users', color: 'from-blue-500/20 to-transparent' },
    { title: 'Acquisitions / Orders', value: stats.orders, icon: 'receipt_long', link: '/dashboard/orders', color: 'from-purple-500/20 to-transparent' },
  ];

  return (
    <div className="space-y-8 animate-fade-in-up">
      {/* Welcome Banner */}
      <div className="p-8 rounded-md bg-card border border-border relative overflow-hidden shadow-soft">
        <div className="relative z-10 max-w-2xl">
          <span className="eyebrow text-[#C5A880] dark:text-[#D4B996] tracking-[0.25em] block mb-1">
            EXECUTIVE SUITE
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-foreground mb-2">
            ApnaMart Management Intelligence
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
            Oversee multi-vendor product catalogs, curate artisanal categories, audit patron accounts, and track live database transactions.
          </p>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {cards.map((card) => (
          <Link
            key={card.title}
            to={card.link}
            className="p-6 rounded-md bg-card border border-border shadow-soft hover:shadow-luxe hover:border-[#C5A880]/50 transition-all duration-300 group flex flex-col justify-between"
          >
            <div className="flex items-center justify-between mb-4">
              <span className="eyebrow text-muted-foreground text-[0.62rem] tracking-[0.2em]">
                {card.title}
              </span>
              <span className="material-symbols-outlined text-[#C5A880] group-hover:scale-110 transition-transform">
                {card.icon}
              </span>
            </div>
            <div>
              <p className="font-display text-3xl font-bold text-foreground mb-1">
                {loading ? '...' : card.value}
              </p>
              <span className="text-[11px] text-[#C5A880] flex items-center gap-1 font-medium group-hover:translate-x-1 transition-transform">
                Manage Details →
              </span>
            </div>
          </Link>
        ))}
      </div>

      {/* Revenue & Quick Actions Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Total Revenue Callout */}
        <div className="lg:col-span-4 p-6 rounded-md bg-card border border-border shadow-soft flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="eyebrow text-[#C5A880] text-xs">VALUATION REVENUE</span>
              <span className="material-symbols-outlined text-emerald-500">payments</span>
            </div>
            <h3 className="font-display text-3xl sm:text-4xl font-bold text-foreground">
              ₹{stats.totalRevenue.toLocaleString('en-IN')}
            </h3>
            <p className="text-xs text-muted-foreground mt-2">
              Cumulative gross transaction volume recorded across all placed orders in the database.
            </p>
          </div>

          <div className="pt-6 mt-6 border-t border-border/60">
            <span className="text-xs text-muted-foreground block mb-2 font-medium">Quick Shortcuts:</span>
            <div className="flex flex-wrap gap-2">
              <Link
                to="/dashboard/products"
                className="px-3 py-1.5 rounded bg-muted hover:bg-muted/80 text-[11px] font-semibold uppercase tracking-wider text-foreground"
              >
                + New Product
              </Link>
              <Link
                to="/dashboard/categories"
                className="px-3 py-1.5 rounded bg-muted hover:bg-muted/80 text-[11px] font-semibold uppercase tracking-wider text-foreground"
              >
                + Department
              </Link>
              <Link
                to="/dashboard/users"
                className="px-3 py-1.5 rounded bg-muted hover:bg-muted/80 text-[11px] font-semibold uppercase tracking-wider text-foreground"
              >
                View Users
              </Link>
            </div>
          </div>
        </div>

        {/* Recent Database Orders Table */}
        <div className="lg:col-span-8 p-6 rounded-md bg-card border border-border shadow-soft">
          <div className="flex items-center justify-between mb-4 border-b border-border/60 pb-3">
            <h3 className="font-display text-xl font-semibold text-foreground">
              Recent Client Acquisitions
            </h3>
            <Link
              to="/dashboard/orders"
              className="text-xs text-[#C5A880] hover:underline font-semibold uppercase tracking-wider"
            >
              View All ({stats.orders})
            </Link>
          </div>

          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((n) => (
                <div key={n} className="h-12 bg-muted rounded animate-pulse" />
              ))}
            </div>
          ) : recentOrders.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground text-xs">
              No orders currently in the database.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-border/60 text-muted-foreground uppercase tracking-wider text-[10px]">
                    <th className="pb-2 font-semibold">Order ID</th>
                    <th className="pb-2 font-semibold">Date</th>
                    <th className="pb-2 font-semibold">Amount</th>
                    <th className="pb-2 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/40">
                  {recentOrders.map((ord) => (
                    <tr key={ord.id} className="hover:bg-muted/30 transition-colors">
                      <td className="py-3 font-semibold text-foreground">#{ord.id}</td>
                      <td className="py-3 text-muted-foreground">{ord.orderDate || 'Recent'}</td>
                      <td className="py-3 font-display font-semibold text-foreground">
                        ₹{(ord.totalAmount || 0).toLocaleString('en-IN')}
                      </td>
                      <td className="py-3">
                        <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 text-[10px] font-bold uppercase">
                          Confirmed
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
