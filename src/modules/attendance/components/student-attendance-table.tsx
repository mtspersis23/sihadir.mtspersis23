"use client";

import React, { useState, useEffect } from "react";
import { StudentAttendanceStatus } from "@prisma/client";
import { saveStudentAttendanceAction } from "../actions/attendance.action";

interface Student {
  id: string;
  name: string;
  nis: string;
}

interface InitialAttendance {
  studentId: string;
  status: StudentAttendanceStatus;
  notes?: string | null;
}

interface StudentAttendanceTableProps {
  dailyAssignmentId: string;
  students: Student[];
  initialAttendances: InitialAttendance[];
  onSaveSuccess?: () => void;
  readOnly?: boolean;
}

const statusOptions: { value: StudentAttendanceStatus; label: string; icon: string; activeClass: string; inactiveClass: string }[] = [
  {
    value: StudentAttendanceStatus.PRESENT,
    label: "Hadir",
    icon: "check_circle",
    activeClass: "bg-primary text-on-primary shadow-sm hover:bg-primary/95",
    inactiveClass: "bg-surface border border-outline-variant text-on-surface-variant hover:bg-primary/5 hover:text-primary hover:border-primary/20",
  },
  {
    value: StudentAttendanceStatus.SICK,
    label: "Sakit",
    icon: "sick",
    activeClass: "bg-tertiary text-on-tertiary shadow-sm hover:bg-tertiary/95",
    inactiveClass: "bg-surface border border-outline-variant text-on-surface-variant hover:bg-tertiary/5 hover:text-tertiary hover:border-tertiary/20",
  },
  {
    value: StudentAttendanceStatus.EXCUSED,
    label: "Izin",
    icon: "info",
    activeClass: "bg-secondary-container text-on-secondary-container shadow-sm hover:bg-secondary-container/95",
    inactiveClass: "bg-surface border border-outline-variant text-on-surface-variant hover:bg-surface-variant hover:text-primary-fixed-variant hover:border-surface-variant/50",
  },
  {
    value: StudentAttendanceStatus.ABSENT,
    label: "Alpha",
    icon: "cancel",
    activeClass: "bg-error text-on-error shadow-sm hover:bg-error/95",
    inactiveClass: "bg-surface border border-outline-variant text-on-surface-variant hover:bg-error-container/10 hover:text-error hover:border-error/20",
  },
];

