import React, { useState, useEffect, useCallback } from 'react';
import { productsApi, categoriesApi, vendorsApi } from '../../services/api';
import { getProductImage } from '../../components/common/ProductCard';

export const ProductManagement = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [notice, setNotice] = useState(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    productName: '',
    price: '',
    stock: '10',
    description: '',
    categoryId: '',
    vendorId: '',
    imageUrl: '',
  });

  const showNotice = (message, type = 'success') => {
    setNotice({ message, type });
    setTimeout(() => setNotice(null), 3500);
  };

  const loadData = useCallback(async (keyword = '') => {
    setLoading(true);
    try {
      const [prodRes, catRes, venRes] = await Promise.all([
        keyword.trim() ? productsApi.search(keyword.trim(), 0, 100) : productsApi.getAll(0, 100),
        categoriesApi.getAll(0, 100),
        vendorsApi.getAll(0, 100),
      ]);
      setProducts(prodRes?.content || []);
      setCategories(catRes?.content || []);
      setVendors(venRes?.content || []);
    } catch (err) {
      showNotice(err.message || 'Failed to load products.', 'error');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData(searchKeyword);
  }, [searchKeyword, loadData]);

  const openCreate = () => {
    setEditingProduct(null);
    setFormData({
      productName: '',
      price: '',
      stock: '10',
      description: '',
      categoryId: categories[0]?.id || '',
      vendorId: vendors[0]?.id || '',
      imageUrl: '',
    });
    setIsModalOpen(true);
  };

  const openEdit = (product) => {
    setEditingProduct(product);
    setFormData({
      productName: product.productName || '',
      price: product.price ?? '',
      stock: product.stock ?? '0',
      description: product.description || '',
      categoryId: product.categoryId || '',
      vendorId: product.vendorId || '',
      imageUrl: product.imageUrl || '',
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    const payload = {
      productName: formData.productName.trim(),
      price: Number(formData.price),
      stock: Number(formData.stock),
      description: formData.description.trim(),
      categoryId: Number(formData.categoryId),
      vendorId: formData.vendorId ? Number(formData.vendorId) : null,
      imageUrl: formData.imageUrl.trim() || null,
    };
    try {
      if (editingProduct) {
        await productsApi.update(editingProduct.id, payload);
        showNotice('Product updated.');
      } else {
        await productsApi.create(payload);
        showNotice('Product added to catalog.');
      }
      setIsModalOpen(false);
      loadData(searchKeyword);
    } catch (err) {
      showNotice(err.message || 'Failed to save product.', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (product) => {
    if (!window.confirm(`Soft-delete "${product.productName}"? It can be restored from Inactive Products.`)) {
      return;
    }
    try {
      await productsApi.delete(product.id);
      showNotice('Product moved to Inactive (soft-deleted).');
      loadData(searchKeyword);
    } catch (err) {
      showNotice(err.message || 'Delete failed.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      {notice && (
        <div
          className={`border px-4 py-3 text-xs ${
            notice.type === 'error'
              ? 'border-[#8F3A32] bg-[#F7ECE9] text-[#8F3A32]'
              : 'border-[#777B65] bg-[#FFFFFF] text-[#292820]'
          }`}
        >
          {notice.message}
        </div>
      )}

      <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-4">
        <input
          type="text"
          value={searchKeyword}
          onChange={(e) => setSearchKeyword(e.target.value)}
          placeholder="Search products by name..."
          className="input-editorial sm:max-w-sm"
        />
        <button onClick={openCreate} className="btn-editorial-primary">
          Add Product
        </button>
      </div>

      <div className="bg-[#FFFFFF] border border-[#DDD6C8] overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-[#E9E4DA] text-[10px] uppercase tracking-[0.18em] text-[#575449]">
            <tr>
              <th className="px-5 py-3">Product</th>
              <th className="px-5 py-3">Category</th>
              <th className="px-5 py-3">Vendor</th>
              <th className="px-5 py-3">Price</th>
              <th className="px-5 py-3">Stock</th>
              <th className="px-5 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E9E4DA]">
            {loading ? (
              <tr><td colSpan="6" className="px-5 py-10 text-center text-[#6B675B]">Loading products...</td></tr>
            ) : products.length === 0 ? (
              <tr><td colSpan="6" className="px-5 py-10 text-center text-[#6B675B]">No active products found.</td></tr>
            ) : (
              products.map((p) => (
                <tr key={p.id}>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <img src={getProductImage(p)} alt={p.productName} className="w-11 h-14 object-cover bg-[#E9E4DA] flex-shrink-0" />
                      <div>
                        <p className="font-display text-lg text-[#292820] leading-tight">{p.productName}</p>
                        <p className="text-[11px] text-[#6B675B]">#{p.id}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-4 text-xs text-[#575449]">{p.categoryName || '—'}</td>
                  <td className="px-5 py-4 text-xs text-[#777B65]">{p.vendorName || 'ApnaMart'}</td>
                  <td className="px-5 py-4 font-medium">₹{(p.price || 0).toLocaleString('en-IN')}</td>
                  <td className="px-5 py-4 text-xs">{p.stock}</td>
                  <td className="px-5 py-4 text-right space-x-2">
                    <button onClick={() => openEdit(p)} className="btn-editorial-subtle !py-1.5 !px-3">Edit</button>
                    <button onClick={() => handleDelete(p)} className="btn-editorial-subtle !py-1.5 !px-3 hover:!border-[#8F3A32] hover:!text-[#8F3A32]">
                      Soft Delete
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-[#292820]/50 flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-[#FFFFFF] border border-[#292820] p-7 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[#E9E4DA] pb-4 mb-5">
              <h2 className="font-display text-3xl text-[#292820]">
                {editingProduct ? 'Edit Product' : 'Add Product'}
              </h2>
              <button onClick={() => setIsModalOpen(false)} className="text-[#6B675B] hover:text-[#292820]">
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-[10px] uppercase tracking-[0.18em] text-[#6B675B] block mb-1">Product Name</label>
                <input required className="input-editorial" value={formData.productName} onChange={(e) => setFormData({ ...formData, productName: e.target.value })} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] uppercase tracking-[0.18em] text-[#6B675B] block mb-1">Price (₹)</label>
                  <input required type="number" min="1" step="0.01" className="input-editorial" value={formData.price} onChange={(e) => setFormData({ ...formData, price: e.target.value })} />
                </div>
                <div>
                  <label className="text-[10px] uppercase tracking-[0.18em] text-[#6B675B] block mb-1">Stock</label>
                  <input required type="number" min="0" className="input-editorial" value={formData.stock} onChange={(e) => setFormData({ ...formData, stock: e.target.value })} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] uppercase tracking-[0.18em] text-[#6B675B] block mb-1">Category</label>
                  <select required className="input-editorial" value={formData.categoryId} onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}>
                    <option value="">Select category</option>
                    {categories.map((c) => <option key={c.id} value={c.id}>{c.categoryName}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-[10px] uppercase tracking-[0.18em] text-[#6B675B] block mb-1">Vendor</label>
                  <select className="input-editorial" value={formData.vendorId} onChange={(e) => setFormData({ ...formData, vendorId: e.target.value })}>
                    <option value="">Platform / None</option>
                    {vendors.map((v) => <option key={v.id} value={v.id}>{v.businessName}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="text-[10px] uppercase tracking-[0.18em] text-[#6B675B] block mb-1">Image URL (optional)</label>
                <input className="input-editorial" placeholder="/images/product-home.jpg or https://..." value={formData.imageUrl} onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })} />
              </div>
              <div>
                <label className="text-[10px] uppercase tracking-[0.18em] text-[#6B675B] block mb-1">Description</label>
                <textarea rows="3" className="input-editorial" value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} />
              </div>
              <div className="flex justify-end gap-3 pt-3 border-t border-[#E9E4DA]">
                <button type="button" onClick={() => setIsModalOpen(false)} className="btn-editorial-subtle">Cancel</button>
                <button type="submit" disabled={isSubmitting} className="btn-editorial-primary">
                  {isSubmitting ? 'Saving...' : 'Save Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
