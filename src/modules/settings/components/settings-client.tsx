"use client";

import { useState } from "react";
import { SchoolSettings } from "@prisma/client";
import { updateSettingsAction } from "../actions/settings.action";

interface SettingsClientProps {
  initialSettings: SchoolSettings;
}

export function SettingsClient({ initialSettings }: SettingsClientProps) {
  const [schoolName, setSchoolName] = useState(initialSettings.schoolName);
  const [principalName, setPrincipalName] = useState(initialSettings.principalName ?? "");
  const [address, setAddress] = useState(initialSettings.address ?? "");
  const [latitude, setLatitude] = useState(
    initialSettings.latitude !== null && initialSettings.latitude !== undefined
      ? String(initialSettings.latitude)
      : ""
  );
  const [longitude, setLongitude] = useState(
    initialSettings.longitude !== null && initialSettings.longitude !== undefined
      ? String(initialSettings.longitude)
      : ""
  );
  const [gpsRadius, setGpsRadius] = useState(String(initialSettings.gpsRadius));

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setIsLoading(true);

    const input = {
      schoolName,
      principalName: principalName === "" ? null : principalName,
      address: address === "" ? null : address,
      latitude: latitude === "" ? null : Number(latitude),
      longitude: longitude === "" ? null : Number(longitude),
      gpsRadius: Number(gpsRadius),
    };

    const res = await updateSettingsAction(input);
    setIsLoading(false);

    if (res.success) {
      setSuccess("Pengaturan sekolah berhasil diperbarui!");
    } else {
      setError(res.error || "Gagal memperbarui pengaturan.");
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-headline-md font-headline-md font-bold text-on-surface">Pengaturan Madrasah</h2>
        <p className="text-body-sm font-body-sm text-on-surface-variant mt-1">
          Konfigurasi profil sekolah, nama kepala madrasah, dan parameter absensi GPS.
        </p>
      </div>

      {success && (
        <div className="p-4 rounded-xl border text-body-sm flex items-center gap-2 bg-[#ECFDF5] border-[#D1FAE5] text-[#065F46] animate-fade-in">
          <span className="material-symbols-outlined text-[20px]">check_circle</span>
          <span>{success}</span>
        </div>
      )}

      {error && (
        <div className="p-4 rounded-xl border text-body-sm flex items-center gap-2 bg-error-container border-error text-on-error-container animate-fade-in">
          <span className="material-symbols-outlined text-[20px]">error</span>
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Left Card: School Profile */}
        <div className="md:col-span-2 bg-surface-container-lowest p-6 rounded-xl border border-outline-variant shadow-sm space-y-4">
          <h3 className="text-title-sm font-bold text-on-surface border-b border-outline-variant pb-3 flex items-center gap-2">
            <span className="material-symbols-outlined text-primary text-[20px]">domain</span>
            Profil Madrasah
          </h3>

          <div className="space-y-1.5">
            <label className="text-label-md font-medium text-on-surface-variant">
              Nama Madrasah / Sekolah <span className="text-error">*</span>
            </label>
            <input
              type="text"
              value={schoolName}
              onChange={(e) => setSchoolName(e.target.value)}
              className="w-full px-4 py-2 bg-surface-container-lowest border border-outline-variant rounded-lg text-body-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
              required
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-label-md font-medium text-on-surface-variant">
              Nama Kepala Madrasah <span className="opacity-60">(opsional)</span>
            </label>
            <input
              type="text"
              value={principalName}
              onChange={(e) => setPrincipalName(e.target.value)}
              placeholder="e.g. KH. Abdul Qodir, M.Ag"
              className="w-full px-4 py-2 bg-surface-container-lowest border border-outline-variant rounded-lg text-body-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
            />
            <p className="text-[11px] text-on-surface-variant/70">
              Nama ini akan ditampilkan pada kop surat/tanda tangan dokumen rekap absensi.
            </p>
          </div>

          <div className="space-y-1.5">
            <label className="text-label-md font-medium text-on-surface-variant">
              Alamat Madrasah <span className="opacity-60">(opsional)</span>
            </label>
            <textarea
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              rows={3}
              placeholder="Alamat lengkap sekolah..."
              className="w-full px-4 py-2 bg-surface-container-lowest border border-outline-variant rounded-lg text-body-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all resize-none"
            />
          </div>
        </div>

        {/* Right Card: GPS Location Parameters */}
        <div className="bg-surface-container-lowest p-6 rounded-xl border border-outline-variant shadow-sm space-y-4 flex flex-col">
          <h3 className="text-title-sm font-bold text-on-surface border-b border-outline-variant pb-3 flex items-center gap-2">
            <span className="material-symbols-outlined text-primary text-[20px]">location_on</span>
            Pengaturan Absensi GPS
          </h3>

          <div className="p-3 bg-primary/[0.04] border border-primary/10 rounded-lg text-label-sm text-primary flex items-start gap-2">
            <span className="material-symbols-outlined text-[18px] shrink-0 mt-0.5">info</span>
            <span>
              <strong>Note:</strong> Fitur GPS absensi sedang direncanakan. Koordinat dapat disimpan sekarang, namun pembatasan lokasi belum diterapkan ketat.
            </span>
          </div>

          <div className="space-y-1.5">
            <label className="text-label-md font-medium text-on-surface-variant">Latitude Koordinat</label>
            <input
              type="text"
              value={latitude}
              onChange={(e) => setLatitude(e.target.value)}
              placeholder="e.g. -6.917464"
              className="w-full px-4 py-2 bg-surface-container-lowest border border-outline-variant rounded-lg text-body-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-label-md font-medium text-on-surface-variant">Longitude Koordinat</label>
            <input
              type="text"
              value={longitude}
              onChange={(e) => setLongitude(e.target.value)}
              placeholder="e.g. 107.619123"
              className="w-full px-4 py-2 bg-surface-container-lowest border border-outline-variant rounded-lg text-body-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-label-md font-medium text-on-surface-variant">
              Radius Toleransi Absen (Meter)
            </label>
            <input
              type="number"
              value={gpsRadius}
              onChange={(e) => setGpsRadius(e.target.value)}
              min={10}
              max={1000}
              className="w-full px-4 py-2 bg-surface-container-lowest border border-outline-variant rounded-lg text-body-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
              required
            />
            <p className="text-[11px] text-on-surface-variant/70">
              Jarak maksimum guru dari pusat koordinat untuk bisa check-in.
            </p>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            onClick={handleSubmit}
            className="w-full mt-auto py-2.5 bg-primary text-on-primary rounded-lg text-body-sm font-bold hover:bg-primary/90 transition-all disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer shadow-sm"
          >
            {isLoading && (
              <span className="material-symbols-outlined text-[18px] animate-spin">progress_activity</span>
            )}
            Simpan Pengaturan
          </button>
        </div>
      </form>
    </div>
  );
}
