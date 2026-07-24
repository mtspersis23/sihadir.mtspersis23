"use client";

import React, { useState, useEffect } from "react";
import { AttendanceStatus } from "@prisma/client";
import { getAssignmentDetailsAction } from "../actions/attendance.action";
import { CheckInCard } from "./check-in-card";
import { StudentAttendanceTable } from "./student-attendance-table";
import { TeacherAbsenceModal } from "./teacher-absence-modal";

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
  const [assignments, setAssignments] = useState<AssignmentListProps[]>(initialAssignments);
  const [selectedId, setSelectedId] = useState<string | null>(
    initialAssignments.length > 0 ? initialAssignments[0].id : null
  );
  
  // Details state for the selected assignment
  const [selectedDetails, setSelectedDetails] = useState<any | null>(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [detailsError, setDetailsError] = useState("");
  const [isAbsenceModalOpen, setIsAbsenceModalOpen] = useState(false);

  const isAdmin = currentUser.role === "ADMIN" || currentUser.role === "CURRICULUM";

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
          <div className="bg-surface-container-low p-4 rounded-xl border border-outline-variant/60 flex items-center justify-between">
            <span className="text-title-medium font-bold text-on-surface flex items-center gap-2">
              <span className="material-symbols-outlined text-primary">view_list</span>
              Kelas Hari Ini
            </span>
            <span className="text-label-sm font-semibold text-primary-container bg-primary/10 px-2 py-0.5 rounded-full">
              {assignments.length} Sesi
            </span>
          </div>

          {assignments.length === 0 ? (
            <div className="bg-surface-container-lowest p-8 rounded-xl border border-outline-variant text-center space-y-3">
              <span className="material-symbols-outlined text-[40px] text-on-surface-variant opacity-40">
                event_busy
              </span>
              <p className="text-body-sm text-on-surface-variant font-medium">
                Tidak ada sesi kelas yang dijadwalkan untuk Anda hari ini.
              </p>
            </div>
          ) : (
            <div className="space-y-3 overflow-y-auto max-h-[600px] pr-1">
              {assignments.map((item) => {
                const isSelected = item.id === selectedId;
                const isCheckedIn = !!item.teacherAttendance;

                return (
                  <button
                    key={item.id}
                    onClick={() => setSelectedId(item.id)}
                    className={`w-full text-left p-4 rounded-xl border transition-all cursor-pointer flex flex-col justify-between gap-3 ${
                      isSelected
                        ? "bg-primary-container/10 border-primary shadow-sm"
                        : "bg-surface-container-lowest border-outline-variant/60 hover:bg-surface-container-low"
                    }`}
                  >
                    <div className="flex justify-between items-start w-full">
                      <div>
                        <span className="text-label-sm font-bold text-primary bg-primary/10 px-2 py-0.5 rounded">
                          JP {item.period.periodNumber}
                        </span>
                        <h4 className="text-title-medium font-bold text-on-surface mt-2">
                          Kelas {item.class.name}
                        </h4>
                        <p className="text-body-sm text-on-surface-variant font-medium mt-0.5">
                          {item.subject.name}
                        </p>
                        {isAdmin && item.assignedTeacher && (
                          <p className="text-[11px] text-on-surface-variant font-semibold mt-1 flex items-center gap-1">
                            <span className="material-symbols-outlined text-[14px]">person</span>
                            Guru: {item.assignedTeacher.name}
                          </p>
                        )}
                      </div>

                      {/* Status Badge */}
                      <div>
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
                        ) : (
                          <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-bold bg-surface-container-high border border-outline-variant text-on-surface-variant">
                            Belum Check-in
                          </span>
                        )}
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
                {isAdmin ? (
                  <div className="bg-surface-container-high p-3 rounded-lg border border-outline-variant/60 text-right">
                    <span className="text-[10px] uppercase font-bold text-primary block">Bypass Kehadiran Admin</span>
                    <span className="text-[11px] font-semibold text-on-surface-variant">Bisa mengisi langsung tanpa GPS</span>
                  </div>
                ) : (
                  !selectedDetails.teacherAttendance && (
                    <button
                      type="button"
                      onClick={() => setIsAbsenceModalOpen(true)}
                      className="px-4 py-2 border border-error text-error hover:bg-error-container/10 rounded-lg text-label-sm font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[18px]">event_busy</span>
                      Ajukan Izin & Tugas
                    </button>
                  )
                )}
              </div>

              {/* Show check-in card if NOT checked in AND NOT admin */}
              {!hasTeacherCheckedIn && !isAdmin ? (
                <CheckInCard
                  dailyAssignmentId={selectedDetails.id}
                  className={selectedDetails.class.name}
                  subjectName={selectedDetails.subject.name}
                  periodName={`JP ${selectedDetails.period.periodNumber}`}
                  startTime={selectedDetails.period.startTime}
                  onCheckInSuccess={handleCheckInSuccess}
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
    </div>
  );
}
