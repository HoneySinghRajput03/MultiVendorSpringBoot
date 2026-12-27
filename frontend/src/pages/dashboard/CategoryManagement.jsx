import React, { useState, useEffect } from 'react';
import { categoriesApi, productsApi } from '../../services/api';
import { ShimmerButton } from '@/components/ui/shimmer-button';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';

export const CategoryManagement = () => {
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [notification, setNotification] = useState(null);

  // Form modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [formData, setFormData] = useState({
    categoryName: '',
    description: '',
  });

  // Delete confirmation state
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [categoryToDelete, setCategoryToDelete] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loadData = async (keyword = '') => {
    setLoading(true);
    try {
      let catRes;
      if (keyword.trim()) {
        catRes = await categoriesApi.search(keyword.trim(), 0, 50);
      } else {
        catRes = await categoriesApi.getAll(0, 50);
      }
      const catList = catRes?.content || (Array.isArray(catRes) ? catRes : []);
      setCategories(catList);

      const prodRes = await productsApi.getAll(0, 100);
      const prodList = prodRes?.content || (Array.isArray(prodRes) ? prodRes : []);
      setProducts(prodList);
    } catch (err) {
      showNotice(err.message || 'Failed to load categories', 'error');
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
    setEditingCategory(null);
    setFormData({
      categoryName: '',
      description: '',
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (cat) => {
    setEditingCategory(cat);
    setFormData({
      categoryName: cat.categoryName || '',
      description: cat.description || '',
    });
    setIsModalOpen(true);
  };

  const handleSaveCategory = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    const payload = {
      categoryName: formData.categoryName.trim(),
      description: formData.description.trim(),
    };

    try {
      if (editingCategory) {
        await categoriesApi.update(editingCategory.id, payload);
        showNotice(`Department "${payload.categoryName}" updated successfully.`);
      } else {
        await categoriesApi.create(payload);
        showNotice(`Department "${payload.categoryName}" created successfully.`);
      }
      setIsModalOpen(false);
      loadData(searchKeyword);
    } catch (err) {
      showNotice(err.message || 'Failed to save category', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteCategory = async () => {
    if (!categoryToDelete) return;
    setIsSubmitting(true);
    try {
      await categoriesApi.delete(categoryToDelete.id);
      showNotice(`Department deleted successfully.`);
      setDeleteConfirmOpen(false);
      setCategoryToDelete(null);
      loadData(searchKeyword);
    } catch (err) {
      showNotice(err.message || 'Failed to delete category', 'error');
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
          <span className="eyebrow text-[#C5A880] text-xs">TAXONOMY REGISTRY</span>
          <h1 className="font-display text-3xl font-semibold text-foreground">
            Departments & Categories
          </h1>
        </div>
        <ShimmerButton
          onClick={handleOpenAdd}
          className="!px-6 !py-2.5 !rounded-full !text-xs font-semibold uppercase tracking-wider shadow-luxe"
        >
          <span className="material-symbols-outlined text-[18px]">add</span>
          <span>Add New Category</span>
        </ShimmerButton>
      </div>

      {/* Search & Counter */}
      <div className="flex items-center justify-between gap-4 bg-card p-4 rounded-md border border-border">
        <div className="relative flex-1 max-w-md">
          <input
            type="text"
            value={searchKeyword}
            onChange={(e) => setSearchKeyword(e.target.value)}
            placeholder="Search departments..."
            className="w-full pl-9 pr-4 py-2 bg-background border border-border rounded text-xs text-foreground focus:outline-none focus:border-[#C5A880]"
          />
          <span className="material-symbols-outlined absolute left-2.5 top-2.5 text-muted-foreground text-[16px]">
            search
          </span>
        </div>
        <span className="text-xs text-muted-foreground">
          Showing {categories.length} {categories.length === 1 ? 'Category' : 'Categories'}
        </span>
      </div>

      {/* Categories Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-40 bg-card rounded-md border border-border/40 animate-pulse" />
          ))}
        </div>
      ) : categories.length === 0 ? (
        <div className="text-center py-16 bg-card rounded-md border border-border">
          <span className="material-symbols-outlined text-4xl text-muted-foreground mb-2">
            category
          </span>
          <p className="text-sm text-foreground font-semibold">No Categories Found</p>
          <p className="text-xs text-muted-foreground mt-1">
            Create your first department above.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {categories.map((cat) => {
            const assignedProducts = products.filter(
              (p) =>
                p.categoryId === cat.id ||
                (p.categoryName && p.categoryName.trim().toLowerCase() === cat.categoryName.trim().toLowerCase())
            );

            return (
              <div
                key={cat.id}
                className="p-6 rounded-md bg-card border border-border shadow-soft flex flex-col justify-between hover:border-[#C5A880]/50 transition-colors"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="eyebrow text-[#C5A880] text-[0.62rem]">
                      DEPARTMENT #{cat.id}
                    </span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-muted text-muted-foreground font-semibold uppercase">
                      {assignedProducts.length} Items
                    </span>
                  </div>
                  <h3 className="font-display text-xl font-semibold text-foreground mb-1">
                    {cat.categoryName}
                  </h3>
                  <p className="text-xs text-muted-foreground leading-relaxed line-clamp-2 mb-4">
                    {cat.description || 'Curated luxury collection department.'}
                  </p>
                </div>

                <div className="flex items-center justify-end gap-2 pt-4 border-t border-border/40">
                  <button
                    onClick={() => handleOpenEdit(cat)}
                    className="p-1.5 rounded hover:bg-muted text-foreground transition-colors"
                    title="Edit Category"
                  >
                    <span className="material-symbols-outlined text-[18px]">edit</span>
                  </button>
                  <button
                    onClick={() => {
                      setCategoryToDelete(cat);
                      setDeleteConfirmOpen(true);
                    }}
                    className="p-1.5 rounded hover:bg-rose-500/10 text-rose-500 transition-colors"
                    title="Delete Category"
                  >
                    <span className="material-symbols-outlined text-[18px]">delete</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add / Edit Category Dialog */}
      <Dialog
        open={isModalOpen}
        onClose={() => !isSubmitting && setIsModalOpen(false)}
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
        <DialogTitle className="font-display text-xl font-semibold border-b border-border">
          {editingCategory ? 'Edit Department' : 'Create New Category'}
        </DialogTitle>
        <form onSubmit={handleSaveCategory}>
          <DialogContent className="space-y-4 pt-4">
            <div>
              <label className="block text-xs uppercase tracking-wider text-muted-foreground mb-1">
                Category Name
              </label>
              <input
                type="text"
                value={formData.categoryName}
                onChange={(e) => setFormData({ ...formData, categoryName: e.target.value })}
                className="w-full px-3.5 py-2 bg-background border border-border rounded text-sm text-foreground focus:outline-none focus:border-[#C5A880]"
                required
              />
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
              <span>{isSubmitting ? 'Saving...' : 'Save Category'}</span>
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
            Are you sure you want to delete department "{categoryToDelete?.categoryName}"?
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
            onClick={handleDeleteCategory}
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
