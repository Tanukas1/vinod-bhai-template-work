'use client';

import Link from 'next/link';
import {
  CheckCircle,
  Eye,
  Plus,
  Search,
  ShieldAlert,
  Trash2,
  UserCheck,
  UserX,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import AdminShell from '@/components/admin/AdminShell';

interface UserRow {
  id: number;
  full_name: string;
  email: string;
  account_type: 'customer' | 'admin';
  status: 'active' | 'suspended' | 'deactivated';
  last_login_at: string | null;
  created_at: string;
  role_slugs: string | null;
  role_names: string | null;
  saved_designs_count: number;
  downloads_count: number;
  orders_count: number;
}

interface RoleOption {
  id: number;
  slug: string;
  name: string;
}

const FILTERS = [
  { key: 'all', label: 'All Users' },
  { key: 'active', label: 'Active' },
  { key: 'suspended', label: 'Suspended' },
  { key: 'new', label: 'New (7d)' },
  { key: 'recently_active', label: 'Recently Active' },
  { key: 'with_downloads', label: 'With Downloads' },
  { key: 'with_pending_requests', label: 'Pending Requests' },
];

export default function AdminUsersPage() {
  const [users, setUsers] = useState<UserRow[]>([]);
  const [roles, setRoles] = useState<RoleOption[]>([]);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<string | null>(null);

  const [createOpen, setCreateOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newRole, setNewRole] = useState('customer');
  const [formErr, setFormErr] = useState<string | null>(null);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({ filter, search, page: String(page) });
    const res = await fetch(`/api/admin/users?${params.toString()}`);
    if (res.ok) {
      const data = await res.json();
      setUsers(data.users || []);
      setRoles(data.roles || []);
      setTotalPages(data.totalPages || 1);
    }
    setLoading(false);
  }, [filter, search, page]);

  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      loadUsers();
    });
    return () => cancelAnimationFrame(raf);
  }, [loadUsers]);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const handleAction = async (userId: number, action: string, extra?: Record<string, unknown>) => {
    const res = await fetch(`/api/admin/users/${userId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, ...extra }),
    });
    const data = await res.json();
    if (!res.ok) {
      notify(data.error || 'Action failed');
      return;
    }
    notify(`Updated user #${userId}`);
    loadUsers();
  };

  const handleDelete = async (userId: number) => {
    const res = await fetch(`/api/admin/users/${userId}`, { method: 'DELETE' });
    const data = await res.json();
    if (!res.ok) {
      notify(data.error || 'Could not delete user');
      return;
    }
    notify(`Account #${userId} deactivated & soft-deleted.`);
    loadUsers();
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormErr(null);
    const res = await fetch('/api/admin/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: newName,
        email: newEmail,
        password: newPassword,
        roleSlug: newRole,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setFormErr(data.error || 'Failed to create account.');
      return;
    }
    setCreateOpen(false);
    setNewName('');
    setNewEmail('');
    setNewPassword('');
    notify('Account created successfully.');
    loadUsers();
  };

  return (
    <AdminShell
      title="User & Role Management"
      subtitle="View registered customers & staff, inspect login activity, assign roles, and enforce access policies"
    >
      {(admin) => (
        <div className="space-y-6">
          {toast && (
            <div className="rounded-2xl bg-obsidian text-porcelain px-5 py-3 text-xs font-semibold flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-brasslight" />
              <span>{toast}</span>
            </div>
          )}

          {/* Top Bar */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="relative w-full md:w-80">
              <Search className="w-4 h-4 text-inksubtle absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setPage(1);
                  setSearch(e.target.value);
                }}
                placeholder="Search by name or email…"
                className="w-full bg-alabaster border border-sand rounded-full pl-10 pr-4 py-2.5 text-sm"
              />
            </div>

            <button
              type="button"
              onClick={() => setCreateOpen(true)}
              className="inline-flex items-center gap-2 bg-obsidian text-porcelain px-5 py-2.5 rounded-full text-xs uppercase tracking-[0.16em] font-semibold cursor-pointer self-start md:self-auto"
            >
              <Plus className="w-4 h-4 text-brasslight" />
              <span>Create User / Admin</span>
            </button>
          </div>

          {/* Filter Pills */}
          <div className="flex flex-wrap gap-2">
            {FILTERS.map((f) => (
              <button
                key={f.key}
                type="button"
                onClick={() => {
                  setPage(1);
                  setFilter(f.key);
                }}
                className={`px-4 py-2 rounded-full text-xs font-semibold cursor-pointer ${
                  filter === f.key
                    ? 'bg-obsidian text-porcelain'
                    : 'bg-alabaster border border-sand text-inkmuted hover:text-obsidian'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          {/* Table */}
          <div className="bg-alabaster border border-sand rounded-2xl overflow-x-auto">
            <table className="w-full min-w-[920px] text-left text-xs">
              <thead className="bg-stone border-b border-sand text-[10px] uppercase tracking-[0.18em] text-inksubtle">
                <tr>
                  <th className="py-3.5 px-4">ID</th>
                  <th className="py-3.5 px-4">User</th>
                  <th className="py-3.5 px-4">Role</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4">Registered</th>
                  <th className="py-3.5 px-4">Last Login</th>
                  <th className="py-3.5 px-4">Designs / DL / Orders</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sand">
                {loading ? (
                  <tr>
                    <td colSpan={8} className="py-12 text-center text-inksubtle">
                      Loading users…
                    </td>
                  </tr>
                ) : users.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-12 text-center text-inksubtle">
                      No users match your filter criteria.
                    </td>
                  </tr>
                ) : (
                  users.map((u) => {
                    const isSuper = (u.role_slugs || '').includes('super_admin');
                    return (
                      <tr key={u.id} className="hover:bg-porcelain">
                        <td className="py-3.5 px-4 font-mono text-inksubtle">#{u.id}</td>
                        <td className="py-3.5 px-4">
                          <div className="font-semibold text-ink">{u.full_name}</div>
                          <div className="text-inksubtle">{u.email}</div>
                        </td>
                        <td className="py-3.5 px-4">
                          <span
                            className={`px-2.5 py-1 rounded-full text-[10px] font-semibold uppercase ${
                              isSuper
                                ? 'bg-obsidian text-brasslight'
                                : u.account_type === 'admin'
                                ? 'bg-brasstint text-brassdeep border border-brass/30'
                                : 'bg-stone text-ink'
                            }`}
                          >
                            {u.role_names || 'Customer'}
                          </span>
                        </td>
                        <td className="py-3.5 px-4">
                          <span
                            className={`px-2.5 py-1 rounded-full text-[10px] font-semibold uppercase ${
                              u.status === 'active'
                                ? 'bg-emerald-50 text-emerald-700'
                                : u.status === 'suspended'
                                ? 'bg-amber-50 text-amber-800'
                                : 'bg-red-50 text-red-700'
                            }`}
                          >
                            {u.status}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 font-mono text-[11px] text-inkmuted">
                          {new Date(u.created_at).toLocaleDateString()}
                        </td>
                        <td className="py-3.5 px-4 font-mono text-[11px] text-inkmuted">
                          {u.last_login_at ? new Date(u.last_login_at).toLocaleDateString() : 'Never'}
                        </td>
                        <td className="py-3.5 px-4 font-mono text-ink">
                          {u.saved_designs_count} / {u.downloads_count} / {u.orders_count}
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <Link
                              href={`/admin/users/${u.id}`}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-porcelain border border-sand hover:border-obsidian text-[11px] font-semibold"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              <span>Detail</span>
                            </Link>

                            {(!isSuper || admin.isSuperAdmin) && !isSuper && (
                              <>
                                {u.status === 'active' ? (
                                  <button
                                    type="button"
                                    onClick={() => handleAction(u.id, 'suspend')}
                                    title="Suspend user"
                                    className="p-1.5 rounded-lg border border-sand hover:bg-amber-50 text-amber-700 cursor-pointer"
                                  >
                                    <UserX className="w-3.5 h-3.5" />
                                  </button>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => handleAction(u.id, 'activate')}
                                    title="Activate user"
                                    className="p-1.5 rounded-lg border border-sand hover:bg-emerald-50 text-emerald-700 cursor-pointer"
                                  >
                                    <UserCheck className="w-3.5 h-3.5" />
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() => handleDelete(u.id)}
                                  title="Deactivate & delete account"
                                  className="p-1.5 rounded-lg border border-sand hover:bg-red-50 text-red-600 cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-between text-xs text-inkmuted">
            <span>
              Page {page} of {totalPages}
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
                className="px-4 py-1.5 rounded-full bg-alabaster border border-sand disabled:opacity-40 cursor-pointer"
              >
                Previous
              </button>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="px-4 py-1.5 rounded-full bg-alabaster border border-sand disabled:opacity-40 cursor-pointer"
              >
                Next
              </button>
            </div>
          </div>

          {/* Create User Modal */}
          {createOpen && (
            <div className="fixed inset-0 z-50 bg-obsidian/70 backdrop-blur-sm flex items-center justify-center p-4">
              <form
                onSubmit={handleCreateUser}
                className="bg-alabaster border border-sand rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl"
              >
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-2xl text-obsidian">Create New Account</h2>
                  <button
                    type="button"
                    onClick={() => setCreateOpen(false)}
                    className="w-8 h-8 rounded-full border border-sand flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div>
                  <label className="text-[11px] uppercase tracking-wider font-semibold text-inkmuted block mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    className="editorial-input"
                  />
                </div>
                <div>
                  <label className="text-[11px] uppercase tracking-wider font-semibold text-inkmuted block mb-1">
                    Email
                  </label>
                  <input
                    type="email"
                    required
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                    className="editorial-input"
                  />
                </div>
                <div>
                  <label className="text-[11px] uppercase tracking-wider font-semibold text-inkmuted block mb-1">
                    Initial Password (min 8 chars)
                  </label>
                  <input
                    type="password"
                    minLength={8}
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="editorial-input"
                  />
                </div>
                <div>
                  <label className="text-[11px] uppercase tracking-wider font-semibold text-inkmuted block mb-1">
                    Assigned Role
                  </label>
                  <select
                    value={newRole}
                    onChange={(e) => setNewRole(e.target.value)}
                    className="editorial-input"
                  >
                    {roles
                      .filter((r) => admin.isSuperAdmin || r.slug !== 'super_admin')
                      .map((r) => (
                        <option key={r.id} value={r.slug}>
                          {r.name}
                        </option>
                      ))}
                  </select>
                </div>

                {formErr && (
                  <p className="text-xs text-red-600 flex items-center gap-1.5">
                    <ShieldAlert className="w-4 h-4" />
                    {formErr}
                  </p>
                )}

                <button
                  type="submit"
                  className="w-full bg-obsidian text-porcelain py-3 rounded-full text-xs uppercase tracking-[0.18em] font-semibold cursor-pointer"
                >
                  Create Account
                </button>
              </form>
            </div>
          )}
        </div>
      )}
    </AdminShell>
  );
}
