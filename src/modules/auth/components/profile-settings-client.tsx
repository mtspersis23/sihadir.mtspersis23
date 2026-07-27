"use client";

import React, { useState, useTransition } from "react";
import { changePasswordAction } from "../actions/profile.action";

export function ProfileSettingsClient() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [isPending, startTransition] = useTransition();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    if (newPassword !== confirmPassword) {
      setErrorMsg("Konfirmasi password baru tidak cocok.");
      return;
    }

    startTransition(async () => {
      const res = await changePasswordAction({
        currentPassword,
        newPassword,
        confirmPassword,
      });

      if (res.success) {
        setSuccessMsg(res.message || "Password berhasil diperbarui.");
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
      } else {
        setErrorMsg(res.error || "Gagal memperbarui password.");
      }
    });
  };

  return (
    <div className="max-w-xl mx-auto space-y-6">
      <div className="bg-surface-container-lowest p-6 rounded-xl border border-outline-variant shadow-sm">
        <h2 className="text-headline-md font-bold text-on-surface">Pengaturan Profil & Keamanan</h2>
        <p className="text-body-sm text-on-surface-variant mt-1">
          Perbarui kata sandi keamanan Anda secara berkala untuk menjaga kerahasiaan data akun Anda.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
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

          <div className="space-y-1.5">
            <label className="text-label-sm font-bold text-on-surface-variant uppercase">
              Password Saat Ini
            </label>
            <input
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full bg-surface-container-lowest border border-outline-variant rounded-lg px-4 py-2.5 text-body-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
              placeholder="Masukkan password lama Anda"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-label-sm font-bold text-on-surface-variant uppercase">
              Password Baru
            </label>
            <input
              type="password"
              required
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full bg-surface-container-lowest border border-outline-variant rounded-lg px-4 py-2.5 text-body-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
              placeholder="Minimal 6 karakter"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-label-sm font-bold text-on-surface-variant uppercase">
              Konfirmasi Password Baru
            </label>
            <input
              type="password"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full bg-surface-container-lowest border border-outline-variant rounded-lg px-4 py-2.5 text-body-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
              placeholder="Ulangi password baru Anda"
            />
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={isPending}
              className="w-full sm:w-auto px-6 py-2.5 bg-primary text-on-primary font-bold text-label-md rounded-lg hover:bg-surface-tint active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {isPending ? (
                <>
                  <span className="animate-spin inline-block w-4 h-4 border-2 border-on-primary border-t-transparent rounded-full"></span>
                  Memperbarui...
                </>
              ) : (
                <>
                  <span className="material-symbols-outlined text-[20px]">save</span>
                  Simpan Perubahan
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
