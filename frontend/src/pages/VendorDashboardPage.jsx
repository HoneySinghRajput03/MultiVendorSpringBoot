import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { vendorsApi, categoriesApi, productsApi } from '../services/api';

export const VendorDashboardPage = () => {
  const { authUser, vendorId, setVendorId, hydrateSession } = useAuth();
  const { showToast } = useCart();

  const [vendor, setVendor] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [categories, setCategories] = useState([]);
  const [tab, setTab] = useState('overview');
  const [loading, setLoading] = useState(false);

  const [regForm, setRegForm] = useState({
    businessName: '',
    businessEmail: '',
    phone: '',
    address: '',
    gstNumber: '',
    description: '',
  });

  const [prodForm, setProdForm] = useState({
    productName: '',
    price: '',
    stock: '10',
    categoryId: '',
    description: '',
    imageUrl: '',
  });

  const [bulkResult, setBulkResult] = useState(null);
  const [bulkCount, setBulkCount] = useState(50);

  const loadVendorData = useCallback(async () => {
    if (!vendorId) return;
    setLoading(true);
    try {
      const [v, a, p, o, c] = await Promise.all([
        vendorsApi.getById(vendorId),
        vendorsApi.getAnalytics(vendorId),
        vendorsApi.getProducts(vendorId, 0, 50),
        vendorsApi.getOrders(vendorId),
        categoriesApi.getAll(0, 50),
      ]);
      setVendor(v);
      setAnalytics(a);
      setProducts(p?.content || []);
      setOrders(Array.isArray(o) ? o : []);
      setCategories(c?.content || []);
    } catch (err) {
      showToast(err.message || 'Failed to load vendor studio.');
    } finally {
      setLoading(false);
    }
  }, [vendorId, showToast]);

  useEffect(() => {
    categoriesApi.getAll(0, 50).then((r) => setCategories(r?.content || [])).catch(() => {});
    if (vendorId) {
      loadVendorData();
    }
  }, [vendorId, loadVendorData]);

  if (!authUser) {
    return (
      <main className="pt-[140px] min-h-screen bg-[#F7F5F0] text-center px-6">
        <span className="eyebrow block mb-2">Vendor Studio</span>
        <h1 className="font-display text-4xl text-[#292820] mb-3">Sign in to manage your storefront</h1>
        <p className="text-sm text-[#6B675B] mb-8">Create a vendor account or sign in to add products and view orders.</p>
        <div className="flex justify-center gap-4">
          <Link to="/login?redirect=/vendor" className="btn-editorial-primary">Sign In</Link>
          <Link to="/register" className="btn-editorial-secondary">Register as Vendor</Link>
        </div>
      </main>
    );
  }

  const handleRegisterVendor = async (e) => {
    e.preventDefault();
    try {
      const created = await vendorsApi.register({
        ...regForm,
        userId: authUser.id,
      });
      setVendorId(created.id);
      await hydrateSession();
      showToast('Vendor storefront created.');
    } catch (err) {
      showToast(err.message || 'Vendor registration failed.');
    }
  };

  const handleAddProduct = async (e) => {
    e.preventDefault();
    try {
      await vendorsApi.addProduct(vendorId, {
        productName: prodForm.productName,
        price: Number(prodForm.price),
        stock: Number(prodForm.stock),
        categoryId: Number(prodForm.categoryId),
        description: prodForm.description,
        imageUrl: prodForm.imageUrl,
      });
      setProdForm({ productName: '', price: '', stock: '10', categoryId: prodForm.categoryId, description: '', imageUrl: '' });
      showToast('Product published to your storefront.');
      loadVendorData();
    } catch (err) {
      showToast(err.message || 'Failed to add product.');
    }
  };

  const handleQuickStockUpdate = async (productId, newStock) => {
    try {
      await vendorsApi.updateInventory(vendorId, productId, { stock: Number(newStock) });
      showToast('Inventory updated.');
      loadVendorData();
    } catch (err) {
      showToast(err.message || 'Failed to update stock.');
    }
  };

  const handleBulkBatchDemo = async () => {
    if (!categories.length) {
      showToast('Please ensure at least one category exists.');
      return;
    }
    const count = Math.min(1000, Math.max(1, Number(bulkCount) || 50));
    const catId = categories[0].id;
    const payload = Array.from({ length: count }, (_, i) => ({
      productName: `${vendor?.businessName || 'Vendor'} Batch Item ${Date.now() % 10000}-${i + 1}`,
      price: 999 + (i % 20) * 150,
      stock: 15,
      categoryId: catId,
      vendorId,
      description: 'Batch-inserted via Hibernate JDBC batching (batch_size=50).',
    }));
    try {
      const res = await productsApi.bulkInsert(payload);
      setBulkResult(res);
      showToast(`Batch complete: ${res.successCount} inserted in ${res.durationMs}ms.`);
      loadVendorData();
    } catch (err) {
      showToast(err.message || 'Bulk upload failed.');
    }
  };

  if (!vendorId) {
    return (
      <main className="pt-[120px] min-h-screen bg-[#F7F5F0] px-5 py-12">
        <div className="max-w-xl mx-auto bg-[#FFFFFF] border border-[#DDD6C8] p-8 sm:p-10">
          <span className="eyebrow block mb-2">Seller Onboarding</span>
          <h1 className="font-display text-4xl text-[#292820] mb-6">Register Your Vendor Storefront</h1>
          <form onSubmit={handleRegisterVendor} className="space-y-4">
            <input required className="input-editorial" placeholder="Business Name" value={regForm.businessName} onChange={(e) => setRegForm({ ...regForm, businessName: e.target.value })} />
            <input required type="email" className="input-editorial" placeholder="Business Email" value={regForm.businessEmail} onChange={(e) => setRegForm({ ...regForm, businessEmail: e.target.value })} />
            <input className="input-editorial" placeholder="Phone" value={regForm.phone} onChange={(e) => setRegForm({ ...regForm, phone: e.target.value })} />
            <input className="input-editorial" placeholder="GST Number (Optional)" value={regForm.gstNumber} onChange={(e) => setRegForm({ ...regForm, gstNumber: e.target.value })} />
            <input className="input-editorial" placeholder="Address" value={regForm.address} onChange={(e) => setRegForm({ ...regForm, address: e.target.value })} />
            <textarea rows="3" className="input-editorial" placeholder="Short description of your storefront" value={regForm.description} onChange={(e) => setRegForm({ ...regForm, description: e.target.value })} />
            <button type="submit" className="btn-editorial-primary w-full">Launch Storefront</button>
          </form>
        </div>
      </main>
    );
  }

  return (
    <main className="pt-[104px] min-h-screen bg-[#F7F5F0] text-[#292820]">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-14">
        <div className="border-b border-[#DDD6C8] pb-6 mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="eyebrow text-[#777B65] block mb-2">Vendor Studio · {vendor?.status || 'ACTIVE'}</span>
            <h1 className="font-display text-4xl sm:text-5xl font-normal text-[#292820]">
              {vendor?.businessName || 'My Storefront'}
            </h1>
          </div>
          <Link to={`/vendors/${vendorId}`} className="btn-editorial-subtle w-fit">
            View Public Storefront
          </Link>
        </div>

        {/* Flat Tabs */}
        <div className="flex flex-wrap gap-6 border-b border-[#DDD6C8] mb-10">
          {['overview', 'products', 'orders', 'bulk'].map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`pb-3 text-[11px] uppercase tracking-[0.2em] border-b transition-colors ${
                tab === t
                  ? 'border-[#292820] text-[#292820] font-medium'
                  : 'border-transparent text-[#6B675B] hover:text-[#292820]'
              }`}
            >
              {t === 'bulk' ? 'Batch Inventory' : t}
            </button>
          ))}
        </div>

        {loading && <p className="text-xs text-[#6B675B] mb-6">Refreshing storefront data...</p>}

        {tab === 'overview' && analytics && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              { label: 'Active Products', value: analytics.activeProducts },
              { label: 'Low Stock (<=5)', value: analytics.lowStockProducts },
              { label: 'Vendor Orders', value: analytics.totalOrders },
              { label: 'Revenue', value: `₹${(analytics.totalRevenue || 0).toLocaleString('en-IN')}` },
            ].map((kpi) => (
              <div key={kpi.label} className="bg-[#FFFFFF] border border-[#DDD6C8] p-7">
                <span className="text-[10px] uppercase tracking-[0.2em] text-[#6B675B] block mb-3">{kpi.label}</span>
                <span className="font-display text-4xl text-[#292820] font-normal">{kpi.value}</span>
              </div>
            ))}
          </div>
        )}

        {tab === 'products' && (
          <div className="space-y-8">
            <form onSubmit={handleAddProduct} className="bg-[#FFFFFF] border border-[#DDD6C8] p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 items-end">
              <input required className="input-editorial" placeholder="Product Name" value={prodForm.productName} onChange={(e) => setProdForm({ ...prodForm, productName: e.target.value })} />
              <input required type="number" min="1" className="input-editorial" placeholder="Price (₹)" value={prodForm.price} onChange={(e) => setProdForm({ ...prodForm, price: e.target.value })} />
              <input required type="number" min="0" className="input-editorial" placeholder="Stock" value={prodForm.stock} onChange={(e) => setProdForm({ ...prodForm, stock: e.target.value })} />
              <select required className="input-editorial" value={prodForm.categoryId} onChange={(e) => setProdForm({ ...prodForm, categoryId: e.target.value })}>
                <option value="">Category</option>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.categoryName}</option>)}
              </select>
              <button type="submit" className="btn-editorial-primary">Add Product</button>
            </form>

            <div className="bg-[#FFFFFF] border border-[#DDD6C8] overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-[#E9E4DA] text-[10px] uppercase tracking-[0.18em] text-[#575449]">
                  <tr>
                    <th className="px-5 py-3">Product</th>
                    <th className="px-5 py-3">Category</th>
                    <th className="px-5 py-3">Price</th>
                    <th className="px-5 py-3">Stock</th>
                    <th className="px-5 py-3 text-right">Quick Stock</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E9E4DA]">
                  {products.map((p) => (
                    <tr key={p.id}>
                      <td className="px-5 py-4 font-display text-lg text-[#292820]">{p.productName}</td>
                      <td className="px-5 py-4 text-xs text-[#6B675B]">{p.categoryName}</td>
                      <td className="px-5 py-4">₹{(p.price || 0).toLocaleString('en-IN')}</td>
                      <td className="px-5 py-4">{p.stock}</td>
                      <td className="px-5 py-4 text-right space-x-2">
                        <button onClick={() => handleQuickStockUpdate(p.id, (p.stock || 0) + 10)} className="btn-editorial-subtle !py-1.5 !px-3">+10</button>
                      </td>
                    </tr>
                  ))}
                  {products.length === 0 && (
                    <tr><td colSpan="5" className="px-5 py-10 text-center text-[#6B675B]">No products listed yet.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'orders' && (
          <div className="bg-[#FFFFFF] border border-[#DDD6C8] overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#E9E4DA] text-[10px] uppercase tracking-[0.18em] text-[#575449]">
                <tr>
                  <th className="px-5 py-3">Order</th>
                  <th className="px-5 py-3">Date</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Items</th>
                  <th className="px-5 py-3 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E9E4DA]">
                {orders.map((o) => (
                  <tr key={o.id}>
                    <td className="px-5 py-4 font-medium">#{o.id}</td>
                    <td className="px-5 py-4 text-xs text-[#6B675B]">{o.orderDate}</td>
                    <td className="px-5 py-4 text-[10px] uppercase tracking-[0.16em] text-[#777B65]">{o.status}</td>
                    <td className="px-5 py-4 text-xs">{o.items?.length || 0} items</td>
                    <td className="px-5 py-4 text-right font-medium">₹{(o.totalAmount || 0).toLocaleString('en-IN')}</td>
                  </tr>
                ))}
                {orders.length === 0 && (
                  <tr><td colSpan="5" className="px-5 py-10 text-center text-[#6B675B]">No orders for your products yet.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'bulk' && (
          <div className="bg-[#FFFFFF] border border-[#DDD6C8] p-8 max-w-2xl space-y-5">
            <h2 className="font-display text-3xl text-[#292820]">Hibernate Batch Inventory Upload</h2>
            <p className="text-sm text-[#575449]">
              Uses <code className="bg-[#E9E4DA] px-1.5 py-0.5 text-xs">hibernate.jdbc.batch_size=50</code> with controlled <code className="bg-[#E9E4DA] px-1.5 py-0.5 text-xs">EntityManager.flush() / clear()</code> batches.
            </p>
            <div className="flex flex-wrap items-end gap-4">
              <div>
                <label className="text-[10px] uppercase tracking-[0.18em] text-[#6B675B] block mb-1.5">Record Count (1–1000)</label>
                <input type="number" min="1" max="1000" value={bulkCount} onChange={(e) => setBulkCount(e.target.value)} className="input-editorial w-44" />
              </div>
              <button onClick={handleBulkBatchDemo} className="btn-editorial-primary">Run Bulk Insert</button>
            </div>
            {bulkResult && (
              <div className="border border-[#DDD6C8] bg-[#F7F5F0] p-5 text-xs space-y-1">
                <p><strong>Total Requested:</strong> {bulkResult.totalRequested}</p>
                <p><strong>Succeeded:</strong> {bulkResult.successCount}</p>
                <p><strong>Failed:</strong> {bulkResult.failedCount}</p>
                <p><strong>Batch Size:</strong> {bulkResult.batchSize}</p>
                <p><strong>Duration:</strong> {bulkResult.durationMs} ms</p>
              </div>
            )}
          </div>
        )}
      </div>
    </main>
  );
};
