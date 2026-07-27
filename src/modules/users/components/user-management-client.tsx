"use client";

import React, { useState, useTransition } from "react";
import { Role } from "@prisma/client";
import { createUserAction, updateUserRoleAction, deleteUserAction } from "../actions/user-management.action";

interface UserRow {
  id: string;
  email: string;
  role: Role;
  createdAt: string;
}

interface UserManagementClientProps {
  initialUsers: UserRow[];
  currentUserId: string;
}

export function UserManagementClient({ initialUsers, currentUserId }: UserManagementClientProps) {
  const [users, setUsers] = useState<UserRow[]>(initialUsers);
  const [search, setSearch] = useState("");
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  
  // Create Form Fields
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<Role>(Role.TEACHER);
  
  // Edit Form Fields
  const [selectedUser, setSelectedUser] = useState<UserRow | null>(null);
  const [editRole, setEditRole] = useState<Role>(Role.TEACHER);

  const [isPending, startTransition] = useTransition();
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const filteredUsers = users.filter((u) => u.email.toLowerCase().includes(search.toLowerCase()));

  const getRoleBadge = (role: Role) => {
    switch (role) {
      case Role.ADMIN:
        return <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-rose-100 text-rose-800">Admin</span>;
      case Role.CURRICULUM:
        return <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-amber-100 text-amber-800">Kurikulum</span>;
      case Role.TEACHER:
        return <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-emerald-100 text-emerald-800">Guru</span>;
      case Role.STAFF:
        return <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-sky-100 text-sky-800">Guru Piket / Staff</span>;
    }
  };

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    startTransition(async () => {
      const res = await createUserAction({ email, password, role });
      if (res.success && res.data) {
        setSuccessMsg(`Akun ${email} berhasil dibuat.`);
        setUsers((prev) => [...prev, res.data as UserRow].sort((a, b) => a.email.localeCompare(b.email)));
        setShowAddModal(false);
        setEmail("");
        setPassword("");
        setRole(Role.TEACHER);
      } else {
        setErrorMsg(res.error || "Gagal membuat user baru.");
      }
    });
  };

  const handleEditClick = (user: UserRow) => {
    setSelectedUser(user);
    setEditRole(user.role);
    setErrorMsg("");
    setSuccessMsg("");
    setShowEditModal(true);
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser) return;
    setErrorMsg("");
    setSuccessMsg("");

    startTransition(async () => {
      const res = await updateUserRoleAction({ id: selectedUser.id, role: editRole });
      if (res.success && res.data) {
        setSuccessMsg(`Peran akun ${selectedUser.email} berhasil diubah.`);
        setUsers((prev) =>
          prev.map((u) => (u.id === selectedUser.id ? { ...u, role: editRole } : u))
        );
        setShowEditModal(false);
      } else {
        setErrorMsg(res.error || "Gagal mengubah peran user.");
      }
    });
  };

  const handleDeleteClick = async (user: UserRow) => {
    if (user.id === currentUserId) {
      alert("Anda tidak dapat menghapus akun Anda sendiri.");
      return;
    }

    if (!confirm(`Apakah Anda yakin ingin menghapus akun ${user.email}? Semua data relasi user ini akan ikut terputus.`)) {
      return;
    }

    setErrorMsg("");
    setSuccessMsg("");

    startTransition(async () => {
      const res = await deleteUserAction(user.id);
      if (res.success) {
        setSuccessMsg(`Akun ${user.email} berhasil dihapus.`);
        setUsers((prev) => prev.filter((u) => u.id !== user.id));
      } else {
        setErrorMsg(res.error || "Gagal menghapus user.");
      }
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-surface-container-lowest p-6 rounded-xl border border-outline-variant shadow-sm">
        <div>
          <h2 className="text-headline-md font-bold text-on-surface">Manajemen User / Pengguna</h2>
          <p className="text-body-sm text-on-surface-variant mt-1">
            Tambahkan akun pengurus baru (Wakamad, Admin, Piket) dan atur pembagian perannya.
          </p>
        </div>
        <button
          onClick={() => {
            setErrorMsg("");
            setSuccessMsg("");
            setShowAddModal(true);
          }}
          className="w-full md:w-auto px-4 py-2.5 bg-primary text-on-primary font-bold text-label-md rounded-lg hover:bg-surface-tint active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer shadow-sm"
        >
          <span className="material-symbols-outlined">person_add</span>
          Tambah User Baru
        </button>
      </div>

      {errorMsg && (
        <div className="p-4 bg-error-container/10 border border-error/20 text-error rounded-lg flex items-center gap-2 text-body-sm font-semibold">
          <span className="material-symbols-outlined">error</span>
          <span>{errorMsg}</span>
        </div>
      )}

      {successMsg && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-lg flex items-center gap-2 text-body-sm font-semibold">
          <span className="material-symbols-outlined">check_circle</span>
          <span>{successMsg}</span>
        </div>
      )}

      {/* Toolbar Search */}
      <div className="bg-surface-container-lowest p-4 rounded-xl border border-outline-variant/60 shadow-sm flex flex-col md:flex-row gap-4 items-center">
        <div className="relative w-full">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant">search</span>
          <input
            type="text"
            placeholder="Cari user berdasarkan email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-surface-container border border-outline-variant rounded-lg text-body-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-surface-container-lowest rounded-xl border border-outline-variant shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[700px]">
            <thead>
              <tr className="border-b border-surface-variant bg-surface-container-low text-label-sm font-bold text-on-surface-variant uppercase">
                <th className="py-4 px-6">Email Pengguna</th>
                <th className="py-4 px-6 text-center">Peran (Role)</th>
                <th className="py-4 px-6">Terdaftar Pada</th>
                <th className="py-4 px-6 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map((user) => (
                <tr
                  key={user.id}
                  className="border-b border-outline-variant/40 hover:bg-surface-container-low/30 transition-colors text-body-sm"
                >
                  <td className="py-4 px-6 font-semibold text-on-surface">
                    {user.email}
                    {user.id === currentUserId && (
                      <span className="ml-2 px-2 py-0.5 text-[10px] font-bold rounded bg-primary-container text-primary">
                        Anda
                      </span>
                    )}
                  </td>
                  <td className="py-4 px-6 text-center">
                    {getRoleBadge(user.role)}
                  </td>
                  <td className="py-4 px-6 text-on-surface-variant">
                    {new Date(user.createdAt).toLocaleDateString("id-ID", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </td>
                  <td className="py-4 px-6">
                    <div className="flex items-center justify-center gap-2">
                      <button
                        onClick={() => handleEditClick(user)}
                        disabled={user.id === currentUserId}
                        className="p-2 border border-outline-variant hover:bg-surface-container rounded-lg text-on-surface-variant disabled:opacity-40 transition-colors cursor-pointer"
                        title="Edit Peran"
                      >
                        <span className="material-symbols-outlined text-[18px]">edit</span>
                      </button>
                      <button
                        onClick={() => handleDeleteClick(user)}
                        disabled={user.id === currentUserId}
                        className="p-2 border border-error/30 hover:bg-error-container/10 rounded-lg text-error disabled:opacity-40 transition-colors cursor-pointer"
                        title="Hapus Pengguna"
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
      </div>

      {/* Add User Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-surface-container-lowest border border-outline-variant p-6 rounded-xl shadow-2xl max-w-md w-full space-y-4">
            <h3 className="text-headline-sm font-bold text-on-surface">Buat User Baru</h3>
            <form onSubmit={handleAddSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-label-sm font-semibold text-on-surface-variant uppercase">Email</label>
                <input
                  type="email"
                  required
                  placeholder="nama@sihadir.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full p-2.5 border border-outline-variant rounded-lg text-body-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>
              <div className="space-y-1">
                <label className="text-label-sm font-semibold text-on-surface-variant uppercase">Password</label>
                <input
                  type="password"
                  required
                  placeholder="Minimal 6 karakter"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full p-2.5 border border-outline-variant rounded-lg text-body-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>
              <div className="space-y-1">
                <label className="text-label-sm font-semibold text-on-surface-variant uppercase">Peran (Role)</label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value as Role)}
                  className="w-full p-2.5 border border-outline-variant rounded-lg text-body-sm bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary/20 cursor-pointer"
                >
                  <option value={Role.TEACHER}>Guru / Asatidz</option>
                  <option value={Role.STAFF}>Guru Piket / Staff</option>
                  <option value={Role.CURRICULUM}>Wakamad Kurikulum</option>
                  <option value={Role.ADMIN}>Admin Utama</option>
                </select>
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2.5 border border-outline-variant text-on-surface-variant hover:bg-surface-container rounded-lg text-label-sm font-bold cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="px-4 py-2.5 bg-primary text-on-primary hover:bg-surface-tint rounded-lg text-label-sm font-bold cursor-pointer flex items-center gap-1.5"
                >
                  {isPending ? "Menyimpan..." : "Buat Akun"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Role Modal */}
      {showEditModal && selectedUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-surface-container-lowest border border-outline-variant p-6 rounded-xl shadow-2xl max-w-md w-full space-y-4">
            <h3 className="text-headline-sm font-bold text-on-surface">Ubah Peran Pengguna</h3>
            <p className="text-body-sm text-on-surface-variant">
              Mengubah peran akses untuk email: <strong className="text-on-surface">{selectedUser.email}</strong>
            </p>
            <form onSubmit={handleEditSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-label-sm font-semibold text-on-surface-variant uppercase">Pilih Peran Baru</label>
                <select
                  value={editRole}
                  onChange={(e) => setEditRole(e.target.value as Role)}
                  className="w-full p-2.5 border border-outline-variant rounded-lg text-body-sm bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary/20 cursor-pointer"
                >
                  <option value={Role.TEACHER}>Guru / Asatidz</option>
                  <option value={Role.STAFF}>Guru Piket / Staff</option>
                  <option value={Role.CURRICULUM}>Wakamad Kurikulum</option>
                  <option value={Role.ADMIN}>Admin Utama</option>
                </select>
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowEditModal(false)}
                  className="px-4 py-2.5 border border-outline-variant text-on-surface-variant hover:bg-surface-container rounded-lg text-label-sm font-bold cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="px-4 py-2.5 bg-primary text-on-primary hover:bg-surface-tint rounded-lg text-label-sm font-bold cursor-pointer flex items-center gap-1.5"
                >
                  {isPending ? "Menyimpan..." : "Simpan Peran"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
