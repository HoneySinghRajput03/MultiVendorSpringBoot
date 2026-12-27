import React, { useState, useEffect, useCallback } from 'react';
import { usersApi } from '../../services/api';

export const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async (kw = '') => {
    setLoading(true);
    try {
      const res = kw.trim() ? await usersApi.search(kw.trim(), 0, 100) : await usersApi.getAll(0, 100);
      setUsers(res?.content || []);
      setError(null);
    } catch (err) {
      setError(err.message || 'Failed to load users.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load(search);
  }, [search, load]);

  const handleDelete = async (u) => {
    if (!window.confirm(`Delete user "${u.email}"?`)) return;
    try {
      await usersApi.delete(u.id);
      load(search);
    } catch (err) {
      setError(err.message || 'Delete failed.');
    }
  };

  if (error) {
    return <div className="bg-[#FFFFFF] border border-[#DDD6C8] p-10 text-sm text-[#8F3A32]">{error}</div>;
  }

  return (
    <div className="space-y-6">
      <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search users by name or email..." className="input-editorial max-w-sm" />

      <div className="bg-[#FFFFFF] border border-[#DDD6C8] overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-[#E9E4DA] text-[10px] uppercase tracking-[0.18em] text-[#575449]">
            <tr>
              <th className="px-5 py-3">ID</th>
              <th className="px-5 py-3">Name</th>
              <th className="px-5 py-3">Email</th>
              <th className="px-5 py-3">Role</th>
              <th className="px-5 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E9E4DA]">
            {loading ? (
              <tr><td colSpan="5" className="px-5 py-8 text-center text-[#6B675B]">Loading...</td></tr>
            ) : users.length === 0 ? (
              <tr><td colSpan="5" className="px-5 py-8 text-center text-[#6B675B]">No users found.</td></tr>
            ) : (
              users.map((u) => (
                <tr key={u.id}>
                  <td className="px-5 py-4 text-xs text-[#6B675B]">#{u.id}</td>
                  <td className="px-5 py-4 font-display text-lg text-[#292820]">{u.firstName} {u.lastName}</td>
                  <td className="px-5 py-4 text-xs text-[#575449]">{u.email}</td>
                  <td className="px-5 py-4 text-[10px] uppercase tracking-[0.16em] text-[#777B65]">{u.role || 'CUSTOMER'}</td>
                  <td className="px-5 py-4 text-right">
                    <button onClick={() => handleDelete(u)} className="btn-editorial-subtle !py-1.5 !px-3 hover:!border-[#8F3A32] hover:!text-[#8F3A32]">
                      Remove
                    </button>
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
