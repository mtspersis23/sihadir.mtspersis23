"use client";

import React, { useState } from "react";
import { updateAttendanceToleranceAction } from "../actions/attendance-setting.action";

interface AttendanceToleranceSettingModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentMinutes: number;
  onSuccess: (newMinutes: number) => void;
}

export function AttendanceToleranceSettingModal({
  isOpen,
  onClose,
  currentMinutes,
  onSuccess,
}: AttendanceToleranceSettingModalProps) {
  const [minutes, setMinutes] = useState<number>(currentMinutes);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");

    try {
      const res = await updateAttendanceToleranceAction(minutes);
      if (res.success) {
        onSuccess(minutes);
        onClose();
      } else {
        setError(res.error || "Gagal menyimpan toleransi waktu.");
      }
    } catch (err) {
      setError("Terjadi kesalahan server.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in">
      <div className="bg-surface-container-lowest border border-outline-variant rounded-2xl shadow-2xl max-w-md w-full overflow-hidden animate-scale-in">
        {/* Header */}
        <div className="p-5 border-b border-outline-variant/60 bg-primary-container/10 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center text-primary">
              <span className="material-symbols-outlined text-[20px]">timer</span>
            </div>
            <div>
              <h3 className="text-title-medium font-bold text-on-surface">Pengaturan Toleransi Absen</h3>
              <p className="text-label-xs text-on-surface-variant">Khusus Admin & Kurikulum</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-on-surface-variant hover:text-on-surface hover:bg-surface-container rounded-full transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {error && (
            <div className="p-3 bg-error-container/10 border border-error/20 text-error text-body-sm rounded-xl flex items-center gap-2">
              <span className="material-symbols-outlined text-[18px]">error</span>
              <span>{error}</span>
            </div>
          )}

          <div className="space-y-2">
            <label className="block text-label-sm font-bold text-on-surface">
              Batas Waktu Toleransi Buka & Terlambat (Menit)
            </label>
            <div className="flex items-center gap-3">
              <input
                type="number"
                min={1}
                max={60}
                value={minutes}
                onChange={(e) => setMinutes(Math.max(1, Math.min(60, Number(e.target.value))))}
                className="w-28 px-3.5 py-2.5 bg-surface border border-outline-variant rounded-xl text-body-md font-bold text-on-surface font-mono focus:ring-2 focus:ring-primary/20 focus:border-primary"
                required
              />
              <span className="text-body-sm font-bold text-on-surface-variant">Menit</span>
            </div>
            <p className="text-body-xs text-on-surface-variant/80 pt-1 leading-relaxed">
              * Tombol check-in guru akan terbuka otomatis <strong>{minutes} menit sebelum JP dimulai</strong>. Jika check-in dilakukan <strong>&gt;{minutes} menit setelah jam JP</strong>, status akan otomatis dicatat sebagai <strong>Terlambat</strong>.
            </p>
          </div>

          {/* Preset Buttons */}
          <div className="space-y-1.5 pt-2 border-t border-outline-variant/40">
            <span className="text-label-xs font-bold text-on-surface-variant uppercase">Pilih Preset Cepat:</span>
            <div className="flex flex-wrap gap-2 pt-1">
              {[5, 10, 15, 20, 30].map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setMinutes(val)}
                  className={`px-3 py-1.5 rounded-lg text-label-xs font-bold transition-all cursor-pointer ${
                    minutes === val
                      ? "bg-primary text-on-primary shadow-sm"
                      : "bg-surface-container border border-outline-variant text-on-surface-variant hover:bg-surface-container-high"
                  }`}
                >
                  {val} Menit
                </button>
              ))}
            </div>
          </div>

          {/* Footer Actions */}
          <div className="pt-4 border-t border-outline-variant flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-outline-variant text-on-surface-variant hover:bg-surface-container rounded-xl text-label-sm font-bold cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 bg-primary text-on-primary rounded-xl text-label-sm font-bold hover:bg-surface-tint active:scale-[0.98] transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              {saving ? (
                <>
                  <span className="animate-spin inline-block w-4 h-4 border-2 border-on-primary border-t-transparent rounded-full"></span>
                  Menyimpan...
                </>
              ) : (
                <>
                  <span className="material-symbols-outlined text-[18px]">save</span>
                  Simpan Pengaturan
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
