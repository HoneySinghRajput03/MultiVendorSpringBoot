import React, { useState, useEffect, useCallback } from 'react';
import { categoriesApi } from '../../services/api';

export const CategoryManagement = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [notice, setNotice] = useState(null);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ categoryName: '', description: '' });

  const showNotice = (message, type = 'success') => {
    setNotice({ message, type });
    setTimeout(() => setNotice(null), 3500);
  };

  const load = useCallback(async (kw = '') => {
    setLoading(true);
    try {
      const res = kw.trim() ? await categoriesApi.search(kw.trim(), 0, 100) : await categoriesApi.getAll(0, 100);
      setCategories(res?.content || []);
    } catch (err) {
      showNotice(err.message || 'Failed to load categories.', 'error');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load(search);
  }, [search, load]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editing) {
        await categoriesApi.update(editing.id, form);
        showNotice('Category updated.');
      } else {
        await categoriesApi.create(form);
        showNotice('Category created.');
      }
      setEditing(null);
      setForm({ categoryName: '', description: '' });
      load(search);
    } catch (err) {
      showNotice(err.message || 'Save failed.', 'error');
    }
  };

  const handleDelete = async (cat) => {
    if (!window.confirm(`Delete category "${cat.categoryName}"?`)) return;
    try {
      await categoriesApi.delete(cat.id);
      showNotice('Category deleted.');
      load(search);
    } catch (err) {
      showNotice(err.message || 'Delete failed.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      {notice && (
        <div className={`border px-4 py-3 text-xs ${notice.type === 'error' ? 'border-[#8F3A32] bg-[#F7ECE9] text-[#8F3A32]' : 'border-[#777B65] bg-[#FFFFFF] text-[#292820]'}`}>
          {notice.message}
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-[#FFFFFF] border border-[#DDD6C8] p-5 grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
        <div className="md:col-span-4">
          <label className="text-[10px] uppercase tracking-[0.18em] text-[#6B675B] block mb-1">Category Name</label>
          <input required className="input-editorial" value={form.categoryName} onChange={(e) => setForm({ ...form, categoryName: e.target.value })} placeholder="e.g. Home Living" />
        </div>
        <div className="md:col-span-5">
          <label className="text-[10px] uppercase tracking-[0.18em] text-[#6B675B] block mb-1">Description</label>
          <input className="input-editorial" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Short editorial description" />
        </div>
        <div className="md:col-span-3 flex gap-2">
          <button type="submit" className="btn-editorial-primary flex-grow">
            {editing ? 'Update' : 'Add Category'}
          </button>
          {editing && (
            <button type="button" onClick={() => { setEditing(null); setForm({ categoryName: '', description: '' }); }} className="btn-editorial-subtle !px-3">
              Cancel
            </button>
          )}
        </div>
      </form>

      <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search categories..." className="input-editorial max-w-sm" />

      <div className="bg-[#FFFFFF] border border-[#DDD6C8] overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-[#E9E4DA] text-[10px] uppercase tracking-[0.18em] text-[#575449]">
            <tr>
              <th className="px-5 py-3">ID</th>
              <th className="px-5 py-3">Name</th>
              <th className="px-5 py-3">Description</th>
              <th className="px-5 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E9E4DA]">
            {loading ? (
              <tr><td colSpan="4" className="px-5 py-8 text-center text-[#6B675B]">Loading...</td></tr>
            ) : categories.length === 0 ? (
              <tr><td colSpan="4" className="px-5 py-8 text-center text-[#6B675B]">No categories yet.</td></tr>
            ) : (
              categories.map((cat) => (
                <tr key={cat.id}>
                  <td className="px-5 py-4 text-xs text-[#6B675B]">#{cat.id}</td>
                  <td className="px-5 py-4 font-display text-xl text-[#292820]">{cat.categoryName}</td>
                  <td className="px-5 py-4 text-xs text-[#575449]">{cat.description || '—'}</td>
                  <td className="px-5 py-4 text-right space-x-2">
                    <button onClick={() => { setEditing(cat); setForm({ categoryName: cat.categoryName, description: cat.description || '' }); }} className="btn-editorial-subtle !py-1.5 !px-3">Edit</button>
                    <button onClick={() => handleDelete(cat)} className="btn-editorial-subtle !py-1.5 !px-3 hover:!border-[#8F3A32] hover:!text-[#8F3A32]">Delete</button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
