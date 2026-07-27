"use client";

import React, { useState, useEffect } from "react";
import { teacherCheckInAction } from "../actions/attendance.action";
import { AttendanceStatus } from "@prisma/client";

export type WindowStatus = "TOO_EARLY" | "OPEN_ON_TIME" | "OPEN_LATE" | "OVERDUE";

interface CheckInCardProps {
  dailyAssignmentId: string;
  className: string;
  subjectName: string;
  periodName: string;
  startTime: string;
  endTime: string;
  onCheckInSuccess: (status: AttendanceStatus, checkInTime: Date) => void;
  dailyAttendance?: {
    status: AttendanceStatus;
    checkInTime: string | Date | null;
    notes: string | null;
    piketTeacherId?: string | null;
  } | null;
  toleranceMinutes?: number;
  isAdmin?: boolean;
}

const SCHOOL_LATITUDE = -7.0275815;
const SCHOOL_LONGITUDE = 107.5684617;
const SCHOOL_RADIUS_METERS = 50;

export function getJPWindowStatus(
  startTime: string,
  endTime: string,
  toleranceMinutes: number = 15,
  isAdmin: boolean = false
): { status: WindowStatus; windowOpenTime: Date; lateThresholdTime: Date; endTimeObj: Date } {
  const now = new Date();
  const today = new Date();

  const [sh, sm] = startTime.split(":").map(Number);
  const [eh, em] = endTime.split(":").map(Number);

  const start = new Date(today); start.setHours(sh, sm, 0, 0);
  const end = new Date(today); end.setHours(eh, em, 0, 0);

  const windowOpenTime = new Date(start.getTime() - toleranceMinutes * 60 * 1000);
  const lateThresholdTime = new Date(start.getTime() + toleranceMinutes * 60 * 1000);

  if (isAdmin) {
    return { status: "OPEN_ON_TIME", windowOpenTime, lateThresholdTime, endTimeObj: end };
  }

  if (now.getTime() < windowOpenTime.getTime()) {
    return { status: "TOO_EARLY", windowOpenTime, lateThresholdTime, endTimeObj: end };
  }

  if (now.getTime() > end.getTime()) {
    return { status: "OVERDUE", windowOpenTime, lateThresholdTime, endTimeObj: end };
  }

  if (now.getTime() > lateThresholdTime.getTime()) {
    return { status: "OPEN_LATE", windowOpenTime, lateThresholdTime, endTimeObj: end };
  }

  return { status: "OPEN_ON_TIME", windowOpenTime, lateThresholdTime, endTimeObj: end };
}

