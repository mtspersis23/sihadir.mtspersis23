"use client";

import React, { useState, useEffect } from "react";
import { getAssignmentDetailsAction } from "../actions/attendance.action";
import { saveMonitoringLogAction } from "../actions/piket.action";
import { StudentAttendanceTable } from "./student-attendance-table";
import { useRouter } from "next/navigation";

interface PiketAssignment {
  id: string;
  date: string;
  class: { id: string; name: string };
  subject: { id: string; name: string };
  period: { id: string; periodNumber: number; startTime: string; endTime: string };
  originalTeacher: { id: string; name: string };
  assignedTeacher: { id: string; name: string } | null;
  reasonNeeded?: string;
  statusType?: "ABSENT_EXCUSED" | "OVERDUE";
  teacherTasks: { id: string; title: string; description: string; attachmentUrl: string | null; notesForPiket: string | null }[];
  monitoringLogs: { id: string; notes: string | null; isCompleted: boolean; piketTeacher: { name: string } }[];
  teacherAttendance?: { status: string; checkInTime: string | null; reason: string | null } | null;
}

interface PiketMonitoringClientProps {
  initialList: PiketAssignment[];
  initialAllAssignments: PiketAssignment[];
  currentUser: { id: string; email: string; role: string; teacher?: { id: string; name: string } | null };
  currentDateString: string;
  holidayInfo?: { title: string; eventType: string; description: string | null } | null;
}

