"use client";

import React, { useState, useEffect, useMemo } from "react";
import { AttendanceStatus } from "@prisma/client";
import { getAssignmentDetailsAction } from "../actions/attendance.action";
import { getAttendanceToleranceAction } from "../actions/attendance-setting.action";
import { CheckInCard, getJPWindowStatus } from "./check-in-card";
import { StudentAttendanceTable } from "./student-attendance-table";
import { TeacherAbsenceModal } from "./teacher-absence-modal";
import { AttendanceToleranceSettingModal } from "./attendance-tolerance-setting-modal";

interface AssignmentListProps {
  id: string;
  date: string;
  class: { id: string; name: string };
  subject: { id: string; name: string };
  period: { id: string; periodNumber: number; startTime: string; endTime: string };
  assignedTeacher?: { id: string; name: string } | null;
  teacherAttendance: { status: AttendanceStatus; checkInTime: string | null } | null;
}

interface AttendanceClientProps {
  initialAssignments: AssignmentListProps[];
  currentUser: { id: string; email: string; role: string; teacher?: { id: string; name: string } | null };
}

export function AttendanceClient({ initialAssignments, currentUser }: AttendanceClientProps) {
  // Sort assignments so that the ones taught by the current user are at the very top.
  const getSortedAssignments = (list: AssignmentListProps[]) => {
    const myTeacherId = currentUser.teacher?.id;
    return [...list].sort((a, b) => {
      const aIsMine = myTeacherId && a.assignedTeacher?.id === myTeacherId ? 1 : 0;
      const bIsMine = myTeacherId && b.assignedTeacher?.id === myTeacherId ? 1 : 0;
      if (aIsMine !== bIsMine) {
        return bIsMine - aIsMine;
      }
      return a.period.periodNumber - b.period.periodNumber;
    });
  };

  const [assignments, setAssignments] = useState<AssignmentListProps[]>(() =>
    getSortedAssignments(initialAssignments)
  );
  const [selectedId, setSelectedId] = useState<string | null>(() => {
    const sorted = getSortedAssignments(initialAssignments);
    return sorted.length > 0 ? sorted[0].id : null;
  });

  const [filterClassId, setFilterClassId] = useState<string>("");
  
  // Details state for the selected assignment
  const [selectedDetails, setSelectedDetails] = useState<any | null>(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [detailsError, setDetailsError] = useState("");
  const [isAbsenceModalOpen, setIsAbsenceModalOpen] = useState(false);
  const [adminBypassCheckIn, setAdminBypassCheckIn] = useState(false);

  // Reset admin bypass when selected assignment changes
  useEffect(() => {
    setAdminBypassCheckIn(false);
  }, [selectedId]);

  // Attendance Tolerance Setting state (minutes)
  const [toleranceMinutes, setToleranceMinutes] = useState<number>(15);
  const [showToleranceModal, setShowToleranceModal] = useState(false);

  const isAdmin = currentUser.role === "ADMIN" || currentUser.role === "CURRICULUM" || currentUser.role === "STAFF";

  // Derive unique class options from assignments list for filtering
  const classOptions = useMemo(() => {
    const seen = new Set<string>();
    const result: { id: string; name: string }[] = [];
    for (const a of assignments) {
      if (!seen.has(a.class.id)) {
        seen.add(a.class.id);
        result.push(a.class);
      }
    }
    return result.sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: 'base' }));
  }, [assignments]);

  // Compute final displayed assignments list with multi-level sorting and class filter
  const displayedAssignments = useMemo(() => {
    const myTeacherId = currentUser.teacher?.id;
    let list = assignments;

    if (filterClassId) {
      list = list.filter((a) => a.class.id === filterClassId);
    } else {
      // Default "Semua Kelas" multi-level sort:
      // 1. Jadwal Saya (Mine) at the top
      // 2. Class name alfanumeric (7A, 7B, 8A, etc.)
      // 3. Period number within the same class
      list = [...list].sort((a, b) => {
        const aIsMine = myTeacherId && a.assignedTeacher?.id === myTeacherId ? 1 : 0;
        const bIsMine = myTeacherId && b.assignedTeacher?.id === myTeacherId ? 1 : 0;
        if (aIsMine !== bIsMine) {
          return bIsMine - aIsMine;
        }
        const classCompare = a.class.name.localeCompare(b.class.name, undefined, { numeric: true, sensitivity: 'base' });
        if (classCompare !== 0) {
          return classCompare;
        }
        return a.period.periodNumber - b.period.periodNumber;
      });
    }

    return list;
  }, [assignments, filterClassId, currentUser.teacher?.id]);

  useEffect(() => {
    // Fetch tolerance minutes on mount
    getAttendanceToleranceAction().then((res) => {
      if (res.success) {
        setToleranceMinutes(res.minutes);
      }
    });
  }, []);

  // Fetch details when selected assignment changes
  useEffect(() => {
    if (selectedId) {
      fetchAssignmentDetails(selectedId);
    } else {
      setSelectedDetails(null);
    }
  }, [selectedId]);

  const fetchAssignmentDetails = async (id: string) => {
    setDetailsLoading(true);
    setDetailsError("");
    try {
      const res = await getAssignmentDetailsAction(id);
      if (res.success && res.data) {
        setSelectedDetails(res.data);
      } else {
        setDetailsError(res.error || "Gagal mengambil data siswa.");
      }
    } catch (err) {
      setDetailsError("Terjadi kesalahan koneksi saat memuat data.");
    } finally {
      setDetailsLoading(false);
    }
  };

  const handleCheckInSuccess = (status: AttendanceStatus, checkInTime: Date) => {
    // Update local assignments list status
    setAssignments((prev) =>
      prev.map((a) =>
        a.id === selectedId
          ? {
              ...a,
              teacherAttendance: {
                status,
                checkInTime: checkInTime.toISOString(),
              },
            }
          : a
      )
    );

    // Refresh details to unlock the student grid
    if (selectedId) {
      fetchAssignmentDetails(selectedId);
    }
  };

  const selectedAssignment = assignments.find((a) => a.id === selectedId);
  const hasTeacherCheckedIn = !!selectedAssignment?.teacherAttendance;

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: List of Today's Sessions */}
        <div className="lg:col-span-1 space-y-4">
          <div className="bg-surface-container-low p-4 rounded-xl border border-outline-variant/60 flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-title-medium font-bold text-on-surface flex items-center gap-2">
                <span className="material-symbols-outlined text-primary">view_list</span>
                Kelas Hari Ini
              </span>
              <div className="flex items-center gap-2">
                {isAdmin && (
                  <button
                    type="button"
                    onClick={() => setShowToleranceModal(true)}
                    className="px-2.5 py-1 text-label-xs font-bold text-primary bg-primary/10 hover:bg-primary/20 rounded-lg border border-primary/20 transition-colors flex items-center gap-1 cursor-pointer"
                    title="Pengaturan Toleransi Waktu Absen"
                  >
                    <span className="material-symbols-outlined text-[14px]">timer</span>
                    <span>{toleranceMinutes}m</span>
                  </button>
                )}
                <span className="text-label-sm font-semibold text-primary-container bg-primary/10 px-2 py-0.5 rounded-full">
                  {displayedAssignments.length} Sesi
                </span>
              </div>
            </div>

            {/* Class Filter Selector (Admin & Staff Only) */}
            {isAdmin && classOptions.length > 1 && (
              <div className="flex items-center gap-2 pt-1 border-t border-outline-variant/40">
                <span className="material-symbols-outlined text-[18px] text-on-surface-variant">filter_alt</span>
                <select
                  value={filterClassId}
                  onChange={(e) => {
                    const val = e.target.value;
                    setFilterClassId(val);
                    const filteredList = val ? assignments.filter((a) => a.class.id === val) : assignments;
                    if (filteredList.length > 0) {
                      setSelectedId(filteredList[0].id);
                    } else {
                      setSelectedId(null);
                    }
                  }}
                  className="flex-1 text-xs font-semibold bg-surface-container border border-outline-variant rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-primary cursor-pointer text-on-surface"
                >
                  <option value="">✦ Semua Kelas ({assignments.length} Sesi)</option>
                  {classOptions.map((cls) => (
                    <option key={cls.id} value={cls.id}>
                      Kelas {cls.name}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {displayedAssignments.length === 0 ? (
            <div className="bg-surface-container-lowest p-8 rounded-xl border border-outline-variant text-center space-y-3">
              <span className="material-symbols-outlined text-[40px] text-on-surface-variant opacity-40">
                event_busy
              </span>
              <p className="text-body-sm text-on-surface-variant font-medium">
                {filterClassId ? "Tidak ada sesi kelas di kelas ini hari ini." : "Tidak ada sesi kelas yang dijadwalkan untuk Anda hari ini."}
              </p>
            </div>
          ) : (
            <div className="space-y-3 overflow-y-auto max-h-[600px] pr-1">
              {displayedAssignments.map((item) => {
                const isSelected = item.id === selectedId;
                const isCheckedIn = !!item.teacherAttendance;
                const isMyAssignment = currentUser.teacher?.id && item.assignedTeacher?.id === currentUser.teacher.id;

                return (
                  <button
                    key={item.id}
                    onClick={() => setSelectedId(item.id)}
                    className={`w-full text-left p-4 rounded-xl border transition-all cursor-pointer flex flex-col justify-between gap-3 ${
                      isSelected
                        ? "bg-primary-container/15 border-primary shadow-md ring-1 ring-primary"
                        : isMyAssignment
                        ? "bg-primary-container/5 border-primary/40 hover:bg-primary-container/10 shadow-sm"
                        : "bg-surface-container-lowest border-outline-variant/60 hover:bg-surface-container-low"
                    }`}
                  >
                    <div className="flex justify-between items-start w-full">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className={`text-label-sm font-bold px-2 py-0.5 rounded ${
                            isMyAssignment && !isSelected
                              ? "bg-primary/20 text-primary-900"
                              : "text-primary bg-primary/10"
                          }`}>
                            JP {item.period.periodNumber}
                          </span>
                          <span className="text-[11px] font-bold text-on-surface-variant bg-surface-container-high px-2 py-0.5 rounded">
                            {item.period.startTime.slice(0, 5)} - {item.period.endTime.slice(0, 5)}
                          </span>
                          {isMyAssignment && (
                            <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 border border-emerald-200 text-emerald-800 shadow-sm">
                              <span className="material-symbols-outlined text-[12px] fill font-bold">star</span>
                              Jadwal Saya
                            </span>
                          )}
                        </div>
                        <h4 className="text-title-medium font-bold text-on-surface mt-2">
                          Kelas {item.class.name}
                        </h4>
                        <p className="text-body-sm text-on-surface-variant font-medium mt-0.5">
                          {item.subject.name}
                        </p>
                        {isAdmin && item.assignedTeacher && (
                          <p className="text-[11px] text-on-surface-variant font-semibold mt-1 flex items-center gap-1">
                            <span className="material-symbols-outlined text-[14px]">person</span>
                            Guru: {item.assignedTeacher.name} {isMyAssignment && "(Anda)"}
                          </p>
                        )}
                      </div>

                      {/* Status Badge */}
                      <div className="flex flex-col items-end gap-1">
                        {isCheckedIn ? (
                          <span
                            className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-bold ${
                              item.teacherAttendance?.status === "LATE"
                                ? "bg-tertiary-container/30 text-tertiary"
                                : "bg-primary-container/20 text-primary"
                            }`}
                          >
                            {item.teacherAttendance?.status === "LATE" ? "Terlambat" : "Hadir"}
                          </span>
                        ) : (() => {
                          const wStatus = getJPWindowStatus(item.period.startTime, item.period.endTime, toleranceMinutes, isAdmin);
                          if (wStatus.status === "TOO_EARLY") {
                            return (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200">
                                ⏳ Belum Waktunya
                              </span>
                            );
                          }
                          if (wStatus.status === "OPEN_LATE") {
                            return (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-900 border border-amber-300">
                                🟡 Siap (Terlambat)
                              </span>
                            );
                          }
                          if (wStatus.status === "OVERDUE") {
                            return (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
                                🔴 Terlewat
                              </span>
                            );
                          }
                          return (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                              🟢 Siap Absen
                            </span>
                          );
                        })()}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Column: Check-In Panel / Student Attendance Grid */}
        <div className="lg:col-span-2">
          {!selectedId ? (
            <div className="bg-surface-container-lowest p-16 rounded-xl border border-outline-variant text-center space-y-3 h-full flex flex-col justify-center items-center">
              <span className="material-symbols-outlined text-[64px] text-on-surface-variant opacity-30">
                how_to_reg
              </span>
              <p className="text-body-md font-semibold text-on-surface-variant">
                Pilih sesi kelas di sebelah kiri untuk mengisi absensi.
              </p>
            </div>
          ) : detailsLoading ? (
            <div className="bg-surface-container-lowest p-16 rounded-xl border border-outline-variant text-center space-y-4 h-full flex flex-col justify-center items-center">
              <span className="animate-spin inline-block w-10 h-10 border-4 border-primary border-t-transparent rounded-full"></span>
              <p className="text-body-sm text-on-surface-variant font-bold">Memuat data sesi kelas...</p>
            </div>
          ) : detailsError ? (
            <div className="bg-surface-container-lowest p-16 rounded-xl border border-outline-variant text-center space-y-4">
              <span className="material-symbols-outlined text-[48px] text-error opacity-40">
                error
              </span>
              <p className="text-body-md font-semibold text-error">{detailsError}</p>
              <button
                onClick={() => fetchAssignmentDetails(selectedId)}
                className="px-4 py-2 bg-primary text-on-primary rounded-lg text-label-sm font-bold hover:bg-surface-tint cursor-pointer"
              >
                Ulangi Memuat Data
              </button>
            </div>
          ) : selectedDetails ? (
            <div className="space-y-6">
              {/* Session Overview Header */}
              <div className="bg-surface-container-lowest p-6 rounded-xl border border-outline-variant shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <h3 className="text-headline-sm font-bold text-on-surface">
                    Kelas {selectedDetails.class.name}
                  </h3>
                  <p className="text-body-sm text-on-surface-variant font-semibold mt-1">
                    Mata Pelajaran: {selectedDetails.subject.name}
                  </p>
                  <p className="text-[12px] text-on-surface-variant mt-0.5">
                    Jam Pelajaran: JP {selectedDetails.period.periodNumber} ({selectedDetails.period.startTime} - {selectedDetails.period.endTime})
                  </p>
                </div>
                
                {/* Admin info badge or Teacher leave request button */}
                <div className="flex items-center gap-2">
                  {isAdmin && !hasTeacherCheckedIn && (
                    <button
                      type="button"
                      onClick={() => setAdminBypassCheckIn(!adminBypassCheckIn)}
                      className={`px-3 py-1.5 rounded-lg text-label-xs font-bold border transition-colors flex items-center gap-1 cursor-pointer ${
                        adminBypassCheckIn
                          ? "bg-amber-100 text-amber-900 border-amber-300 hover:bg-amber-200"
                          : "bg-surface-container-high text-on-surface-variant border-outline-variant/60 hover:bg-surface-container-highest"
                      }`}
                    >
                      <span className="material-symbols-outlined text-[16px]">bolt</span>
                      <span>{adminBypassCheckIn ? "Kembali ke Check-in Guru" : "Bypass Kehadiran (Absen Siswa)"}</span>
                    </button>
                  )}
                  {!isAdmin && !selectedDetails.teacherAttendance && (
                    <button
                      type="button"
                      onClick={() => setIsAbsenceModalOpen(true)}
                      className="px-4 py-2 border border-error text-error hover:bg-error-container/10 rounded-lg text-label-sm font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[18px]">event_busy</span>
                      Ajukan Izin & Tugas
                    </button>
                  )}
                </div>
              </div>

              {/* Show check-in card if NOT checked in AND NOT in admin bypass mode */}
              {!hasTeacherCheckedIn && !adminBypassCheckIn ? (
                <CheckInCard
                  dailyAssignmentId={selectedDetails.id}
                  className={selectedDetails.class.name}
                  subjectName={selectedDetails.subject.name}
                  periodName={`JP ${selectedDetails.period.periodNumber}`}
                  startTime={selectedDetails.period.startTime}
                  endTime={selectedDetails.period.endTime}
                  onCheckInSuccess={handleCheckInSuccess}
                  dailyAttendance={selectedDetails.dailyTeacherAttendance}
                  toleranceMinutes={toleranceMinutes}
                  isAdmin={isAdmin}
                />
              ) : (
                /* Show student table once checked in or if user is admin */
                <div className="space-y-6">
                  {/* Show check-in status info box to admin or teacher */}
                  {selectedDetails.teacherAttendance && (
                    <div className="bg-primary-container/10 border border-primary/20 text-primary p-4 rounded-xl flex items-center justify-between">
                      <div className="flex items-center gap-2 text-body-sm font-medium">
                        <span className="material-symbols-outlined text-[20px]">person_check</span>
                        <span>
                          Guru pengampu telah check-in pada pukul{" "}
                          <strong>
                            {new Date(selectedDetails.teacherAttendance.checkInTime).toLocaleTimeString("id-ID", {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </strong>
                        </span>
                      </div>
                      <span
                        className={`text-[11px] font-bold px-2 py-0.5 rounded ${
                          selectedDetails.teacherAttendance.status === "LATE"
                            ? "bg-tertiary-container/30 text-tertiary"
                            : "bg-primary-container/20 text-primary"
                        }`}
                      >
                        {selectedDetails.teacherAttendance.status === "LATE" ? "Terlambat" : "Hadir"}
                      </span>
                    </div>
                  )}

                  <StudentAttendanceTable
                    dailyAssignmentId={selectedDetails.id}
                    students={selectedDetails.class.enrollments.map((e: any) => e.student)}
                    initialAttendances={selectedDetails.studentAttendances}
                    onSaveSuccess={() => fetchAssignmentDetails(selectedDetails.id)}
                  />
                </div>
              )}

              {/* Absence Modal */}
              <TeacherAbsenceModal
                dailyAssignmentId={selectedDetails.id}
                className={selectedDetails.class.name}
                subjectName={selectedDetails.subject.name}
                periodName={`JP ${selectedDetails.period.periodNumber}`}
                isOpen={isAbsenceModalOpen}
                onClose={() => setIsAbsenceModalOpen(false)}
                onSuccess={() => {
                  // Update parent status so sidebar list updates
                  setAssignments((prev) =>
                    prev.map((a) =>
                      a.id === selectedDetails.id
                        ? {
                            ...a,
                            teacherAttendance: {
                              status: "EXCUSED",
                              checkInTime: null,
                            },
                          }
                        : a
                    )
                  );
                  // Re-fetch details to sync states
                  fetchAssignmentDetails(selectedDetails.id);
                }}
              />
            </div>
          ) : null}
        </div>
      </div>

      {/* Attendance Tolerance Setting Modal (Admin & Curriculum) */}
      {showToleranceModal && (
        <AttendanceToleranceSettingModal
          isOpen={showToleranceModal}
          onClose={() => setShowToleranceModal(false)}
          currentMinutes={toleranceMinutes}
          onSuccess={(newMins) => setToleranceMinutes(newMins)}
        />
      )}
    </div>
  );
}
