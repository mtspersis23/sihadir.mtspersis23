"use client";

import React, { useState, useEffect } from "react";
import { teacherCheckInAction } from "../actions/attendance.action";
import { AttendanceStatus } from "@prisma/client";

interface CheckInCardProps {
  dailyAssignmentId: string;
  className: string;
  subjectName: string;
  periodName: string;
  startTime: string;
  onCheckInSuccess: (status: AttendanceStatus, checkInTime: Date) => void;
}

const SCHOOL_LATITUDE = -7.0275815;
const SCHOOL_LONGITUDE = 107.5684617;
const SCHOOL_RADIUS_METERS = 50;

export function CheckInCard({
  dailyAssignmentId,
  className,
  subjectName,
  periodName,
  startTime,
  onCheckInSuccess,
}: CheckInCardProps) {
  const [gpsLoading, setGpsLoading] = useState(false);
  const [coords, setCoords] = useState<{ latitude: number; longitude: number } | null>(null);
  const [distance, setDistance] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [checkingIn, setCheckingIn] = useState(false);

  // Request GPS coordinates on mount
  useEffect(() => {
    requestGps();
  }, [dailyAssignmentId]);

  const requestGps = () => {
    setGpsLoading(true);
    setError("");
    setCoords(null);
    setDistance(null);

    if (!navigator.geolocation) {
      setError("Browser Anda tidak mendukung layanan lokasi GPS.");
      setGpsLoading(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setCoords({ latitude, longitude });
        
        // Calculate distance
        const dist = calculateDistance(latitude, longitude, SCHOOL_LATITUDE, SCHOOL_LONGITUDE);
        setDistance(dist);
        setGpsLoading(false);
      },
      (err) => {
        console.error(err);
        let msg = "Gagal mengambil lokasi GPS Anda.";
        if (err.code === 1) msg = "Izin lokasi ditolak. Harap izinkan akses GPS di pengaturan browser.";
        else if (err.code === 2) msg = "Lokasi GPS tidak tersedia.";
        else if (err.code === 3) msg = "Waktu pengambilan lokasi GPS habis.";
        
        setError(msg);
        setGpsLoading(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handleCheckInSubmit = async () => {
    if (!coords) return;
    setCheckingIn(true);
    setError("");

    try {
      const res = await teacherCheckInAction({
        dailyAssignmentId,
        latitude: coords.latitude,
        longitude: coords.longitude,
      });

      if (res.success && res.data) {
        onCheckInSuccess(res.data.status, new Date(res.data.checkInTime));
      } else {
        setError(res.error || "Gagal melakukan check-in.");
      }
    } catch (err: unknown) {
      setError("Terjadi kesalahan server.");
    } finally {
      setCheckingIn(false);
    }
  };

  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
    const R = 6371e3; // meters
    const phi1 = (lat1 * Math.PI) / 180;
    const phi2 = (lat2 * Math.PI) / 180;
    const deltaPhi = ((lat2 - lat1) * Math.PI) / 180;
    const deltaLambda = ((lon2 - lon1) * Math.PI) / 180;

    const a =
      Math.sin(deltaPhi / 2) * Math.sin(deltaPhi / 2) +
      Math.cos(phi1) * Math.cos(phi2) * Math.sin(deltaLambda / 2) * Math.sin(deltaLambda / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return R * c; // in meters
  };

  const isWithinRadius = distance !== null && distance <= SCHOOL_RADIUS_METERS;

  return (
    <div className="bg-surface-container-lowest p-6 rounded-xl border border-outline-variant shadow-sm max-w-2xl mx-auto space-y-6">
      <div className="text-center">
        <div className="w-16 h-16 rounded-full bg-primary/10 text-primary flex items-center justify-center mx-auto mb-4">
          <span className="material-symbols-outlined text-[36px]">location_on</span>
        </div>
        <h3 className="text-headline-sm font-bold text-on-surface">Check-in Kehadiran Guru</h3>
        <p className="text-body-sm text-on-surface-variant mt-1.5">
          Sesi KBM Kelas <strong className="text-on-surface">{className}</strong> — Mapel <strong className="text-on-surface">{subjectName}</strong> ({periodName})
        </p>
      </div>

      <div className="border-t border-b border-outline-variant/60 py-4 space-y-4">
        {gpsLoading ? (
          <div className="flex flex-col items-center justify-center py-6 gap-3">
            <span className="animate-spin inline-block w-8 h-8 border-4 border-primary border-t-transparent rounded-full"></span>
            <p className="text-body-sm text-on-surface-variant font-medium">Mencari lokasi GPS Anda...</p>
          </div>
        ) : error ? (
          <div className="p-4 bg-error-container/10 border border-error/20 text-error rounded-lg space-y-3">
            <div className="flex items-start gap-2 text-body-sm font-semibold">
              <span className="material-symbols-outlined shrink-0 text-[20px]">error</span>
              <span>{error}</span>
            </div>
            <button
              type="button"
              onClick={requestGps}
              className="px-4 py-2 bg-error text-on-error rounded-lg text-label-sm font-bold hover:bg-error/90 transition-colors cursor-pointer"
            >
              Ulangi Deteksi GPS
            </button>
          </div>
        ) : coords && distance !== null ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-surface-container-low p-4 rounded-lg border border-outline-variant/60 flex flex-col justify-center">
              <p className="text-label-sm font-semibold text-on-surface-variant uppercase">Lokasi Anda</p>
              <p className="text-body-md font-mono mt-1 text-on-surface font-semibold">
                Lat: {coords.latitude.toFixed(6)}
              </p>
              <p className="text-body-md font-mono text-on-surface font-semibold">
                Lng: {coords.longitude.toFixed(6)}
              </p>
            </div>

            <div
              className={`p-4 rounded-lg border flex flex-col justify-center ${
                isWithinRadius
                  ? "bg-primary-container/10 border-primary/20 text-primary"
                  : "bg-error-container/10 border-error/20 text-error"
              }`}
            >
              <p className="text-label-sm font-semibold uppercase opacity-80">Jarak ke Sekolah</p>
              <p className="text-headline-medium font-bold mt-1">
                {Math.round(distance)} meter
              </p>
              <p className="text-[11px] font-semibold mt-1">
                {isWithinRadius
                  ? `✔️ Berada dalam radius toleransi (${SCHOOL_RADIUS_METERS}m)`
                  : `❌ Di luar radius toleransi (${SCHOOL_RADIUS_METERS}m)`}
              </p>
            </div>
          </div>
        ) : null}
      </div>

      <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
        <button
          type="button"
          disabled={gpsLoading || checkingIn}
          onClick={requestGps}
          className="px-5 py-2.5 border border-outline-variant text-on-surface font-bold text-label-md rounded-lg hover:bg-surface-container transition-colors cursor-pointer flex items-center justify-center gap-2"
        >
          <span className="material-symbols-outlined text-[20px]">my_location</span>
          Refresh GPS
        </button>

        <button
          type="button"
          disabled={gpsLoading || checkingIn || !coords || !isWithinRadius}
          onClick={handleCheckInSubmit}
          className="px-6 py-2.5 bg-primary text-on-primary font-bold text-label-md rounded-lg hover:bg-surface-tint active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
        >
          {checkingIn ? (
            <>
              <span className="animate-spin inline-block w-4 h-4 border-2 border-on-primary border-t-transparent rounded-full"></span>
              Menyimpan Check-in...
            </>
          ) : (
            <>
              <span className="material-symbols-outlined text-[20px]">login</span>
              Check-in Sekarang
            </>
          )}
        </button>
      </div>
    </div>
  );
}