export function PiketMonitoringClient({
  initialList,
  initialAllAssignments,
  currentUser,
  currentDateString,
  holidayInfo = null,
}: PiketMonitoringClientProps) {
  const [list, setList] = useState<PiketAssignment[]>(initialList);
  const [allAssignments, setAllAssignments] = useState<PiketAssignment[]>(initialAllAssignments);
  const [dateFilter, setDateFilter] = useState(currentDateString);
  const [showAll, setShowAll] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(
    initialList.length > 0 ? initialList[0].id : (initialAllAssignments.length > 0 ? initialAllAssignments[0].id : null)
  );

  const [selectedDetails, setSelectedDetails] = useState<any | null>(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [detailsError, setDetailsError] = useState("");
  const router = useRouter();

  // Monitoring Form States
  const [piketNotes, setPiketNotes] = useState("");
  const [isCompleted, setIsCompleted] = useState(true); // default true for complete monitoring
  const [savingLog, setSavingLog] = useState(false);
  const [logError, setLogError] = useState("");
  const [logSuccess, setLogSuccess] = useState("");

  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newDate = e.target.value;
    setDateFilter(newDate);
    router.push(`/dashboard/piket?date=${newDate}`);
  };

  useEffect(() => {
    if (selectedId) {
      fetchDetails(selectedId);
      
      // Reset form states when selection changes
      const current = list.find(a => a.id === selectedId) || allAssignments.find(a => a.id === selectedId);
      const existingLog = current?.monitoringLogs?.[0];
      setPiketNotes(existingLog?.notes || "");
      setIsCompleted(existingLog?.isCompleted ?? true);
      setLogError("");
      setLogSuccess("");
    } else {
      setSelectedDetails(null);
    }
  }, [selectedId, list, allAssignments]);

  const fetchDetails = async (id: string) => {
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
      setDetailsError("Terjadi kesalahan saat memuat data.");
    } finally {
      setDetailsLoading(false);
    }
  };

  const handleSaveLogSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedId) return;

    setSavingLog(true);
    setLogError("");
    setLogSuccess("");

    try {
      const res = await saveMonitoringLogAction({
        dailyAssignmentId: selectedId,
        notes: piketNotes,
        isCompleted,
      });

      if (res.success && res.data) {
        setLogSuccess("Catatan kondisi kelas piket berhasil disimpan!");
        
        // Refresh local list state
        const piketTeacherName = currentUser.teacher?.name || "Guru Piket";
        const updatedLogs = [
          {
            id: res.data.id,
            notes: piketNotes,
            isCompleted,
            piketTeacher: { name: piketTeacherName },
          },
        ];

        setList((prev) =>
          prev.map((item) =>
            item.id === selectedId
              ? {
                  ...item,
                  monitoringLogs: updatedLogs,
                }
              : item
          )
        );

        setAllAssignments((prev) =>
          prev.map((item) =>
            item.id === selectedId
              ? {
                  ...item,
                  monitoringLogs: updatedLogs,
                }
              : item
          )
        );
      } else {
        setLogError(res.error || "Gagal menyimpan log pemantauan.");
      }
    } catch (err) {
      setLogError("Terjadi kesalahan server.");
    } finally {
      setSavingLog(false);
    }
  };

  const selectedAssignment = list.find((a) => a.id === selectedId) || allAssignments.find((a) => a.id === selectedId);
  const task = selectedAssignment?.teacherTasks?.[0];
  const activeLog = selectedAssignment?.monitoringLogs?.[0];

  const getTeacherStatusInfo = (details: any) => {
    if (!details) return null;
    const att = details.teacherAttendance;
    if (att) {
      if (att.status === "PRESENT") {
        return { label: "Hadir (Sudah Check-In)", color: "emerald" };
      }
      if (att.status === "LATE") {
        return { label: "Terlambat (Sudah Check-In)", color: "amber" };
      }
      if (att.status === "SICK") {
        return { label: "Sakit", color: "yellow" };
      }
      if (att.status === "EXCUSED") {
        return { label: "Izin", color: "sky" };
      }
      if (att.status === "ABSENT") {
        return { label: "Alpa / Absen", color: "rose" };
      }
    }

    // No check-in record yet. Check if overdue.
    const [startHours, startMinutes] = details.period.startTime.split(":").map(Number);
    const targetStart = new Date(details.date);
    targetStart.setHours(startHours, startMinutes, 0, 0);

    const now = new Date();
    const isToday = now.toDateString() === targetStart.toDateString();
    const isOverdue =
      isToday &&
      now.getTime() > targetStart.getTime() + 15 * 60 * 1000;
    const isPastDate = now.getTime() > targetStart.getTime() + 24 * 60 * 60 * 1000;
    const isPastOverdue = !isToday && isPastDate;

    if (isOverdue || isPastOverdue) {
      return { label: "Belum Check-In (Terlewat / Kelas Kosong)", color: "rose" };
    }

    return { label: "Belum Mulai / Belum Check-In", color: "slate" };
  };

  const getListItemStatusBadge = (item: any) => {
    const att = item.teacherAttendance;
    if (att) {
      if (att.status === "PRESENT") return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 border border-emerald-200 text-emerald-800">Hadir</span>;
      if (att.status === "LATE") return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-50 border border-amber-200 text-amber-800">Terlambat</span>;
      if (att.status === "SICK") return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-yellow-50 border border-yellow-200 text-yellow-800">Sakit</span>;
      if (att.status === "EXCUSED") return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-sky-50 border border-sky-200 text-sky-800">Izin</span>;
      if (att.status === "ABSENT") return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-50 border border-rose-200 text-rose-800">Alpa</span>;
    }

    // Overdue logic
    const [startHours, startMinutes] = item.period.startTime.split(":").map(Number);
    const targetStart = new Date(item.date);
    targetStart.setHours(startHours, startMinutes, 0, 0);
    const now = new Date();
    const isToday = now.toDateString() === targetStart.toDateString();
    const isOverdue = isToday && now.getTime() > targetStart.getTime() + 15 * 60 * 1000;
    const isPastDate = now.getTime() > targetStart.getTime() + 24 * 60 * 60 * 1000;
    const isPastOverdue = !isToday && isPastDate;

    if (isOverdue || isPastOverdue) {
      return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-50 border border-rose-200 text-rose-800">Kosong</span>;
    }

    return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-50 border border-slate-200 text-slate-600">Belum Absen</span>;
  };

  const displayList = showAll ? allAssignments : list;

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Holiday Info Banner (non-blocking, informational only) */}
      {holidayInfo && (
        <div className="flex items-start gap-3 p-4 bg-amber-50 border border-amber-200 rounded-xl text-amber-900">
          <span className="material-symbols-outlined text-[22px] shrink-0 mt-0.5 text-amber-600">event_busy</span>
          <div>
            <p className="text-label-md font-bold">KBM Libur pada Tanggal Ini</p>
            <p className="text-body-sm font-semibold mt-0.5">{holidayInfo.title}</p>
            {holidayInfo.description && (
              <p className="text-body-xs mt-1 opacity-80">{holidayInfo.description}</p>
            )}
            <p className="text-body-xs mt-1 opacity-70">Data penugasan di bawah adalah tampilan referensi — tidak ada kegiatan KBM aktif pada hari ini.</p>
          </div>
        </div>
      )}

      {/* Header and Filter */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-surface-container-lowest p-6 rounded-xl border border-outline-variant shadow-sm">
        <div>
          <h2 className="text-headline-md font-bold text-on-surface">Pemantauan Kelas & Guru Piket</h2>
          <p className="text-body-sm text-on-surface-variant mt-1">
            Pantau kehadiran guru kelas, unduh tugas belajar, dan dampingi kelas kosong hari ini.
          </p>
        </div>
        <div className="flex items-center gap-3 w-full md:w-auto">
          <label className="text-label-sm font-bold text-on-surface-variant uppercase tracking-wider shrink-0">Pilih Tanggal:</label>
          <input
            type="date"
            value={dateFilter}
            onChange={handleDateChange}
            className="w-full md:w-auto px-4 py-2 bg-surface-container border border-outline-variant rounded-lg text-body-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: List of Assignments */}
        <div className="lg:col-span-1 space-y-4">
          {/* Segmented Toggle Control */}
          <div className="flex gap-2 p-1 bg-surface-container rounded-lg border border-outline-variant/40">
            <button
              onClick={() => {
                setShowAll(false);
                if (list.length > 0) {
                  setSelectedId(list[0].id);
                } else {
                  setSelectedId(null);
                }
              }}
              className={`flex-1 py-2 text-xs font-bold rounded-md transition-all cursor-pointer text-center ${
                !showAll
                  ? "bg-primary text-on-primary shadow-sm"
                  : "text-on-surface-variant hover:bg-surface-container-high"
              }`}
            >
              Butuh Piket ({list.length})
            </button>
            <button
              onClick={() => {
                setShowAll(true);
                if (allAssignments.length > 0) {
                  setSelectedId(allAssignments[0].id);
                } else {
                  setSelectedId(null);
                }
              }}
              className={`flex-1 py-2 text-xs font-bold rounded-md transition-all cursor-pointer text-center ${
                showAll
                  ? "bg-primary text-on-primary shadow-sm"
                  : "text-on-surface-variant hover:bg-surface-container-high"
              }`}
            >
              Semua Jadwal ({allAssignments.length})
            </button>
          </div>

          <div className="bg-surface-container-low p-4 rounded-xl border border-outline-variant/60 flex items-center justify-between">
            <span className="text-title-medium font-bold text-on-surface flex items-center gap-2">
              <span className="material-symbols-outlined text-primary">
                {showAll ? "calendar_today" : "notifications_active"}
              </span>
              {showAll ? "Semua Kelas" : "Butuh Piket"}
            </span>
            <span className="text-label-sm font-semibold text-primary bg-primary/10 px-2.5 py-0.5 rounded-full">
              {displayList.length} Kelas
            </span>
          </div>

          {displayList.length === 0 ? (
            <div className="bg-surface-container-lowest p-8 rounded-xl border border-outline-variant text-center space-y-3">
              <span className="material-symbols-outlined text-[40px] text-primary opacity-45">
                verified
              </span>
              <p className="text-body-sm text-on-surface-variant font-medium">
                {showAll
                  ? "Tidak ada jadwal pelajaran untuk hari ini."
                  : "Alhamdulillah, tidak ada kelas kosong hari ini. Semua guru pengampu aktif mengajar."}
              </p>
            </div>
          ) : (
            <div className="space-y-3 overflow-y-auto max-h-[600px] pr-1">
              {displayList.map((item) => {
                const isSelected = item.id === selectedId;
                const isHandled = item.monitoringLogs?.some((l) => l.isCompleted);
                const hasTask = item.teacherTasks && item.teacherTasks.length > 0;

                return (
                  <button
                    key={item.id}
                    onClick={() => setSelectedId(item.id)}
                    className={`w-full text-left p-4 rounded-xl border transition-all cursor-pointer flex flex-col gap-3 ${
                      isSelected
                        ? "bg-primary-container/10 border-primary shadow-sm"
                        : "bg-surface-container-lowest border-outline-variant/60 hover:bg-surface-container-low"
                    }`}
                  >
                    <div className="flex justify-between items-start w-full">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-label-sm font-bold text-primary bg-primary/10 px-2 py-0.5 rounded">
                            JP {item.period.periodNumber}
                          </span>
                          {hasTask && (
                            <span className="text-[10px] font-bold text-tertiary bg-tertiary/10 px-2 py-0.5 rounded flex items-center gap-0.5">
                              <span className="material-symbols-outlined text-[12px]">description</span>
                              Tugas
                            </span>
                          )}
                        </div>
                        <h4 className="text-title-medium font-bold text-on-surface mt-2.5">
                          Kelas {item.class.name}
                        </h4>
                        <p className="text-body-sm text-on-surface-variant font-medium">
                          {item.subject.name}
                        </p>
                        <p className="text-[11px] text-on-surface-variant/80 font-semibold mt-1">
                          Guru: {item.assignedTeacher?.name || item.originalTeacher.name}
                        </p>
                      </div>

                      {/* Coverage Status */}
                      <div className="flex flex-col items-end gap-1.5">
                        {getListItemStatusBadge(item)}
                        {isHandled && (
                          <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-primary-container/20 text-primary">
                            Didampingi
                          </span>
                        )}
                      </div>
                    </div>

                    {item.reasonNeeded && (
                      <div className="border-t border-outline-variant/40 pt-2 text-[11px] text-on-surface-variant italic font-medium flex items-center gap-1">
                        <span className="material-symbols-outlined text-[13px] shrink-0">info</span>
                        <span className="truncate">{item.reasonNeeded}</span>
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Column: Piket Workspace */}
        <div className="lg:col-span-2">
          {!selectedId ? (
            <div className="bg-surface-container-lowest p-16 rounded-xl border border-outline-variant text-center space-y-3 h-full flex flex-col justify-center items-center">
              <span className="material-symbols-outlined text-[64px] text-on-surface-variant opacity-30">
                assignment_turned_in
              </span>
              <p className="text-body-md font-semibold text-on-surface-variant">
                Pilih sesi kelas di sebelah kiri untuk melihat detail atau melakukan pendampingan piket.
              </p>
            </div>
          ) : detailsLoading ? (
            <div className="bg-surface-container-lowest p-16 rounded-xl border border-outline-variant text-center space-y-4 h-full flex flex-col justify-center items-center">
              <span className="animate-spin inline-block w-10 h-10 border-4 border-primary border-t-transparent rounded-full"></span>
              <p className="text-body-sm text-on-surface-variant font-bold">Memuat detail pendampingan kelas...</p>
            </div>
          ) : detailsError ? (
            <div className="bg-surface-container-lowest p-16 rounded-xl border border-outline-variant text-center space-y-4">
              <span className="material-symbols-outlined text-[48px] text-error opacity-40">
                error
              </span>
              <p className="text-body-md font-semibold text-error">{detailsError}</p>
              <button
                onClick={() => fetchDetails(selectedId)}
                className="px-4 py-2 bg-primary text-on-primary rounded-lg text-label-sm font-bold hover:bg-surface-tint cursor-pointer"
              >
                Ulangi
              </button>
            </div>
          ) : selectedDetails ? (
            <div className="space-y-6">
              {/* Session Summary Card */}
              <div className="bg-surface-container-lowest p-6 rounded-xl border border-outline-variant shadow-sm space-y-4">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  <div>
                    <h3 className="text-headline-sm font-bold text-on-surface">
                      Detail Kelas {selectedDetails.class.name}
                    </h3>
                    <p className="text-body-sm text-on-surface-variant font-semibold mt-1">
                      Mata Pelajaran: {selectedDetails.subject.name} (JP {selectedDetails.period.periodNumber} — {selectedDetails.period.startTime} s.d {selectedDetails.period.endTime})
                    </p>
                  </div>
                  {activeLog && (
                    <span className="bg-primary-container/10 border border-primary/20 text-primary px-3 py-1 rounded-lg text-label-sm font-bold flex items-center gap-1">
                      <span className="material-symbols-outlined text-[16px]">check_circle</span>
                      Didampingi oleh: {activeLog.piketTeacher.name}
                    </span>
                  )}
                </div>

                {/* Teacher Status Info Card */}
                {(() => {
                  const statusInfo = getTeacherStatusInfo(selectedDetails);
                  if (!statusInfo) return null;
                  return (
                    <div className={`p-3.5 rounded-lg border flex items-center gap-2 text-body-sm font-medium ${
                      statusInfo.color === "emerald" ? "bg-emerald-50 border-emerald-200 text-emerald-800" :
                      statusInfo.color === "amber" ? "bg-amber-50 border-amber-200 text-amber-800" :
                      statusInfo.color === "yellow" ? "bg-yellow-50 border-yellow-200 text-yellow-800" :
                      statusInfo.color === "sky" ? "bg-sky-50 border-sky-200 text-sky-800" :
                      statusInfo.color === "rose" ? "bg-rose-50 border-rose-200 text-rose-800" :
                      "bg-slate-50 border-slate-200 text-slate-700"
                    }`}>
                      <span className="material-symbols-outlined shrink-0">
                        {statusInfo.color === "emerald" || statusInfo.color === "sky" ? "check_circle" : "info"}
                      </span>
                      <span>
                        <strong>Status Kehadiran Guru:</strong> {statusInfo.label}
                        {selectedDetails.teacherAttendance?.reason && ` — "${selectedDetails.teacherAttendance.reason}"`}
                      </span>
                    </div>
                  );
                })()}
              </div>

              {/* Show Teacher Task Box (Tugas Belajar Siswa) if the teacher is absent */}
              {selectedDetails.teacherAttendance && 
               (selectedDetails.teacherAttendance.status === "SICK" || 
                selectedDetails.teacherAttendance.status === "EXCUSED" || 
                selectedDetails.teacherAttendance.status === "ABSENT") ? (
                task ? (
                  <div className="bg-surface-container-low p-6 rounded-xl border border-outline-variant/60 shadow-sm space-y-4">
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="text-[10px] uppercase font-bold text-tertiary tracking-wider block">TUGAS BELAJAR DARI GURU PENGAMPU</span>
                        <h4 className="text-title-medium font-bold text-on-surface mt-1">{task.title}</h4>
                      </div>
                      {task.attachmentUrl && (
                        <a
                          href={task.attachmentUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="px-3.5 py-1.5 bg-tertiary text-on-tertiary hover:bg-tertiary/95 rounded-lg text-label-sm font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-[18px]">download</span>
                          Unduh Soal (PDF)
                        </a>
                      )}
                    </div>

                    <div className="bg-surface-container-lowest p-4 rounded-lg border border-outline-variant/50">
                      <p className="text-label-sm font-bold text-on-surface-variant mb-1 uppercase tracking-wider">Instruksi Tugas:</p>
                      <p className="text-body-md text-on-surface whitespace-pre-line leading-relaxed">
                        {task.description}
                      </p>
                    </div>

                    {task.notesForPiket && (
                      <div className="text-body-sm text-on-surface-variant font-medium flex items-start gap-1.5 bg-tertiary-container/10 p-3 rounded-lg border border-tertiary/20">
                        <span className="material-symbols-outlined text-tertiary text-[18px] shrink-0">chat_bubble</span>
                        <span><strong>Catatan Guru Absen untuk Piket:</strong> "{task.notesForPiket}"</span>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="bg-surface-container-low p-6 rounded-xl border border-outline-variant/60 text-center space-y-2">
                    <span className="material-symbols-outlined text-[32px] text-on-surface-variant opacity-40">
                      find_in_page
                    </span>
                    <p className="text-body-sm text-on-surface-variant font-bold">
                      Guru Pengampu tidak meninggalkan modul/instruksi tugas belajar.
                    </p>
                    <p className="text-[11px] text-on-surface-variant/80">
                      Berikan siswa tugas mandiri atau dampingi KBM sesuai arahan Kurikulum.
                    </p>
                  </div>
                )
              ) : null}

              {/* Student Attendance Table (Bypassed Coverage) */}
              <StudentAttendanceTable
                dailyAssignmentId={selectedDetails.id}
                students={selectedDetails.class.enrollments.map((e: any) => e.student)}
                initialAttendances={selectedDetails.studentAttendances}
                onSaveSuccess={() => fetchDetails(selectedDetails.id)}
                readOnly={currentUser.role !== "ADMIN" && currentUser.role !== "STAFF"}
              />

              {/* Piket Notes and Monitoring Log Form - Only show if teacher is NOT present */}
              {selectedDetails.teacherAttendance?.status !== "PRESENT" && 
               selectedDetails.teacherAttendance?.status !== "LATE" ? (
                <form onSubmit={handleSaveLogSubmit} className="bg-surface-container-lowest p-6 rounded-xl border border-outline-variant shadow-sm space-y-4">
                  <div className="flex justify-between items-center">
                    <h4 className="text-title-medium font-bold text-on-surface flex items-center gap-2">
                      <span className="material-symbols-outlined text-primary">edit_note</span>
                      Laporan Pemantauan Kelas Piket
                    </h4>
                    {currentUser.role !== "ADMIN" && currentUser.role !== "STAFF" && (
                      <span className="text-[11px] font-bold text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded">
                        Mode Lihat (Hanya Piket & Admin yang Bisa Mengedit)
                      </span>
                    )}
                  </div>

                  {logError && (
                    <div className="p-3 bg-error-container text-on-error-container text-body-sm rounded-lg flex items-center gap-2 font-medium">
                      <span className="material-symbols-outlined text-[20px]">error</span>
                      <span>{logError}</span>
                    </div>
                  )}
                  {logSuccess && (
                    <div className="p-3 bg-primary-container/10 border border-primary/20 text-primary text-body-sm rounded-lg flex items-center gap-2 font-medium">
                      <span className="material-symbols-outlined text-[20px]">check_circle</span>
                      <span>{logSuccess}</span>
                    </div>
                  )}

                  <div className="flex flex-col gap-1.5">
                    <label className="text-label-sm font-bold text-on-surface-variant uppercase tracking-wider">
                      Catatan Kondisi Kelas & Pengerjaan Tugas <span className="text-error">*</span>
                    </label>
                    <textarea
                      required
                      disabled={currentUser.role !== "ADMIN" && currentUser.role !== "STAFF"}
                      rows={3}
                      placeholder={currentUser.role !== "ADMIN" && currentUser.role !== "STAFF" ? "Tidak ada catatan." : "e.g. Kelas didampingi, murid kondusif mengerjakan tugas LKS Matematika halaman 40."}
                      value={piketNotes}
                      onChange={(e) => setPiketNotes(e.target.value)}
                      className={`w-full bg-surface text-body-sm border border-outline-variant rounded-lg px-3 py-2 focus:ring-1 focus:ring-primary focus:border-primary transition-all text-on-surface resize-none ${
                        currentUser.role !== "ADMIN" && currentUser.role !== "STAFF" ? "bg-surface-container-low opacity-75 cursor-default" : ""
                      }`}
                    />
                  </div>

                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="isCompleted"
                      disabled={currentUser.role !== "ADMIN" && currentUser.role !== "STAFF"}
                      checked={isCompleted}
                      onChange={(e) => setIsCompleted(e.target.checked)}
                      className={`w-4 h-4 text-primary bg-surface border border-outline-variant rounded focus:ring-primary focus:ring-1 ${
                        currentUser.role !== "ADMIN" && currentUser.role !== "STAFF" ? "cursor-default opacity-75" : "cursor-pointer"
                      }`}
                    />
                    <label htmlFor="isCompleted" className={`text-body-sm font-bold text-on-surface-variant ${
                      currentUser.role !== "ADMIN" && currentUser.role !== "STAFF" ? "cursor-default opacity-75" : "cursor-pointer"
                    }`}>
                      Tandai Pendampingan Selesai (Mengambil alih jadwal jam pelajaran ini)
                    </label>
                  </div>

                  {/* Hide submit button if readOnly */}
                  {(currentUser.role === "ADMIN" || currentUser.role === "STAFF") && (
                    <div className="flex justify-end pt-2">
                      <button
                        type="submit"
                        disabled={savingLog}
                        className="px-6 py-2.5 bg-primary text-on-primary rounded-lg text-label-md font-bold hover:bg-surface-tint active:scale-[0.98] transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
                      >
                        {savingLog ? (
                          <>
                            <span className="animate-spin inline-block w-4 h-4 border-2 border-on-primary border-t-transparent rounded-full"></span>
                            Menyimpan Laporan...
                          </>
                        ) : (
                          <>
                            <span className="material-symbols-outlined text-[20px]">check_box</span>
                            Simpan Laporan Piket
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </form>
              ) : (
                <div className="bg-surface-container-lowest p-6 rounded-xl border border-outline-variant shadow-sm text-center text-body-sm text-on-surface-variant font-medium flex items-center justify-center gap-2">
                  <span className="material-symbols-outlined text-emerald-600">verified</span>
                  <span>Guru pengampu telah hadir di kelas. Pendampingan piket tidak diperlukan.</span>
                </div>
              )}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
