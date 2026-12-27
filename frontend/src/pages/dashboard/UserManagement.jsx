import React, { useState, useEffect } from 'react';
import { usersApi } from '../../services/api';
import { ShimmerButton } from '@/components/ui/shimmer-button';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';

export const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [notification, setNotification] = useState(null);

  // View Details Modal
  const [viewUser, setViewUser] = useState(null);

  // Edit Modal State
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
  });

  // Delete Confirmation State
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loadUsers = async (keyword = '') => {
    setLoading(true);
    try {
      let res;
      if (keyword.trim()) {
        res = await usersApi.search(keyword.trim(), 0, 50);
      } else {
        res = await usersApi.getAll(0, 50);
      }
      const userList = res?.content || (Array.isArray(res) ? res : []);
      setUsers(userList);
    } catch (err) {
      showNotice(err.message || 'Failed to load users', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers(searchKeyword);
  }, [searchKeyword]);

  const showNotice = (message, type = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3500);
  };

  const handleOpenEdit = (u) => {
    setEditingUser(u);
    setFormData({
      firstName: u.firstName || '',
      lastName: u.lastName || '',
      email: u.email || '',
      phone: u.phone || '',
    });
    setIsEditOpen(true);
  };

  const handleSaveUser = async (e) => {
    e.preventDefault();
    if (!editingUser) return;
    setIsSubmitting(true);

    const payload = {
      id: editingUser.id,
      firstName: formData.firstName.trim(),
      lastName: formData.lastName.trim(),
      email: formData.email.trim(),
      password: editingUser.password || '6778',
      phone: formData.phone.trim(),
    };

    try {
      await usersApi.update(editingUser.id, payload);
      showNotice(`User "${payload.firstName} ${payload.lastName}" updated successfully.`);
      setIsEditOpen(false);
      loadUsers(searchKeyword);
    } catch (err) {
      showNotice(err.message || 'Failed to update user', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteUser = async () => {
    if (!userToDelete) return;
    setIsSubmitting(true);
    try {
      await usersApi.delete(userToDelete.id);
      showNotice('User deleted successfully.');
      setDeleteConfirmOpen(false);
      setUserToDelete(null);
      loadUsers(searchKeyword);
    } catch (err) {
      showNotice(err.message || 'Failed to delete user', 'error');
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
          <span className="eyebrow text-[#C5A880] text-xs">CLIENT ROSTER</span>
          <h1 className="font-display text-3xl font-semibold text-foreground">
            User Directory
          </h1>
        </div>
      </div>

      {/* Search & Counter */}
      <div className="flex items-center justify-between gap-4 bg-card p-4 rounded-md border border-border">
        <div className="relative flex-1 max-w-md">
          <input
            type="text"
            value={searchKeyword}
            onChange={(e) => setSearchKeyword(e.target.value)}
            placeholder="Search users by name or email..."
            className="w-full pl-9 pr-4 py-2 bg-background border border-border rounded text-xs text-foreground focus:outline-none focus:border-[#C5A880]"
          />
          <span className="material-symbols-outlined absolute left-2.5 top-2.5 text-muted-foreground text-[16px]">
            search
          </span>
        </div>
        <span className="text-xs text-muted-foreground">
          Showing {users.length} {users.length === 1 ? 'Patron' : 'Patrons'}
        </span>
      </div>

      {/* Users Table */}
      <div className="bg-card rounded-md border border-border overflow-hidden shadow-soft">
        {loading ? (
          <div className="p-8 space-y-4">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-14 bg-muted rounded animate-pulse" />
            ))}
          </div>
        ) : users.length === 0 ? (
          <div className="text-center py-16">
            <span className="material-symbols-outlined text-4xl text-muted-foreground mb-2">
              group_off
            </span>
            <p className="text-sm text-foreground font-semibold">No Users Found</p>
            <p className="text-xs text-muted-foreground mt-1">
              {searchKeyword ? `No users matching "${searchKeyword}"` : 'No registered users in database.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-muted/50 border-b border-border text-muted-foreground uppercase text-[10px] tracking-wider">
                <tr>
                  <th className="p-4 font-semibold">ID</th>
                  <th className="p-4 font-semibold">Client Name</th>
                  <th className="p-4 font-semibold">Email Address</th>
                  <th className="p-4 font-semibold">Phone</th>
                  <th className="p-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/40">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-muted/30 transition-colors">
                    <td className="p-4 font-mono text-[11px] text-muted-foreground">#{u.id}</td>
                    <td className="p-4">
                      <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-full bg-[#C5A880]/15 text-[#C5A880] flex items-center justify-center font-bold text-[11px] border border-[#C5A880]/30">
                          {u.firstName?.[0] || 'U'}
                        </div>
                        <span className="font-semibold text-foreground">
                          {u.firstName} {u.lastName}
                        </span>
                      </div>
                    </td>
                    <td className="p-4 text-muted-foreground">{u.email}</td>
                    <td className="p-4 text-muted-foreground">{u.phone || '—'}</td>
                    <td className="p-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => setViewUser(u)}
                          className="p-1.5 rounded hover:bg-muted text-foreground transition-colors"
                          title="View Details"
                        >
                          <span className="material-symbols-outlined text-[18px]">visibility</span>
                        </button>
                        <button
                          onClick={() => handleOpenEdit(u)}
                          className="p-1.5 rounded hover:bg-muted text-foreground transition-colors"
                          title="Edit User"
                        >
                          <span className="material-symbols-outlined text-[18px]">edit</span>
                        </button>
                        <button
                          onClick={() => {
                            setUserToDelete(u);
                            setDeleteConfirmOpen(true);
                          }}
                          className="p-1.5 rounded hover:bg-rose-500/10 text-rose-500 transition-colors"
                          title="Delete User"
                        >
                          <span className="material-symbols-outlined text-[18px]">delete</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* View User Details Dialog */}
      <Dialog
        open={Boolean(viewUser)}
        onClose={() => setViewUser(null)}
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
        <DialogTitle className="font-display text-lg font-semibold border-b border-border">
          Client Dossier #{viewUser?.id}
        </DialogTitle>
        <DialogContent className="space-y-4 pt-4 text-xs">
          <div>
            <span className="eyebrow text-muted-foreground block text-[10px]">FULL NAME</span>
            <p className="font-display text-lg font-semibold text-foreground mt-0.5">
              {viewUser?.firstName} {viewUser?.lastName}
            </p>
          </div>
          <div>
            <span className="eyebrow text-muted-foreground block text-[10px]">EMAIL ADDRESS</span>
            <p className="text-foreground mt-0.5">{viewUser?.email}</p>
          </div>
          <div>
            <span className="eyebrow text-muted-foreground block text-[10px]">PHONE NUMBER</span>
            <p className="text-foreground mt-0.5">{viewUser?.phone || 'Not Registered'}</p>
          </div>
          <div>
            <span className="eyebrow text-muted-foreground block text-[10px]">SECURITY STATUS</span>
            <span className="inline-block mt-1 px-2 py-0.5 bg-emerald-500/10 text-emerald-600 rounded text-[10px] font-bold uppercase">
              Encrypted & Protected
            </span>
          </div>
        </DialogContent>
        <DialogActions className="p-4 border-t border-border">
          <button
            onClick={() => setViewUser(null)}
            className="px-4 py-2 border border-border rounded text-xs font-semibold uppercase tracking-wider text-foreground hover:bg-muted"
          >
            Close
          </button>
        </DialogActions>
      </Dialog>

      {/* Edit User Dialog */}
      <Dialog
        open={isEditOpen}
        onClose={() => !isSubmitting && setIsEditOpen(false)}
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
          Edit Client Profile
        </DialogTitle>
        <form onSubmit={handleSaveUser}>
          <DialogContent className="space-y-4 pt-4">
            <div>
              <label className="block text-xs uppercase tracking-wider text-muted-foreground mb-1">
                First Name
              </label>
              <input
                type="text"
                value={formData.firstName}
                onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                className="w-full px-3.5 py-2 bg-background border border-border rounded text-sm text-foreground focus:outline-none focus:border-[#C5A880]"
                required
              />
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-muted-foreground mb-1">
                Last Name
              </label>
              <input
                type="text"
                value={formData.lastName}
                onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                className="w-full px-3.5 py-2 bg-background border border-border rounded text-sm text-foreground focus:outline-none focus:border-[#C5A880]"
                required
              />
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-muted-foreground mb-1">
                Email Address
              </label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full px-3.5 py-2 bg-background border border-border rounded text-sm text-foreground focus:outline-none focus:border-[#C5A880]"
                required
              />
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-muted-foreground mb-1">
                Phone Number
              </label>
              <input
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="w-full px-3.5 py-2 bg-background border border-border rounded text-sm text-foreground focus:outline-none focus:border-[#C5A880]"
              />
            </div>
          </DialogContent>
          <DialogActions className="p-4 border-t border-border gap-2">
            <button
              type="button"
              onClick={() => setIsEditOpen(false)}
              className="px-4 py-2 border border-border rounded text-xs font-semibold uppercase tracking-wider text-foreground hover:bg-muted"
            >
              Cancel
            </button>
            <ShimmerButton
              type="submit"
              disabled={isSubmitting}
              className="!px-6 !py-2 !rounded !text-xs font-semibold uppercase tracking-wider"
            >
              <span>{isSubmitting ? 'Saving...' : 'Save User'}</span>
            </ShimmerButton>
          </DialogActions>
        </form>
      </Dialog>

      {/* Delete User Dialog */}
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
          Confirm Client Removal
        </DialogTitle>
        <DialogContent>
          <p className="text-xs text-muted-foreground">
            Are you sure you want to delete user "{userToDelete?.firstName} {userToDelete?.lastName}"?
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
            onClick={handleDeleteUser}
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
