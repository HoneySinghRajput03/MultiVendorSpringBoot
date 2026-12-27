import React, { useState, useEffect } from 'react';
import { productsApi, categoriesApi } from '../../services/api';
import { getProductImage } from '../../components/common/ProductCard';
import { ShimmerButton } from '@/components/ui/shimmer-button';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';

export const ProductManagement = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [notification, setNotification] = useState(null);

  // Form modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [formData, setFormData] = useState({
    productName: '',
    price: '',
    stock: '',
    description: '',
    categoryId: '',
    imageUrl: '',
  });

  // Delete confirmation state
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [productToDelete, setProductToDelete] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loadData = async (keyword = '') => {
    setLoading(true);
    try {
      let prodRes;
      if (keyword.trim()) {
        prodRes = await productsApi.search(keyword.trim(), 0, 50);
      } else {
        prodRes = await productsApi.getAll(0, 50);
      }
      const prodList = prodRes?.content || (Array.isArray(prodRes) ? prodRes : []);
      setProducts(prodList);

      const catRes = await categoriesApi.getAll(0, 50);
      const catList = catRes?.content || (Array.isArray(catRes) ? catRes : []);
      setCategories(catList);
    } catch (err) {
      showNotice(err.message || 'Failed to load products', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData(searchKeyword);
  }, [searchKeyword]);

  const showNotice = (message, type = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3500);
  };

  const handleOpenAdd = () => {
    setEditingProduct(null);
    setFormData({
      productName: '',
      price: '',
      stock: '',
      description: '',
      categoryId: categories.length > 0 ? categories[0].id : '',
      imageUrl: '',
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (prod) => {
    setEditingProduct(prod);
    setFormData({
      productName: prod.productName || prod.name || '',
      price: prod.price || '',
      stock: prod.stock || '',
      description: prod.description || '',
      categoryId: prod.categoryId || (categories.length > 0 ? categories[0].id : ''),
      imageUrl: prod.imageUrl || '',
    });
    setIsModalOpen(true);
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    const payload = {
      productName: formData.productName.trim(),
      price: parseFloat(formData.price) || 0,
      stock: parseInt(formData.stock, 10) || 0,
      description: formData.description.trim(),
      categoryId: formData.categoryId ? Number(formData.categoryId) : null,
      imageUrl: formData.imageUrl.trim() || undefined,
    };

    try {
      if (editingProduct) {
        await productsApi.update(editingProduct.id, payload);
        showNotice(`Product "${payload.productName}" updated successfully.`);
      } else {
        await productsApi.create(payload);
        showNotice(`Product "${payload.productName}" created successfully.`);
      }
      setIsModalOpen(false);
      loadData(searchKeyword);
    } catch (err) {
      showNotice(err.message || 'Failed to save product', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteProduct = async () => {
    if (!productToDelete) return;
    setIsSubmitting(true);
    try {
      await productsApi.delete(productToDelete.id);
      showNotice(`Product deleted successfully.`);
      setDeleteConfirmOpen(false);
      setProductToDelete(null);
      loadData(searchKeyword);
    } catch (err) {
      showNotice(err.message || 'Failed to delete product', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in-up">
      {/* Toast Notification Banner */}
      {notification && (
        <div
          className={`fixed top-20 right-6 z-50 px-5 py-3 rounded-md shadow-luxe flex items-center gap-3 border ${
            notification.type === 'error'
              ? 'bg-rose-500/10 border-rose-500/30 text-rose-500'
              : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-500'
          }`}
        >
          <span className="material-symbols-outlined text-[20px]">
            {notification.type === 'error' ? 'error' : 'check_circle'}
          </span>
          <span className="text-xs font-semibold">{notification.message}</span>
        </div>
      )}

      {/* Action Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-6">
        <div>
          <span className="eyebrow text-[#C5A880] text-xs">CATALOG MANAGEMENT</span>
          <h1 className="font-display text-3xl font-semibold text-foreground">
            Product Inventory
          </h1>
        </div>
        <ShimmerButton
          onClick={handleOpenAdd}
          className="!px-6 !py-2.5 !rounded-full !text-xs font-semibold uppercase tracking-wider shadow-luxe"
        >
          <span className="material-symbols-outlined text-[18px]">add</span>
          <span>Add New Product</span>
        </ShimmerButton>
      </div>

      {/* Search & Filter Bar */}
      <div className="flex items-center justify-between gap-4 bg-card p-4 rounded-md border border-border">
        <div className="relative flex-1 max-w-md">
          <input
            type="text"
            value={searchKeyword}
            onChange={(e) => setSearchKeyword(e.target.value)}
            placeholder="Search products by title or keywords..."
            className="w-full pl-9 pr-4 py-2 bg-background border border-border rounded text-xs text-foreground focus:outline-none focus:border-[#C5A880]"
          />
          <span className="material-symbols-outlined absolute left-2.5 top-2.5 text-muted-foreground text-[16px]">
            search
          </span>
        </div>
        <span className="text-xs text-muted-foreground">
          Showing {products.length} {products.length === 1 ? 'Product' : 'Products'}
        </span>
      </div>

      {/* Products Table */}
      <div className="bg-card rounded-md border border-border overflow-hidden shadow-soft">
        {loading ? (
          <div className="p-8 space-y-4">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-14 bg-muted rounded animate-pulse" />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-16">
            <span className="material-symbols-outlined text-4xl text-muted-foreground mb-2">
              inventory_2
            </span>
            <p className="text-sm text-foreground font-semibold">No Products Found</p>
            <p className="text-xs text-muted-foreground mt-1">
              {searchKeyword ? `No results for "${searchKeyword}"` : 'Create your first product above.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-muted/50 border-b border-border text-muted-foreground uppercase text-[10px] tracking-wider">
                <tr>
                  <th className="p-4 font-semibold">Product</th>
                  <th className="p-4 font-semibold">Department</th>
                  <th className="p-4 font-semibold">Valuation</th>
                  <th className="p-4 font-semibold">Stock</th>
                  <th className="p-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/40">
                {products.map((prod) => {
                  const name = prod.productName || prod.name || 'Untitled';
                  const img = getProductImage(prod);
                  const price = prod.price || 0;
                  const stock = prod.stock ?? 0;
                  const catName = prod.categoryName || 'Atelier Collection';

                  return (
                    <tr key={prod.id} className="hover:bg-muted/30 transition-colors">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={img}
                            alt={name}
                            className="w-10 h-12 object-cover rounded border border-border/40"
                          />
                          <div>
                            <p className="font-display text-sm font-semibold text-foreground">
                              {name}
                            </p>
                            <p className="text-[10px] text-muted-foreground line-clamp-1 max-w-xs">
                              {prod.description || 'No description provided.'}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="p-4">
                        <span className="px-2.5 py-1 rounded bg-muted text-[10px] font-semibold text-foreground tracking-wider uppercase border border-border/60">
                          {catName}
                        </span>
                      </td>
                      <td className="p-4 font-display font-semibold text-sm text-[#C5A880] dark:text-[#D4B996]">
                        ₹{price.toLocaleString('en-IN')}
                      </td>
                      <td className="p-4">
                        <span
                          className={`font-semibold ${
                            stock > 5 ? 'text-emerald-500' : 'text-rose-500'
                          }`}
                        >
                          {stock} Units
                        </span>
                      </td>
                      <td className="p-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => handleOpenEdit(prod)}
                            className="p-1.5 rounded hover:bg-muted text-foreground transition-colors"
                            title="Edit Product"
                          >
                            <span className="material-symbols-outlined text-[18px]">edit</span>
                          </button>
                          <button
                            onClick={() => {
                              setProductToDelete(prod);
                              setDeleteConfirmOpen(true);
                            }}
                            className="p-1.5 rounded hover:bg-rose-500/10 text-rose-500 transition-colors"
                            title="Delete Product"
                          >
                            <span className="material-symbols-outlined text-[18px]">delete</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Material UI Dialog */}
      <Dialog
        open={isModalOpen}
        onClose={() => !isSubmitting && setIsModalOpen(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            bgcolor: 'var(--card, #1A1819)',
            color: 'inherit',
            borderRadius: 2,
            border: '1px solid var(--border, rgba(255,255,255,0.1))',
          },
        }}
      >
        <DialogTitle className="font-display text-xl font-semibold border-b border-border">
          {editingProduct ? 'Edit Atelier Product' : 'Add New Product to Catalog'}
        </DialogTitle>
        <form onSubmit={handleSaveProduct}>
          <DialogContent className="space-y-4 pt-4">
            <div>
              <label className="block text-xs uppercase tracking-wider text-muted-foreground mb-1">
                Product Title
              </label>
              <input
                type="text"
                value={formData.productName}
                onChange={(e) => setFormData({ ...formData, productName: e.target.value })}
                className="w-full px-3.5 py-2 bg-background border border-border rounded text-sm text-foreground focus:outline-none focus:border-[#C5A880]"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs uppercase tracking-wider text-muted-foreground mb-1">
                  Valuation (₹ INR)
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                  className="w-full px-3.5 py-2 bg-background border border-border rounded text-sm text-foreground focus:outline-none focus:border-[#C5A880]"
                  required
                />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-wider text-muted-foreground mb-1">
                  Stock Units
                </label>
                <input
                  type="number"
                  value={formData.stock}
                  onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                  className="w-full px-3.5 py-2 bg-background border border-border rounded text-sm text-foreground focus:outline-none focus:border-[#C5A880]"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-muted-foreground mb-1">
                Department / Category
              </label>
              <select
                value={formData.categoryId}
                onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
                className="w-full px-3.5 py-2 bg-background border border-border rounded text-sm text-foreground focus:outline-none focus:border-[#C5A880]"
                required
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.categoryName}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-muted-foreground mb-1">
                Description
              </label>
              <textarea
                rows={3}
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full px-3.5 py-2 bg-background border border-border rounded text-sm text-foreground focus:outline-none focus:border-[#C5A880]"
              />
            </div>
          </DialogContent>
          <DialogActions className="p-4 border-t border-border gap-2">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2 border border-border rounded text-xs font-semibold uppercase tracking-wider text-foreground hover:bg-muted"
            >
              Cancel
            </button>
            <ShimmerButton
              type="submit"
              disabled={isSubmitting}
              className="!px-6 !py-2 !rounded !text-xs font-semibold uppercase tracking-wider"
            >
              <span>{isSubmitting ? 'Saving...' : 'Save Product'}</span>
            </ShimmerButton>
          </DialogActions>
        </form>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deleteConfirmOpen}
        onClose={() => setDeleteConfirmOpen(false)}
        maxWidth="xs"
        fullWidth
        PaperProps={{
          sx: {
            bgcolor: 'var(--card, #1A1819)',
            color: 'inherit',
            borderRadius: 2,
            border: '1px solid var(--border, rgba(255,255,255,0.1))',
          },
        }}
      >
        <DialogTitle className="font-display text-lg font-semibold">
          Confirm Deletion
        </DialogTitle>
        <DialogContent>
          <p className="text-xs text-muted-foreground">
            Are you sure you wish to delete "{productToDelete?.productName || 'this product'}"? This action will permanently remove it from the Spring Boot database.
          </p>
        </DialogContent>
        <DialogActions className="p-4 border-t border-border gap-2">
          <button
            onClick={() => setDeleteConfirmOpen(false)}
            className="px-4 py-2 border border-border rounded text-xs font-semibold uppercase tracking-wider text-foreground hover:bg-muted"
          >
            Cancel
          </button>
          <button
            onClick={handleDeleteProduct}
            disabled={isSubmitting}
            className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded text-xs font-semibold uppercase tracking-wider"
          >
            {isSubmitting ? 'Deleting...' : 'Delete Permanently'}
          </button>
        </DialogActions>
      </Dialog>
    </div>
  );
};