export function StudentAttendanceTable({
  dailyAssignmentId,
  students,
  initialAttendances,
  onSaveSuccess,
  readOnly = false,
}: StudentAttendanceTableProps) {
  // Map of studentId -> attendance record
  const [attendanceMap, setAttendanceMap] = useState<
    Record<string, { status: StudentAttendanceStatus; notes: string }>
  >({});
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  // Populate state on mount or props change
  useEffect(() => {
    const map: Record<string, { status: StudentAttendanceStatus; notes: string }> = {};
    
    // Set defaults first (PRESENT)
    students.forEach((s) => {
      map[s.id] = {
        status: StudentAttendanceStatus.PRESENT,
        notes: "",
      };
    });

    // Overwrite with initial values if exist
    initialAttendances.forEach((att) => {
      if (map[att.studentId]) {
        map[att.studentId] = {
          status: att.status,
          notes: att.notes || "",
        };
      }
    });

    setAttendanceMap(map);
    setError("");
    setSuccessMsg("");
  }, [students, initialAttendances, dailyAssignmentId]);

  const handleStatusChange = (studentId: string, status: StudentAttendanceStatus) => {
    setAttendanceMap((prev) => ({
      ...prev,
      [studentId]: {
        ...prev[studentId],
        status,
      },
    }));
  };

  const handleNotesChange = (studentId: string, notes: string) => {
    setAttendanceMap((prev) => ({
      ...prev,
      [studentId]: {
        ...prev[studentId],
        notes,
      },
    }));
  };

  const handleMarkAllPresent = () => {
    setAttendanceMap((prev) => {
      const nextMap = { ...prev };
      Object.keys(nextMap).forEach((id) => {
        nextMap[id] = {
          ...nextMap[id],
          status: StudentAttendanceStatus.PRESENT,
        };
      });
      return nextMap;
    });
  };

  const handleSaveSubmit = async () => {
    setSaving(true);
    setError("");
    setSuccessMsg("");

    const payload = Object.entries(attendanceMap).map(([studentId, data]) => ({
      studentId,
      status: data.status,
      notes: data.notes || null,
    }));

    try {
      const res = await saveStudentAttendanceAction({
        dailyAssignmentId,
        attendances: payload,
      });

      if (res.success) {
        setSuccessMsg("Absensi siswa berhasil disimpan!");
        if (onSaveSuccess) {
          onSaveSuccess();
        }
      } else {
        setError(res.error || "Gagal menyimpan absensi siswa.");
      }
    } catch (err: unknown) {
      setError("Terjadi kesalahan server saat menyimpan absensi.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Messages */}
      {error && (
        <div className="p-3 bg-error-container text-on-error-container text-body-sm rounded-lg flex items-center gap-2">
          <span className="material-symbols-outlined text-[20px]">error</span>
          <span>{error}</span>
        </div>
      )}
      {successMsg && (
        <div className="p-3 bg-primary-container/10 border border-primary/20 text-primary text-body-sm rounded-lg flex items-center gap-2">
          <span className="material-symbols-outlined text-[20px]">check_circle</span>
          <span>{successMsg}</span>
        </div>
      )}

      {/* Table Header controls */}
      <div className="flex justify-between items-center bg-surface-container-low px-6 py-3.5 rounded-t-xl border-t border-l border-r border-outline-variant/60">
        <div>
          <h3 className="text-title-medium font-bold text-on-surface">Daftar Kehadiran Siswa</h3>
          <p className="text-body-sm text-on-surface-variant">{students.length} Siswa terdaftar</p>
        </div>
        {!readOnly && (
          <button
            type="button"
            onClick={handleMarkAllPresent}
            className="text-label-sm font-bold text-primary hover:bg-primary/5 px-3 py-1.5 border border-primary/20 rounded-lg cursor-pointer transition-colors"
          >
            Semua Hadir
          </button>
        )}
      </div>

      {/* Table container */}
      <div className="bg-surface-container-lowest border-l border-r border-b border-outline-variant/60 rounded-b-xl overflow-hidden shadow-sm">
        {students.length === 0 ? (
          <div className="p-12 text-center text-on-surface-variant font-medium">
            Tidak ada siswa yang terdaftar di kelas ini.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-surface-container-lowest text-on-surface-variant border-b border-outline-variant/50 text-label-sm font-bold">
                  <th className="px-6 py-3 w-32">NIS</th>
                  <th className="px-6 py-3">Nama Siswa</th>
                  <th className="px-6 py-3 w-[450px] text-center">Status Kehadiran</th>
                  <th className="px-6 py-3 w-64">Catatan (Opsional)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/40 bg-surface-container-lowest">
                {students.map((student) => {
                  const current = attendanceMap[student.id] || {
                    status: StudentAttendanceStatus.PRESENT,
                    notes: "",
                  };

                  return (
                    <tr key={student.id} className="hover:bg-surface-bright/40 transition-colors">
                      <td className="px-6 py-4 font-mono text-body-sm text-on-surface-variant font-medium">
                        {student.nis}
                      </td>
                      <td className="px-6 py-4 font-bold text-on-surface text-body-md">
                        {student.name}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex justify-center gap-1.5">
                          {statusOptions.map((opt) => {
                            const isSelected = current.status === opt.value;
                            return (
                              <button
                                key={opt.value}
                                type="button"
                                disabled={readOnly}
                                onClick={() => handleStatusChange(student.id, opt.value)}
                                className={`h-9 px-3.5 rounded-lg flex items-center gap-1.5 text-label-sm font-semibold transition-all ${
                                  isSelected ? opt.activeClass : opt.inactiveClass
                                } ${readOnly ? "opacity-90 cursor-default" : "cursor-pointer"}`}
                              >
                                <span className="material-symbols-outlined text-[18px]">
                                  {opt.icon}
                                </span>
                                {opt.label}
                              </button>
                            );
                          })}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <input
                          type="text"
                          disabled={readOnly}
                          value={current.notes}
                          onChange={(e) => handleNotesChange(student.id, e.target.value)}
                          placeholder={readOnly ? "-" : "e.g. Terlambat 10m, Sakit Flu"}
                          className={`w-full px-3 py-1.5 bg-surface-container-lowest border border-outline-variant rounded-lg text-body-sm focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary transition-all ${
                            readOnly ? "opacity-75 cursor-default bg-surface-container-low" : ""
                          }`}
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Save / Update Button */}
      {!readOnly && (
        <div className="flex justify-end gap-3 pt-2 pb-6">
          <button
            type="button"
            disabled={saving || students.length === 0}
            onClick={handleSaveSubmit}
            className={`px-6 py-2.5 rounded-lg text-label-md font-bold active:scale-[0.98] transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50 ${
              initialAttendances.length > 0
                ? "bg-amber-600 hover:bg-amber-700 text-white shadow-sm"
                : "bg-primary text-on-primary hover:bg-surface-tint"
            }`}
          >
            {saving ? (
              <>
                <span className="animate-spin inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full"></span>
                <span>{initialAttendances.length > 0 ? "Memperbarui..." : "Menyimpan..."}</span>
              </>
            ) : (
              <>
                <span className="material-symbols-outlined text-[20px]">
                  {initialAttendances.length > 0 ? "edit_note" : "save"}
                </span>
                <span>
                  {initialAttendances.length > 0 ? "Update Absensi Siswa" : "Simpan Absensi Siswa"}
                </span>
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
}
