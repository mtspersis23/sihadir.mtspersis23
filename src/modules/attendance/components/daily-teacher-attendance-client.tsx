"use client";

import React, { useState, useTransition } from "react";
import { AttendanceStatus } from "@prisma/client";
import { recordDailyTeacherAttendanceAction } from "../actions/daily-teacher-attendance.action";
import { useRouter } from "next/navigation";

interface TeacherData {
  id: string;
  name: string;
  nip: string | null;
}

interface AttendanceData {
  id: string;
  status: AttendanceStatus;
  checkInTime: string | null;
  notes: string | null;
  piketTeacher?: { name: string } | null;
}

interface TeacherAttendanceRow {
  teacher: TeacherData;
  attendance: AttendanceData | null;
}

interface DailyTeacherAttendanceClientProps {
  initialList: TeacherAttendanceRow[];
  currentDateString: string;
  currentUserTeacherId?: string | null;
  isPiketExempt?: boolean;
  holidayInfo?: { title: string; eventType: string; description: string | null } | null;
  currentUserRole?: string;
}

export function DailyTeacherAttendanceClient({
  initialList,
  currentDateString,
  currentUserTeacherId = null,
  isPiketExempt = false,
  holidayInfo = null,
  currentUserRole = "TEACHER",
}: DailyTeacherAttendanceClientProps) {
  const [list, setList] = useState<TeacherAttendanceRow[]>(initialList);
  const [dateFilter, setDateFilter] = useState(currentDateString);
  const [selectedTeacherId, setSelectedTeacherId] = useState<string | null>(null);
  const [tempNotes, setTempNotes] = useState("");
  const [statusToSet, setStatusToSet] = useState<AttendanceStatus | null>(null);
  const [showNotesModal, setShowNotesModal] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [errorMsg, setErrorMsg] = useState("");
  const router = useRouter();
  const isReadOnly = currentUserRole !== "ADMIN" && currentUserRole !== "STAFF";

  // Enforce check-in logic for non-exempt piket users on today's date
  const todayStr = new Date().toLocaleDateString("en-CA");
  const isViewingToday = dateFilter === todayStr;

  // Full holiday block — all inputs disabled
  const isHoliday = holidayInfo !== null;

  const isGateActive =
    !isHoliday &&
    !isPiketExempt &&
    isViewingToday &&
    currentUserTeacherId !== null &&
    (() => {
      const myRow = list.find((r) => r.teacher.id === currentUserTeacherId);
      const myStatus = myRow?.attendance?.status;
      return myStatus !== AttendanceStatus.PRESENT && myStatus !== AttendanceStatus.LATE;
    })();

  // Stats calculation
  const total = list.length;
  const present = list.filter((r) => r.attendance?.status === AttendanceStatus.PRESENT || r.attendance?.status === AttendanceStatus.LATE).length;
  const sick = list.filter((r) => r.attendance?.status === AttendanceStatus.SICK).length;
  const excused = list.filter((r) => r.attendance?.status === AttendanceStatus.EXCUSED).length;
  const absent = list.filter((r) => r.attendance?.status === AttendanceStatus.ABSENT).length;
  const unrecorded = total - (present + sick + excused + absent);

  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newDate = e.target.value;
    setDateFilter(newDate);
    router.push(`/dashboard/piket/absen-guru?date=${newDate}`);
  };

  const initiateRecord = (teacherId: string, status: AttendanceStatus) => {
    if (status === AttendanceStatus.SICK || status === AttendanceStatus.EXCUSED) {
      setSelectedTeacherId(teacherId);
      setStatusToSet(status);
      setTempNotes("");
      setShowNotesModal(true);
    } else {
      submitAttendance(teacherId, status, null);
    }
  };

  const submitAttendance = async (
    teacherId: string,
    status: AttendanceStatus,
    notes: string | null
  ) => {
    setErrorMsg("");
    startTransition(async () => {
      const res = await recordDailyTeacherAttendanceAction({
        teacherId,
        status,
        notes,
        dateString: dateFilter,
      });

      if (res.success && res.data) {
        // Update local list
        setList((prev) =>
          prev.map((row) => {
            if (row.teacher.id === teacherId) {
              return {
                ...row,
                attendance: res.data as AttendanceData,
              };
            }
            return row;
          })
        );
        setShowNotesModal(false);
      } else {
        setErrorMsg(res.error || "Gagal mencatat kehadiran guru.");
      }
    });
  };

  const handleModalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedTeacherId && statusToSet) {
      submitAttendance(selectedTeacherId, statusToSet, tempNotes || null);
    }
  };

  const getStatusBadge = (status: AttendanceStatus | undefined) => {
    if (!status) return <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-surface-container text-on-surface-variant">Belum Absen</span>;
    switch (status) {
      case AttendanceStatus.PRESENT:
        return <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-emerald-100 text-emerald-800">Hadir</span>;
      case AttendanceStatus.LATE:
        return <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-amber-100 text-amber-800">Terlambat</span>;
      case AttendanceStatus.SICK:
        return <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-yellow-100 text-yellow-800">Sakit</span>;
      case AttendanceStatus.EXCUSED:
        return <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-sky-100 text-sky-800">Izin</span>;
      case AttendanceStatus.ABSENT:
        return <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-rose-100 text-rose-800">Alpa</span>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header and Filter */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-surface-container-lowest p-6 rounded-xl border border-outline-variant shadow-sm">
        <div>
          <h2 className="text-headline-md font-bold text-on-surface">Absensi Harian Asatidz (Guru)</h2>
          <p className="text-body-sm text-on-surface-variant mt-1">
            Catat dan pantau kehadiran harian guru madrasah hari ini.
          </p>
        </div>
        <div className="flex items-center gap-3 w-full md:w-auto">
          <label className="text-label-sm font-bold text-on-surface-variant uppercase shrink-0">Pilih Tanggal:</label>
          <input
            type="date"
            value={dateFilter}
            onChange={handleDateChange}
            className="w-full md:w-auto px-4 py-2 bg-surface-container border border-outline-variant rounded-lg text-body-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
        </div>
      </div>

      {errorMsg && (
        <div className="p-4 bg-error-container/10 border border-error/20 text-error rounded-lg flex items-center gap-2">
          <span className="material-symbols-outlined">error</span>
          <span className="text-body-sm font-semibold">{errorMsg}</span>
        </div>
      )}

      {/* Holiday Block Banner */}
      {isHoliday && (
        <div className="p-5 bg-error-container/15 border border-error/30 text-error rounded-xl flex items-start gap-3 shadow-sm">
          <span className="material-symbols-outlined text-[28px] shrink-0 mt-0.5">event_busy</span>
          <div>
            <p className="font-bold text-label-lg">KBM Libur — Absensi Ditangguhkan</p>
            <p className="text-body-sm mt-0.5 font-semibold">{holidayInfo!.title}</p>
            {holidayInfo!.description && (
              <p className="text-body-xs mt-1 opacity-80">{holidayInfo!.description}</p>
            )}
            <p className="text-body-xs mt-2 opacity-70">
              Tidak ada kegiatan KBM pada tanggal ini. Input absensi guru dinonaktifkan.
            </p>
          </div>
        </div>
      )}

      {isGateActive && (
        <div className="p-4 bg-amber-50 border border-amber-200 text-amber-900 rounded-xl flex items-center gap-3 shadow-sm font-semibold animate-pulse">
          <span className="material-symbols-outlined text-amber-600">lock</span>
          <span>Akses Terkunci: Anda belum menandai kehadiran diri Anda sendiri hari ini. Silakan cari nama Anda di bawah dan tandai "Hadir" terlebih dahulu.</span>
        </div>
      )}

      {isReadOnly && (
        <div className="p-4 bg-amber-50 border border-amber-200 text-amber-950 rounded-xl flex items-center gap-3 shadow-sm font-semibold">
          <span className="material-symbols-outlined text-amber-600">info</span>
          <span>Mode Lihat (Hanya Guru Piket & Admin yang Dapat Mengisi / Mengubah Absensi Harian Guru)</span>
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <div className="bg-surface-container-lowest p-4 rounded-xl border border-outline-variant/60 shadow-sm text-center">
          <p className="text-label-sm text-on-surface-variant font-semibold uppercase">Total Guru</p>
          <h3 className="text-display-sm font-bold text-on-surface mt-1">{total}</h3>
        </div>
        <div className="bg-surface-container-lowest p-4 rounded-xl border border-outline-variant/60 shadow-sm text-center">
          <p className="text-label-sm text-emerald-800 font-semibold uppercase">Hadir</p>
          <h3 className="text-display-sm font-bold text-emerald-600 mt-1">{present}</h3>
        </div>
        <div className="bg-surface-container-lowest p-4 rounded-xl border border-outline-variant/60 shadow-sm text-center">
          <p className="text-label-sm text-yellow-800 font-semibold uppercase">Sakit</p>
          <h3 className="text-display-sm font-bold text-yellow-600 mt-1">{sick}</h3>
        </div>
        <div className="bg-surface-container-lowest p-4 rounded-xl border border-outline-variant/60 shadow-sm text-center">
          <p className="text-label-sm text-sky-800 font-semibold uppercase">Izin</p>
          <h3 className="text-display-sm font-bold text-sky-600 mt-1">{excused}</h3>
        </div>
        <div className="bg-surface-container-lowest p-4 rounded-xl border border-outline-variant/60 shadow-sm text-center">
          <p className="text-label-sm text-rose-800 font-semibold uppercase">Alpa / Absen</p>
          <h3 className="text-display-sm font-bold text-rose-600 mt-1">{absent}</h3>
        </div>
      </div>

      {/* Main Table */}
      <div className="bg-surface-container-lowest rounded-xl border border-outline-variant shadow-sm overflow-hidden">
        <div className="p-4 border-b border-outline-variant bg-surface-container-low flex justify-between items-center">
          <span className="text-label-md font-bold text-on-surface">Daftar Guru Kehadiran Hari Ini</span>
          {unrecorded > 0 && (
            <span className="text-xs bg-amber-50 text-amber-800 border border-amber-200 px-2 py-1 rounded font-medium">
              Tersisa {unrecorded} guru belum diabsen
            </span>
          )}
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[700px]">
            <thead>
              <tr className="border-b border-surface-variant bg-surface-container-low/40 text-label-sm font-bold text-on-surface-variant uppercase">
                <th className="py-4 px-6">Guru</th>
                <th className="py-4 px-6 text-center">Status</th>
                <th className="py-4 px-6">Info Kehadiran</th>
                <th className="py-4 px-6 text-center">Aksi Cepat</th>
              </tr>
            </thead>
            <tbody>
              {list.map((row) => {
                const currentStatus = row.attendance?.status;
                return (
                  <tr
                    key={row.teacher.id}
                    className="border-b border-outline-variant/40 hover:bg-surface-container-low/30 transition-colors"
                  >
                    <td className="py-4 px-6">
                      <div className="font-semibold text-on-surface text-body-md">{row.teacher.name}</div>
                      {row.teacher.nip && (
                        <div className="text-xs text-on-surface-variant font-medium mt-0.5">NIP: {row.teacher.nip}</div>
                      )}
                    </td>
                    <td className="py-4 px-6 text-center">
                      {getStatusBadge(currentStatus)}
                    </td>
                    <td className="py-4 px-6">
                      {row.attendance ? (
                        <div className="text-body-sm space-y-0.5">
                          {row.attendance.checkInTime && (
                            <div className="text-on-surface-variant">
                              Jam: <span className="font-semibold">{new Date(row.attendance.checkInTime).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })}</span>
                            </div>
                          )}
                          {row.attendance.notes && (
                            <div className="text-xs text-on-surface-variant italic font-medium">
                              Ket: "{row.attendance.notes}"
                            </div>
                          )}
                          {row.attendance.piketTeacher && (
                            <div className="text-[10px] text-outline">
                              Dicatat oleh: {row.attendance.piketTeacher.name}
                            </div>
                          )}
                        </div>
                      ) : (
                        <span className="text-xs text-outline italic">Tidak ada catatan</span>
                      )}
                    </td>
                    <td className="py-4 px-6 text-center">
                      {isReadOnly ? (
                        <span className="text-xs text-on-surface-variant/60 italic font-semibold">Mode Lihat</span>
                      ) : (
                        <div className="flex items-center justify-center gap-2">
                          <button
                            disabled={isPending || isHoliday || currentStatus === AttendanceStatus.PRESENT || (isGateActive && row.teacher.id !== currentUserTeacherId)}
                            onClick={() => initiateRecord(row.teacher.id, AttendanceStatus.PRESENT)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all border cursor-pointer ${
                              currentStatus === AttendanceStatus.PRESENT
                                ? "bg-emerald-50 border-emerald-200 text-emerald-800 opacity-60"
                                : isHoliday
                                ? "bg-surface-container border-outline-variant/30 text-on-surface-variant opacity-40 cursor-not-allowed"
                                : "bg-emerald-600 hover:bg-emerald-700 text-white border-transparent shadow-sm"
                            }`}
                          >
                            Hadir
                          </button>
                          <button
                            disabled={isPending || isHoliday || currentStatus === AttendanceStatus.SICK || (isGateActive && row.teacher.id !== currentUserTeacherId)}
                            onClick={() => initiateRecord(row.teacher.id, AttendanceStatus.SICK)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all border cursor-pointer ${
                              currentStatus === AttendanceStatus.SICK
                                ? "bg-yellow-50 border-yellow-200 text-yellow-800 opacity-60"
                                : isHoliday
                                ? "bg-surface-container border-outline-variant/30 text-on-surface-variant opacity-40 cursor-not-allowed"
                                : "bg-yellow-600 hover:bg-yellow-700 text-white border-transparent shadow-sm"
                            }`}
                          >
                            Sakit
                          </button>
                          <button
                            disabled={isPending || isHoliday || currentStatus === AttendanceStatus.EXCUSED || (isGateActive && row.teacher.id !== currentUserTeacherId)}
                            onClick={() => initiateRecord(row.teacher.id, AttendanceStatus.EXCUSED)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all border cursor-pointer ${
                              currentStatus === AttendanceStatus.EXCUSED
                                ? "bg-sky-50 border-sky-200 text-sky-800 opacity-60"
                                : isHoliday
                                ? "bg-surface-container border-outline-variant/30 text-on-surface-variant opacity-40 cursor-not-allowed"
                                : "bg-sky-600 hover:bg-sky-700 text-white border-transparent shadow-sm"
                            }`}
                          >
                            Izin
                          </button>
                          <button
                            disabled={isPending || isHoliday || currentStatus === AttendanceStatus.ABSENT || (isGateActive && row.teacher.id !== currentUserTeacherId)}
                            onClick={() => initiateRecord(row.teacher.id, AttendanceStatus.ABSENT)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all border cursor-pointer ${
                              currentStatus === AttendanceStatus.ABSENT
                                ? "bg-rose-50 border-rose-200 text-rose-800 opacity-60"
                                : isHoliday
                                ? "bg-surface-container border-outline-variant/30 text-on-surface-variant opacity-40 cursor-not-allowed"
                                : "bg-rose-600 hover:bg-rose-700 text-white border-transparent shadow-sm"
                            }`}
                          >
                            Alpa
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Notes modal for Sick/Excused */}
      {showNotesModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-surface-container-lowest border border-outline-variant p-6 rounded-xl shadow-2xl max-w-md w-full space-y-4">
            <h3 className="text-headline-sm font-bold text-on-surface">
              Catatan Keterangan ({statusToSet === AttendanceStatus.SICK ? "Sakit" : "Izin"})
            </h3>
            <form onSubmit={handleModalSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-label-sm font-semibold text-on-surface-variant">Tulis Keterangan / Alasan:</label>
                <textarea
                  required
                  placeholder={statusToSet === AttendanceStatus.SICK ? "Contoh: Sakit demam, istirahat di rumah" : "Contoh: Ada keperluan mendesak di luar"}
                  value={tempNotes}
                  onChange={(e) => setTempNotes(e.target.value)}
                  className="w-full p-3 border border-outline-variant rounded-lg text-body-sm focus:outline-none focus:ring-2 focus:ring-primary/20 h-24 resize-none"
                />
              </div>
              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowNotesModal(false)}
                  className="px-4 py-2 border border-outline-variant text-on-surface-variant hover:bg-surface-container rounded-lg text-label-sm font-bold cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="px-4 py-2 bg-primary text-on-primary hover:bg-surface-tint rounded-lg text-label-sm font-bold cursor-pointer flex items-center gap-1.5"
                >
                  {isPending ? "Menyimpan..." : "Simpan Kehadiran"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