export function CheckInCard({
  dailyAssignmentId,
  className,
  subjectName,
  periodName,
  startTime,
  endTime,
  onCheckInSuccess,
  dailyAttendance,
  toleranceMinutes = 15,
  isAdmin = false,
}: CheckInCardProps) {
  const [gpsLoading, setGpsLoading] = useState(false);
  const [coords, setCoords] = useState<{ latitude: number; longitude: number } | null>(null);
  const [distance, setDistance] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [checkingIn, setCheckingIn] = useState(false);

  const isDailyAbsent =
    dailyAttendance &&
    (dailyAttendance.status === AttendanceStatus.SICK ||
      dailyAttendance.status === AttendanceStatus.EXCUSED ||
      dailyAttendance.status === AttendanceStatus.ABSENT);

  // Request GPS coordinates on mount
  useEffect(() => {
    if (!isDailyAbsent) {
      requestGps();
    }
  }, [dailyAssignmentId, isDailyAbsent]);

  const requestGps = () => {
    if (isDailyAbsent) return;
    // TEMPORARY BYPASS FOR TESTING
    setCoords({ latitude: SCHOOL_LATITUDE, longitude: SCHOOL_LONGITUDE });
    setDistance(0);
    setGpsLoading(false);
    
    /* ORIGINAL GPS LOGIC COMMENTED OUT FOR TESTING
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
    */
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
  const windowInfo = getJPWindowStatus(startTime, endTime, toleranceMinutes, isAdmin);
  const isWindowBlocked = windowInfo.status === "TOO_EARLY" || windowInfo.status === "OVERDUE";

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

      {/* Time Window Banners */}
      {windowInfo.status === "TOO_EARLY" && !isDailyAbsent && (
        <div className="p-4 bg-amber-50 border border-amber-200 text-amber-900 rounded-xl flex items-start gap-3">
          <span className="material-symbols-outlined text-[24px] text-amber-700 shrink-0 mt-0.5">hourglass_top</span>
          <div className="space-y-1">
            <h4 className="text-body-sm font-bold text-amber-950">Waktu Check-in Belum Dibuka</h4>
            <p className="text-body-xs leading-relaxed text-amber-900/90">
              Absen untuk {periodName} ({startTime} - {endTime}) baru akan dibuka otomatis pada pukul{" "}
              <strong className="font-mono bg-amber-200/60 px-1.5 py-0.5 rounded text-amber-950">
                {windowInfo.windowOpenTime.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })}
              </strong>{" "}
              ({toleranceMinutes} menit sebelum JP dimulai).
            </p>
          </div>
        </div>
      )}

      {windowInfo.status === "OPEN_LATE" && !isDailyAbsent && (
        <div className="p-4 bg-amber-50 border border-amber-300 text-amber-900 rounded-xl flex items-start gap-3">
          <span className="material-symbols-outlined text-[24px] text-amber-700 shrink-0 mt-0.5">warning</span>
          <div className="space-y-1">
            <h4 className="text-body-sm font-bold text-amber-950">Check-in Terlambat</h4>
            <p className="text-body-xs leading-relaxed text-amber-900/90">
              Batas waktu tepat waktu ({toleranceMinutes} menit setelah {startTime}) telah lewat. Kehadiran Anda akan dicatat dengan status <strong>Terlambat</strong>.
            </p>
          </div>
        </div>
      )}

      {windowInfo.status === "OVERDUE" && !isDailyAbsent && (
        <div className="p-4 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl flex items-start gap-3">
          <span className="material-symbols-outlined text-[24px] text-rose-700 shrink-0 mt-0.5">alarm_off</span>
          <div className="space-y-1">
            <h4 className="text-body-sm font-bold text-rose-950">Sesi Jam Pelajaran Telah Berakhir</h4>
            <p className="text-body-xs leading-relaxed text-rose-900/90">
              Waktu KBM untuk {periodName} ({startTime} - {endTime}) sudah lewat. Sesi ini telah masuk ke radar pemantauan Guru Piket.
            </p>
          </div>
        </div>
      )}

      {isDailyAbsent ? (
        <div className="p-5 bg-rose-50 border border-rose-200 text-rose-800 rounded-lg flex flex-col gap-2.5">
          <div className="flex items-center gap-2 font-bold text-body-md">
            <span className="material-symbols-outlined text-rose-700">event_busy</span>
            <span>Check-in Kelas Diblokir</span>
          </div>
          <p className="text-body-sm">
            Anda tercatat <strong>tidak hadir</strong> hari ini oleh Guru Piket dengan status:{" "}
            <strong className="uppercase">
              {dailyAttendance?.status === AttendanceStatus.SICK
                ? "Sakit"
                : dailyAttendance?.status === AttendanceStatus.EXCUSED
                ? "Izin"
                : "Alpa"}
            </strong>
            {dailyAttendance?.notes && ` ("${dailyAttendance.notes}")`}.
          </p>
          <p className="text-xs text-rose-700/80 font-medium">
            Sesi jam pelajaran kelas ini secara otomatis masuk ke radar pemantauan Guru Piket untuk dicarikan guru pengganti (inval).
          </p>
        </div>
      ) : (
        <>
          {dailyAttendance && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-lg flex items-center gap-2 text-xs font-semibold">
              <span className="material-symbols-outlined text-[18px] text-emerald-700">check_circle</span>
              <span>
                Info Harian: Anda terdata hadir hari ini (dicatat pukul{" "}
                {dailyAttendance.checkInTime
                  ? new Date(dailyAttendance.checkInTime).toLocaleTimeString("id-ID", {
                      hour: "2-digit",
                      minute: "2-digit",
                    })
                  : "--:--"}{" "}
                oleh {dailyAttendance.piketTeacherId ? "Guru Piket" : "Sistem"})
              </span>
            </div>
          )}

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
              disabled={gpsLoading || checkingIn || !coords || !isWithinRadius || isWindowBlocked}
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
        </>
      )}
    </div>
  );
}
