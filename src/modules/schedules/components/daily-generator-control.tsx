"use client";

import React, { useState } from "react";
import { generateDailyAssignmentsAction } from "../actions/schedule.action";

export function DailyGeneratorControl() {
  // Default to tomorrow
  const getTomorrowString = () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split("T")[0];
  };

  const [dateString, setDateString] = useState(getTomorrowString());
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    try {
      const res = await generateDailyAssignmentsAction(dateString);
      if (res.success && res.data) {
        const { createdCount, updatedCount, totalProcessed } = res.data;
        setMessage({
          type: "success",
          text: `Daily Assignment berhasil dibuat/diperbarui! Tanggal: ${new Date(dateString).toLocaleDateString("id-ID")}. (Dibuat baru: ${createdCount}, Diperbarui: ${updatedCount}, Total diproses: ${totalProcessed})`,
        });
      } else {
        setMessage({
          type: "error",
          text: res.error || "Gagal men-generate Daily Assignment.",
        });
      }
    } catch (err: unknown) {
      setMessage({
        type: "error",
        text: err instanceof Error ? err.message : "Terjadi kesalahan koneksi server.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-surface-container-lowest p-6 rounded-xl border border-outline-variant shadow-sm space-y-4">
      <div>
        <h3 className="text-title-medium font-bold text-on-surface flex items-center gap-2">
          <span className="material-symbols-outlined text-primary">event_upcoming</span>
          Generator Absensi Harian (Manual)
        </h3>
        <p className="text-body-sm text-on-surface-variant mt-1">
          Sistem otomatis membuat lembar absensi setiap hari. Gunakan fitur ini hanya jika Anda ingin memperbarui absensi hari ini setelah mengubah jadwal rutin, atau ingin menyiapkan lembar absensi tanggal di masa depan secara manual.
        </p>
      </div>

      <form onSubmit={handleGenerate} className="flex flex-col gap-4">
        <div className="w-full">
          <label className="block text-label-sm font-semibold text-on-surface-variant mb-1" htmlFor="target-date">
            Pilih Tanggal Penugasan
          </label>
          <input
            id="target-date"
            type="date"
            required
            value={dateString}
            onChange={(e) => setDateString(e.target.value)}
            className="w-full px-3 py-2 bg-surface-container-lowest border border-outline-variant rounded-lg text-body-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all cursor-pointer"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full px-5 py-2.5 bg-primary text-on-primary rounded-lg text-label-md font-bold hover:bg-surface-tint active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
        >
          {loading ? (
            <>
              <span className="animate-spin inline-block w-4 h-4 border-2 border-on-primary border-t-transparent rounded-full"></span>
              Memproses...
            </>
          ) : (
            <>
              <span className="material-symbols-outlined text-[20px]">sync</span>
              Generate Harian
            </>
          )}
        </button>
      </form>

      {message && (
        <div
          className={`p-4 rounded-lg text-body-sm flex items-start gap-3 border ${
            message.type === "success"
              ? "bg-primary-container/10 border-primary/20 text-primary"
              : "bg-error-container/10 border-error/20 text-error"
          }`}
        >
          <span className="material-symbols-outlined text-[20px] shrink-0">
            {message.type === "success" ? "check_circle" : "error"}
          </span>
          <div>
            <p className="font-semibold">{message.type === "success" ? "Sukses" : "Gagal"}</p>
            <p className="mt-0.5 opacity-90 leading-relaxed">{message.text}</p>
          </div>
        </div>
      )}
    </div>
  );
}
