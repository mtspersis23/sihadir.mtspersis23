"use client";

import React, { useState } from "react";
import { CreateTeacherInput, UpdateTeacherInput } from "../schemas/teacher.schema";

export interface TeacherWithUser {
  id: string;
  code?: string | null;
  nip?: string | null;
  name: string;
  gender: "MALE" | "FEMALE";
  phone: string;
  status: "ACTIVE" | "INACTIVE";
  user?: {
    email: string;
    role?: string;
  } | null;
}

interface TeacherFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: CreateTeacherInput | UpdateTeacherInput) => Promise<boolean>;
  initialData?: TeacherWithUser | null;
}

export function TeacherFormModal({ isOpen, onClose, onSubmit, initialData }: TeacherFormModalProps) {
  const [code, setCode] = useState(initialData?.code || "");
  const [nip, setNip] = useState(initialData?.nip || "");
  const [name, setName] = useState(initialData?.name || "");
  const [gender, setGender] = useState<"MALE" | "FEMALE">(initialData?.gender || "MALE");
  const [phone, setPhone] = useState(initialData?.phone || "");
  const [status, setStatus] = useState<"ACTIVE" | "INACTIVE">(initialData?.status || "ACTIVE");
  const [email, setEmail] = useState(initialData?.user?.email || "");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"ADMIN" | "CURRICULUM" | "TEACHER" | "STAFF">(
    (initialData?.user?.role as any) || "TEACHER"
  );
  const [createAccount, setCreateAccount] = useState(!!initialData?.user?.email);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const basePayload = {
      code,
      nip: nip || null,
      name,
      gender,
      phone,
      status,
      email: createAccount ? email : null,
      password: createAccount && password ? password : null,
      role: createAccount ? role : null,
    };

    const payload = initialData
      ? ({ ...basePayload, id: initialData.id } as UpdateTeacherInput)
      : (basePayload as CreateTeacherInput);

    try {
      const success = await onSubmit(payload);
      if (success) {
        onClose();
      }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : "Terjadi kesalahan saat memproses data";
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm animate-fade-in p-4 overflow-y-auto">
      <div className="bg-surface-container-lowest border border-outline-variant rounded-2xl w-full max-w-lg shadow-level-3 overflow-hidden flex flex-col my-8">
        {/* Header */}
        <div className="px-6 py-4 border-b border-outline-variant flex justify-between items-center">
          <h3 className="text-headline-sm font-bold text-on-surface">
            {initialData ? "Ubah Data Guru" : "Tambah Guru Baru"}
          </h3>
          <button
            onClick={onClose}
            className="p-1 rounded-full text-on-surface-variant hover:bg-surface-container transition-all cursor-pointer"
            type="button"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-4 max-h-[70vh]">
          {error && (
            <div className="p-3 bg-error-container text-on-error-container text-body-sm rounded-lg flex items-center gap-2">
              <span className="material-symbols-outlined text-[20px]">error</span>
              <span>{error}</span>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-label-md font-semibold text-on-surface-variant mb-1" htmlFor="code">
                Kode Guru *
              </label>
              <input
                id="code"
                type="text"
                required
                value={code}
                onChange={(e) => setCode(e.target.value)}
                className="w-full px-3 py-2 bg-surface-container-lowest border border-outline-variant rounded-lg text-body-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all uppercase"
                placeholder="Contoh: 15, AG"
              />
            </div>
            <div>
              <label className="block text-label-md font-semibold text-on-surface-variant mb-1" htmlFor="nip">
                NIP (Nomor Induk Pegawai)
              </label>
              <input
                id="nip"
                type="text"
                value={nip}
                onChange={(e) => setNip(e.target.value)}
                className="w-full px-3 py-2 bg-surface-container-lowest border border-outline-variant rounded-lg text-body-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                placeholder="NIP (Opsional)"
              />
            </div>
          </div>

          <div>
            <label className="block text-label-md font-semibold text-on-surface-variant mb-1" htmlFor="name">
              Nama Lengkap *
            </label>
            <input
              id="name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2 bg-surface-container-lowest border border-outline-variant rounded-lg text-body-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
              placeholder="Contoh: Ahmad Fauzi, S.Pd"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-label-md font-semibold text-on-surface-variant mb-1" htmlFor="gender">
                Jenis Kelamin *
              </label>
              <select
                id="gender"
                required
                value={gender}
                onChange={(e) => setGender(e.target.value as "MALE" | "FEMALE")}
                className="w-full px-3 py-2 bg-surface-container-lowest border border-outline-variant rounded-lg text-body-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all cursor-pointer"
              >
                <option value="MALE">Laki-laki</option>
                <option value="FEMALE">Perempuan</option>
              </select>
            </div>
            <div>
              <label className="block text-label-md font-semibold text-on-surface-variant mb-1" htmlFor="status">
                Status Keaktifan *
              </label>
              <select
                id="status"
                required
                value={status}
                onChange={(e) => setStatus(e.target.value as "ACTIVE" | "INACTIVE")}
                className="w-full px-3 py-2 bg-surface-container-lowest border border-outline-variant rounded-lg text-body-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all cursor-pointer"
              >
                <option value="ACTIVE">Aktif</option>
                <option value="INACTIVE">Nonaktif</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-label-md font-semibold text-on-surface-variant mb-1" htmlFor="phone">
              Nomor WhatsApp/Telepon *
            </label>
            <input
              id="phone"
              type="text"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-3 py-2 bg-surface-container-lowest border border-outline-variant rounded-lg text-body-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
              placeholder="Contoh: 081234567890"
            />
          </div>

          {/* Account Login Option */}
          <div className="pt-2 border-t border-outline-variant/50">
            <label className="flex items-center gap-2 cursor-pointer py-1 select-none">
              <input
                type="checkbox"
                checked={createAccount}
                onChange={(e) => setCreateAccount(e.target.checked)}
                className="w-4 h-4 text-primary bg-surface-container-lowest border border-outline-variant rounded focus:ring-primary focus:ring-2 accent-primary"
              />
              <span className="text-label-md font-semibold text-on-surface">Buat/Ubah Akun Login Guru</span>
            </label>
          </div>

          {createAccount && (
            <div className="space-y-4 p-4 bg-surface-container-low rounded-xl border border-outline-variant/50 animate-fade-in">
              <div>
                <label className="block text-label-md font-semibold text-on-surface-variant mb-1" htmlFor="email">
                  Email Login *
                </label>
                <input
                  id="email"
                  type="email"
                  required={createAccount}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3 py-2 bg-surface-container-lowest border border-outline-variant rounded-lg text-body-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                  placeholder="Contoh: guru@sihadir.com"
                />
              </div>

              <div>
                <label className="block text-label-md font-semibold text-on-surface-variant mb-1" htmlFor="password">
                  Password {initialData ? "(Kosongkan jika tidak diubah)" : "*"}
                </label>
                <input
                  id="password"
                  type="password"
                  required={createAccount && !initialData}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3 py-2 bg-surface-container-lowest border border-outline-variant rounded-lg text-body-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                  placeholder={initialData ? "Minimal 6 karakter jika diubah" : "Minimal 6 karakter"}
                />
              </div>

              <div>
                <label className="block text-label-md font-semibold text-on-surface-variant mb-1" htmlFor="role">
                  Peran Sistem (Role) *
                </label>
                <select
                  id="role"
                  required={createAccount}
                  value={role}
                  onChange={(e) => setRole(e.target.value as any)}
                  className="w-full px-3 py-2 bg-surface-container-lowest border border-outline-variant rounded-lg text-body-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all cursor-pointer"
                >
                  <option value="TEACHER">Guru (TEACHER)</option>
                  <option value="CURRICULUM">Kurikulum (CURRICULUM)</option>
                  <option value="ADMIN">Administrator (ADMIN)</option>
                  <option value="STAFF">Staf (STAFF)</option>
                </select>
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="pt-4 border-t border-outline-variant/50 flex justify-end gap-3">
            <button
              onClick={onClose}
              className="px-4 py-2 border border-outline-variant rounded-lg text-label-md font-bold text-on-surface hover:bg-surface-container transition-colors cursor-pointer"
              type="button"
              disabled={loading}
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 bg-primary text-on-primary rounded-lg text-label-md font-bold hover:bg-primary/95 transition-colors cursor-pointer disabled:opacity-50"
            >
              {loading ? "Menyimpan..." : initialData ? "Simpan Perubahan" : "Tambah Guru"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
