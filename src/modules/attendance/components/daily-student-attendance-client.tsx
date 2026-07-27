"use client";

import React, { useState, useEffect } from "react";
import { StudentAttendanceStatus } from "@prisma/client";
import { getDailyStudentAttendanceAction, saveDailyStudentAttendanceAction } from "../actions/daily-student-attendance.action";

interface SimpleClass {
  id: string;
  name: string;
}

interface StudentRecord {
  student: {
    id: string;
    name: string;
    nis: string | null;
  };
  attendance: {
    id: string;
    status: StudentAttendanceStatus;
    notes: string | null;
  } | null;
}

interface DailyStudentAttendanceClientProps {
  classes: SimpleClass[];
  initialDateString: string;
  currentUserRole?: string;
}

export function DailyStudentAttendanceClient({
  classes,
  initialDateString,
  currentUserRole = "TEACHER",
}: DailyStudentAttendanceClientProps) {
  const [selectedClassId, setSelectedClassId] = useState<string>("");
  const [dateFilter, setDateFilter] = useState<string>(initialDateString);
  const [studentsList, setStudentsList] = useState<StudentRecord[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [saving, setSaving] = useState<boolean>(false);
  const [error, setError] = useState<string>("");
  const [success, setSuccess] = useState<string>("");
  const isReadOnly = currentUserRole !== "ADMIN" && currentUserRole !== "STAFF";

  // Map of local attendance state changes
  // Key: studentId, Value: { status, notes }
  const [attendanceState, setAttendanceState] = useState<Record<string, { status: StudentAttendanceStatus; notes: string }>>({});

  useEffect(() => {
    if (selectedClassId) {
      loadStudentsAttendance();
    } else {
      setStudentsList([]);
      setAttendanceState({});
    }
    setSuccess("");
    setError("");
  }, [selectedClassId, dateFilter]);

  const loadStudentsAttendance = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await getDailyStudentAttendanceAction(selectedClassId, dateFilter);
      if (res.success && res.data) {
        const data: StudentRecord[] = res.data;
        setStudentsList(data);

        // Populate initial state: default to PRESENT unless there's an existing record in database
        const initialState: Record<string, { status: StudentAttendanceStatus; notes: string }> = {};
        data.forEach((item) => {
          initialState[item.student.id] = {
            status: item.attendance?.status || StudentAttendanceStatus.PRESENT,
            notes: item.attendance?.notes || "",
          };
        });
        setAttendanceState(initialState);
      } else {
        setError(res.error || "Gagal mengambil data siswa.");
      }
    } catch (err) {
      setError("Terjadi kesalahan saat memuat data.");
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = (studentId: string, status: StudentAttendanceStatus) => {
    setAttendanceState((prev) => ({
      ...prev,
      [studentId]: {
        ...prev[studentId],
        status,
      },
    }));
    setSuccess("");
  };

  const handleNotesChange = (studentId: string, notes: string) => {
    setAttendanceState((prev) => ({
      ...prev,
      [studentId]: {
        ...prev[studentId],
        notes,
      },
    }));
    setSuccess("");
  };

  const handleSave = async () => {
    if (!selectedClassId) return;

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const recordsToSave = Object.entries(attendanceState).map(([studentId, data]) => ({
        studentId,
        status: data.status,
        notes: data.notes || null,
      }));

      const res = await saveDailyStudentAttendanceAction({
        classId: selectedClassId,
        dateString: dateFilter,
        records: recordsToSave,
      });

      if (res.success) {
        setSuccess("Absensi harian siswa berhasil disimpan dan disinkronkan ke seluruh jam pelajaran hari ini!");
        // Reload data to reflect state from DB
        loadStudentsAttendance();
      } else {
        setError(res.error || "Gagal menyimpan absensi.");
      }
    } catch (err) {
      setError("Terjadi kesalahan saat menghubungi server.");
    } finally {
      setSaving(false);
    }
  };

  const getStats = () => {
    const values = Object.values(attendanceState);
    const total = values.length;
    const hadir = values.filter((v) => v.status === StudentAttendanceStatus.PRESENT).length;
    const sakit = values.filter((v) => v.status === StudentAttendanceStatus.SICK).length;
    const izin = values.filter((v) => v.status === StudentAttendanceStatus.EXCUSED).length;
    const alpa = values.filter((v) => v.status === StudentAttendanceStatus.ABSENT).length;
    return { total, hadir, sakit, izin, alpa };
  };

  const stats = getStats();
  const selectedClassName = classes.find((c) => c.id === selectedClassId)?.name || "";

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header and Filter Selection */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-surface-container-lowest p-6 rounded-xl border border-outline-variant shadow-sm">
        <div>
          <h2 className="text-headline-md font-bold text-on-surface">Absen Siswa Harian (Induk)</h2>
          <p className="text-body-sm text-on-surface-variant mt-1">
            Input laporan tidak hadir santri dari sekretaris kelas untuk disinkronkan ke semua jam pelajaran hari ini.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-4 w-full md:w-auto">
          {/* Date Selector */}
          <div className="flex items-center gap-2.5 w-full sm:w-auto">
            <label className="text-label-sm font-bold text-on-surface-variant uppercase tracking-wider shrink-0">Tanggal:</label>
            <input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="w-full sm:w-auto px-4 py-2 bg-surface-container border border-outline-variant rounded-lg text-body-sm focus:outline-none focus:ring-2 focus:ring-primary/20 text-on-surface"
            />
          </div>

          {/* Class Dropdown */}
          <div className="flex items-center gap-2.5 w-full sm:w-auto">
            <label className="text-label-sm font-bold text-on-surface-variant uppercase tracking-wider shrink-0">Kelas:</label>
            <select
              value={selectedClassId}
              onChange={(e) => setSelectedClassId(e.target.value)}
              className="w-full sm:w-auto px-4 py-2 bg-surface-container border border-outline-variant rounded-lg text-body-sm focus:outline-none focus:ring-2 focus:ring-primary/20 text-on-surface font-semibold"
            >
              <option value="">-- Pilih Kelas --</option>
              {classes.map((cls) => (
                <option key={cls.id} value={cls.id}>
                  Kelas {cls.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Main Area */}
      {!selectedClassId ? (
        <div className="bg-surface-container-lowest p-16 rounded-xl border border-outline-variant text-center space-y-3 shadow-sm">
          <span className="material-symbols-outlined text-[64px] text-on-surface-variant opacity-30">
            co_present
          </span>
          <p className="text-body-md font-semibold text-on-surface-variant">
            Silakan pilih kelas terlebih dahulu untuk mengisi absensi harian siswa.
          </p>
        </div>
      ) : loading ? (
        <div className="bg-surface-container-lowest p-16 rounded-xl border border-outline-variant text-center space-y-4 shadow-sm flex flex-col justify-center items-center">
          <span className="animate-spin inline-block w-10 h-10 border-4 border-primary border-t-transparent rounded-full"></span>
          <p className="text-body-sm text-on-surface-variant font-bold">Memuat daftar siswa kelas...</p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Stats Bar */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <div className="bg-surface-container-lowest p-4 rounded-xl border border-outline-variant shadow-sm text-center">
              <span className="text-label-sm font-bold text-on-surface-variant uppercase">Total Siswa</span>
              <p className="text-headline-md font-bold text-on-surface mt-1">{stats.total}</p>
            </div>
            <div className="bg-emerald-50/40 p-4 rounded-xl border border-emerald-100 shadow-sm text-center">
              <span className="text-label-sm font-bold text-emerald-800 uppercase">Hadir</span>
              <p className="text-headline-md font-bold text-emerald-800 mt-1">{stats.hadir}</p>
            </div>
            <div className="bg-amber-50/40 p-4 rounded-xl border border-amber-100 shadow-sm text-center">
              <span className="text-label-sm font-bold text-amber-800 uppercase">Sakit</span>
              <p className="text-headline-md font-bold text-amber-800 mt-1">{stats.sakit}</p>
            </div>
            <div className="bg-sky-50/40 p-4 rounded-xl border border-sky-100 shadow-sm text-center">
              <span className="text-label-sm font-bold text-sky-800 uppercase">Izin</span>
              <p className="text-headline-md font-bold text-sky-800 mt-1">{stats.izin}</p>
            </div>
            <div className="bg-rose-50/40 p-4 rounded-xl border border-rose-100 shadow-sm text-center">
              <span className="text-label-sm font-bold text-rose-800 uppercase">Alpa</span>
              <p className="text-headline-md font-bold text-rose-800 mt-1">{stats.alpa}</p>
            </div>
          </div>

          {/* Feedback Messages */}
          {isReadOnly && (
            <div className="p-4 bg-amber-50 border border-amber-200 text-amber-950 text-body-sm font-medium rounded-xl flex items-center gap-2 shadow-sm">
              <span className="material-symbols-outlined text-amber-600">info</span>
              <span>Mode Lihat (Hanya Guru Piket & Admin yang Dapat Mengubah Absensi Harian Siswa)</span>
            </div>
          )}
          {error && (
            <div className="p-4 bg-error-container text-on-error-container text-body-sm font-medium rounded-xl border border-error/20 flex items-center gap-2 shadow-sm">
              <span className="material-symbols-outlined">error</span>
              <span>{error}</span>
            </div>
          )}
          {success && (
            <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 text-body-sm font-medium rounded-xl flex items-center gap-2 shadow-sm">
              <span className="material-symbols-outlined text-emerald-600">verified_user</span>
              <span>{success}</span>
            </div>
          )}

          {/* Student List Table */}
          <div className="bg-surface-container-lowest rounded-xl border border-outline-variant shadow-sm overflow-hidden">
            <div className="p-5 border-b border-outline-variant/60 flex justify-between items-center bg-surface-container-low/30">
              <h3 className="text-title-medium font-bold text-on-surface">
                Daftar Absensi Kelas {selectedClassName}
              </h3>
              <span className="text-xs font-semibold text-on-surface-variant bg-surface-container-high px-3 py-1 rounded-full">
                {dateFilter}
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-outline-variant bg-surface-container-low/20">
                    <th className="p-4 text-label-sm font-bold text-on-surface-variant w-16 text-center">No</th>
                    <th className="p-4 text-label-sm font-bold text-on-surface-variant">Nama Lengkap</th>
                    <th className="p-4 text-label-sm font-bold text-on-surface-variant w-44">NIS</th>
                    <th className="p-4 text-label-sm font-bold text-on-surface-variant w-[320px] text-center">Status Absensi</th>
                    <th className="p-4 text-label-sm font-bold text-on-surface-variant">Keterangan</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant/50">
                  {studentsList.map((item, index) => {
                    const student = item.student;
                    const state = attendanceState[student.id] || { status: StudentAttendanceStatus.PRESENT, notes: "" };
                    const isAbsent = state.status !== StudentAttendanceStatus.PRESENT;

                    return (
                      <tr key={student.id} className="hover:bg-surface-container-low/10 transition-colors">
                        <td className="p-4 text-body-sm font-semibold text-on-surface-variant text-center">
                          {index + 1}
                        </td>
                        <td className="p-4">
                          <p className="text-body-sm font-bold text-on-surface">{student.name}</p>
                        </td>
                        <td className="p-4 text-body-sm font-medium text-on-surface-variant">
                          {student.nis || "-"}
                        </td>
                        <td className="p-4">
                          <div className="flex gap-1.5 p-1 bg-surface-container rounded-lg border border-outline-variant/40 max-w-[300px] mx-auto">
                            {/* Hadir */}
                            <button
                              type="button"
                              disabled={isReadOnly}
                              onClick={() => handleStatusChange(student.id, StudentAttendanceStatus.PRESENT)}
                              className={`flex-1 py-1.5 text-xs font-bold rounded-md transition-all text-center ${
                                state.status === StudentAttendanceStatus.PRESENT
                                  ? "bg-emerald-600 text-white shadow-sm font-black"
                                  : "text-on-surface-variant hover:bg-surface-container-high"
                              } ${isReadOnly ? "cursor-default opacity-85" : "cursor-pointer"}`}
                            >
                              Hadir
                            </button>
                            {/* Sakit */}
                            <button
                              type="button"
                              disabled={isReadOnly}
                              onClick={() => handleStatusChange(student.id, StudentAttendanceStatus.SICK)}
                              className={`flex-1 py-1.5 text-xs font-bold rounded-md transition-all text-center ${
                                state.status === StudentAttendanceStatus.SICK
                                  ? "bg-amber-500 text-white shadow-sm font-black"
                                  : "text-on-surface-variant hover:bg-surface-container-high"
                              } ${isReadOnly ? "cursor-default opacity-85" : "cursor-pointer"}`}
                            >
                              Sakit
                            </button>
                            {/* Izin */}
                            <button
                              type="button"
                              disabled={isReadOnly}
                              onClick={() => handleStatusChange(student.id, StudentAttendanceStatus.EXCUSED)}
                              className={`flex-1 py-1.5 text-xs font-bold rounded-md transition-all text-center ${
                                state.status === StudentAttendanceStatus.EXCUSED
                                  ? "bg-sky-500 text-white shadow-sm font-black"
                                  : "text-on-surface-variant hover:bg-surface-container-high"
                              } ${isReadOnly ? "cursor-default opacity-85" : "cursor-pointer"}`}
                            >
                              Izin
                            </button>
                            {/* Alpa */}
                            <button
                              type="button"
                              disabled={isReadOnly}
                              onClick={() => handleStatusChange(student.id, StudentAttendanceStatus.ABSENT)}
                              className={`flex-1 py-1.5 text-xs font-bold rounded-md transition-all text-center ${
                                state.status === StudentAttendanceStatus.ABSENT
                                  ? "bg-rose-600 text-white shadow-sm font-black"
                                  : "text-on-surface-variant hover:bg-surface-container-high"
                              } ${isReadOnly ? "cursor-default opacity-85" : "cursor-pointer"}`}
                            >
                              Alpa
                            </button>
                          </div>
                        </td>
                        <td className="p-4">
                          {isAbsent ? (
                            <input
                              type="text"
                              disabled={isReadOnly}
                              value={state.notes}
                              onChange={(e) => handleNotesChange(student.id, e.target.value)}
                              placeholder={isReadOnly ? "-" : "Keterangan (misal: Demam, Acara Keluarga)"}
                              className={`w-full bg-surface text-xs border border-outline-variant rounded px-2.5 py-1.5 focus:ring-1 focus:ring-primary focus:border-primary transition-all text-on-surface ${
                                isReadOnly ? "bg-surface-container-low opacity-75 cursor-default" : ""
                              }`}
                            />
                          ) : (
                            <span className="text-xs text-on-surface-variant/50 italic">Hadir</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Bottom Actions Bar */}
            {!isReadOnly && (
              <div className="p-5 bg-surface-container-low/30 border-t border-outline-variant/60 flex justify-end items-center gap-4">
                <button
                  type="button"
                  onClick={loadStudentsAttendance}
                  disabled={saving}
                  className="px-4 py-2 border border-outline-variant rounded-lg text-body-sm font-semibold hover:bg-surface-container text-on-surface cursor-pointer disabled:opacity-50"
                >
                  Reset
                </button>
                <button
                  type="button"
                  onClick={handleSave}
                  disabled={saving}
                  className="px-6 py-2.5 bg-primary text-on-primary rounded-lg text-label-md font-bold hover:bg-surface-tint active:scale-[0.98] transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {saving ? (
                    <>
                      <span className="animate-spin inline-block w-4 h-4 border-2 border-on-primary border-t-transparent rounded-full"></span>
                      Menyimpan...
                    </>
                  ) : (
                    <>
                      <span className="material-symbols-outlined text-[20px]">save</span>
                      Simpan Absen Kelas {selectedClassName}
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
