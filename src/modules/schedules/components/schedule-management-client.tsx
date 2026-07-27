"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { DayOfWeek } from "@prisma/client";
import { CreateScheduleInput } from "../schemas/schedule.schema";
import {
  createScheduleAction,
  updateScheduleAction,
  deleteScheduleAction,
  getSchedulesAction,
  createPeriodAction,
  updatePeriodAction,
  deletePeriodAction,
  savePiketScheduleAction,
} from "../actions/schedule.action";
import { ScheduleImportModal } from "./schedule-import-modal";
import {
  ScheduleFormModal,
  SimpleClass,
  SimpleTeacher,
  SimpleSubject,
  SimplePeriod,
  ScheduleWithDetails,
  SimpleScheduleSet,
  SimpleExamRoom,
} from "./schedule-form-modal";
import { DailyGeneratorControl } from "./daily-generator-control";
import { createScheduleSetAction } from "@/src/modules/schedule-sets/actions/create-schedule-set.action";
import { setActiveScheduleSetAction } from "@/src/modules/schedule-sets/actions/set-active-schedule-set.action";
import { deleteScheduleSetAction } from "@/src/modules/schedule-sets/actions/delete-schedule-set.action";
import { getWeekHolidaysAction, WeekHolidaysMap } from "@/src/modules/academic-calendar/actions/get-week-holidays.action";

interface ScheduleManagementClientProps {
  initialData: {
    activeSemester: {
      id: string;
      name: string;
      academicYear: string;
    } | null;
    scheduleSets: SimpleScheduleSet[];
    activeScheduleSetId: string | null;
    schedules: Array<
      ScheduleWithDetails & {
        class: SimpleClass;
        teacher: SimpleTeacher;
        subject: SimpleSubject;
        period: SimplePeriod;
        examRoom?: { id: string; name: string } | null;
      }
    >;
    piketSchedules?: Array<{
      id: string;
      dayOfWeek: DayOfWeek;
      teacherId: string;
      teacher: {
        id: string;
        name: string;
        code: string | null;
      };
    }>;
  };
  classes: SimpleClass[];
  teachers: SimpleTeacher[];
  subjects: SimpleSubject[];
  periods: SimplePeriod[];
  examRooms: SimpleExamRoom[];
  userRole?: string;
  weekHolidays?: WeekHolidaysMap;
  initialDateStr?: string;
}

const dayList: DayOfWeek[] = [
  DayOfWeek.MONDAY,
  DayOfWeek.TUESDAY,
  DayOfWeek.WEDNESDAY,
  DayOfWeek.THURSDAY,
  DayOfWeek.FRIDAY,
  DayOfWeek.SATURDAY,
];

const dayLabelMap: Record<DayOfWeek, string> = {
  [DayOfWeek.MONDAY]: "Senin",
  [DayOfWeek.TUESDAY]: "Selasa",
  [DayOfWeek.WEDNESDAY]: "Rabu",
  [DayOfWeek.THURSDAY]: "Kamis",
  [DayOfWeek.FRIDAY]: "Jumat",
  [DayOfWeek.SATURDAY]: "Sabtu",
};

export function ScheduleManagementClient({
  initialData,
  classes,
  teachers,
  subjects,
  periods,
  examRooms,
  userRole = "TEACHER",
  weekHolidays: initialWeekHolidays = {},
  initialDateStr,
}: ScheduleManagementClientProps) {
  const isReadOnly = userRole === "TEACHER" || userRole === "STAFF";
  const router = useRouter();
  const [selectedClassId, setSelectedClassId] = useState<string>(classes[0]?.id || "");
  const [schedules, setSchedules] = useState(initialData.schedules);
  const [activeSemester] = useState(initialData.activeSemester);
  const [scheduleSets, setScheduleSets] = useState<SimpleScheduleSet[]>(initialData.scheduleSets);
  
  // Set default activeSetId to active set, or first set, or null if empty
  const [activeSetId, setActiveSetId] = useState<string | null>(() => {
    if (initialData.activeScheduleSetId) return initialData.activeScheduleSetId;
    const systemActive = initialData.scheduleSets.find((s) => s.isActive);
    if (systemActive) return systemActive.id;
    return initialData.scheduleSets[0]?.id || null;
  });

  const [dbActiveSetId, setDbActiveSetId] = useState<string | null>(
    initialData.scheduleSets.find((s) => s.isActive)?.id || null
  );
  
  // Dynamic Periods State
  const [periodsList, setPeriodsList] = useState<SimplePeriod[]>(periods);

  // Piket schedules harian state
  const [piketSchedules, setPiketSchedules] = useState<Array<{
    id: string;
    dayOfWeek: DayOfWeek;
    teacherId: string;
    teacher: {
      id: string;
      name: string;
      code: string | null;
    };
  }>>(initialData.piketSchedules || []);

  // Week Holidays State for Matrix overlay
  const [weekHolidays, setWeekHolidays] = useState<WeekHolidaysMap>(initialWeekHolidays);
  const todayStr = new Date().toLocaleDateString("en-CA");
  const [matrixDateStr, setMatrixDateStr] = useState<string>(initialDateStr || todayStr);
  const [holidayLoading, setHolidayLoading] = useState(false);

  const handleMatrixDateChange = async (newDate: string) => {
    setMatrixDateStr(newDate);
    setHolidayLoading(true);
    try {
      const res = await getWeekHolidaysAction(newDate);
      if (res.success && res.data) {
        setWeekHolidays(res.data);
      }
    } finally {
      setHolidayLoading(false);
    }
    router.push(`/dashboard/schedules?date=${newDate}`, { scroll: false });
  };

  // New ScheduleSet Modal State
  const [showSetModal, setShowSetModal] = useState(false);
  const [setName, setSetName] = useState("");
  const [setTypeVal, setSetTypeVal] = useState<"REGULAR" | "EXAM">("REGULAR");
  const [isActiveSet, setIsActiveSet] = useState(false);
  const [isSetLoading, setIsSetLoading] = useState(false);
  const [setErrorSet, setSetError] = useState("");

  // Period Manager Modal State
  const [showPeriodModal, setShowPeriodModal] = useState(false);
  const [editingPeriod, setEditingPeriod] = useState<SimplePeriod | null>(null);
  const [periodNumber, setPeriodNumber] = useState<string>("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [isBreak, setIsBreak] = useState(false);
  const [periodError, setPeriodError] = useState("");
  const [periodLoading, setPeriodLoading] = useState(false);

  // Schedule Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  const [modalInitialData, setModalInitialData] = useState<ScheduleWithDetails | null>(null);

  // Quick Cell Add State
  const [quickAddDetails, setQuickAddDetails] = useState<{
    dayOfWeek: DayOfWeek;
    periodId: string;
  } | null>(null);

  // Card Detail Modal State (Click / Tap on schedule card for any role)
  const [selectedDetailCard, setSelectedDetailCard] = useState<typeof schedules[0] | null>(null);

  const filteredSchedules = schedules.filter((s) => s.classId === selectedClassId);

  // Organize schedules by periodId and dayOfWeek for easy lookups
  const scheduleMap = new Map<string, typeof schedules[0]>();
  filteredSchedules.forEach((s) => {
    scheduleMap.set(`${s.periodId}_${s.dayOfWeek}`, s);
  });

  const handleSelectSet = async (setId: string | null) => {
    if (!setId) return;
    setActiveSetId(setId);
    const res = await getSchedulesAction(setId);
    if (res.success && res.data) {
      setSchedules(res.data.schedules);
      setPeriodsList(res.data.periods || []);
      setPiketSchedules(res.data.piketSchedules || []);
    }
  };

  const handleSavePiket = async (day: DayOfWeek, teacherId: string) => {
    if (!activeSetId) return;

    try {
      const res = await savePiketScheduleAction(activeSetId, day, teacherId);
      if (res.success) {
        const teacherObj = teachers.find((t) => t.id === teacherId);
        setPiketSchedules((prev) => {
          const filtered = prev.filter((p) => p.dayOfWeek !== day);
          if (!teacherId || !teacherObj) return filtered;
          return [
            ...filtered,
            {
              id: res.data?.data?.id || Math.random().toString(),
              dayOfWeek: day,
              teacherId,
              teacher: {
                id: teacherId,
                name: teacherObj.name,
                code: teacherObj.code || null,
              },
            },
          ];
        });
      } else {
        alert(res.error || "Gagal menyimpan jadwal piket.");
      }
    } catch (err) {
      alert("Terjadi kesalahan koneksi saat menyimpan jadwal piket.");
    }
  };

  const handleSetActiveSet = async (setId: string) => {
    if (!activeSemester) return;
    if (
      !confirm(
        "Apakah Anda yakin ingin mengaktifkan set jadwal ini? Hal ini akan merubah acuan jadwal absensi harian."
      )
    )
      return;

    const res = await setActiveScheduleSetAction(setId, activeSemester.id);
    if (res.success) {
      setDbActiveSetId(setId);
      setScheduleSets((prev) =>
        prev.map((s) => ({ ...s, isActive: s.id === setId }))
      );
    } else {
      alert(res.error || "Gagal mengaktifkan set jadwal.");
    }
  };

  const handleCreateSet = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeSemester) return;
    setSetError("");
    setIsSetLoading(true);

    const res = await createScheduleSetAction({
      name: setName,
      type: setTypeVal,
      isActive: isActiveSet,
      semesterId: activeSemester.id,
    });

    if (res.success && res.data) {
      const newSet = res.data;
      setScheduleSets((prev) => [...prev, newSet]);
      
      // Auto-select if it's the only set or chosen to be active
      if (scheduleSets.length === 0 || isActiveSet || !activeSetId) {
        setActiveSetId(newSet.id);
        const schedRes = await getSchedulesAction(newSet.id);
        if (schedRes.success && schedRes.data) {
          setSchedules(schedRes.data.schedules);
          setPeriodsList(schedRes.data.periods || []);
          setPiketSchedules(schedRes.data.piketSchedules || []);
        }
      }
      
      if (isActiveSet) {
        setDbActiveSetId(newSet.id);
        setScheduleSets((prev) =>
          prev.map((s) => ({ ...s, isActive: s.id === newSet.id }))
        );
      }
      setSetName("");
      setSetTypeVal("REGULAR");
      setIsActiveSet(false);
      setShowSetModal(false);
    } else {
      setSetError(res.error || "Gagal membuat set jadwal.");
    }
    setIsSetLoading(false);
  };

  const handleDeleteSet = async (id: string, name: string) => {
    if (
      !confirm(
        `Apakah Anda yakin ingin menghapus set jadwal "${name}"? Seluruh entri jadwal pelajaran di dalam set ini akan ikut terhapus secara permanen.`
      )
    )
      return;

    const res = await deleteScheduleSetAction(id);
    if (res.success) {
      const updatedSets = scheduleSets.filter((s) => s.id !== id);
      setScheduleSets(updatedSets);
      
      if (activeSetId === id) {
        const nextSetId = updatedSets[0]?.id || null;
        setActiveSetId(nextSetId);
        if (nextSetId) {
          const schedRes = await getSchedulesAction(nextSetId);
          if (schedRes.success && schedRes.data) {
            setSchedules(schedRes.data.schedules);
            setPeriodsList(schedRes.data.periods || []);
            setPiketSchedules(schedRes.data.piketSchedules || []);
          }
        } else {
          setSchedules([]);
          setPeriodsList([]);
        }
      }
    } else {
      alert(res.error || "Gagal menghapus set jadwal.");
    }
  };

  const handleCreateOrUpdatePeriod = async (e: React.FormEvent) => {
    e.preventDefault();
    setPeriodError("");
    setPeriodLoading(true);

    if (!activeSetId) return;
    const input = {
      periodNumber: isBreak ? null : parseInt(periodNumber, 10),
      startTime,
      endTime,
      isBreak,
      scheduleSetId: activeSetId,
    };
 
    try {
      if (editingPeriod) {
        const res = await updatePeriodAction(editingPeriod.id, input);
        if (res.success && res.data) {
          setPeriodsList((prev) =>
            prev
              .map((p) => (p.id === editingPeriod.id ? res.data : p))
              .sort((a, b) => a.startTime.localeCompare(b.startTime))
          );
          setEditingPeriod(null);
          setPeriodNumber("");
          setStartTime("");
          setEndTime("");
          setIsBreak(false);
        } else {
          setPeriodError(res.error || "Gagal mengubah Jam Pelajaran.");
        }
      } else {
        const res = await createPeriodAction(input);
        if (res.success && res.data) {
          setPeriodsList((prev) =>
            [...prev, res.data].sort((a, b) => a.startTime.localeCompare(b.startTime))
          );
          setPeriodNumber("");
          setStartTime("");
          setEndTime("");
          setIsBreak(false);
        } else {
          setPeriodError(res.error || "Gagal menambahkan Jam Pelajaran.");
        }
      }
    } catch (err: unknown) {
      setPeriodError("Terjadi kesalahan koneksi server.");
    } finally {
      setPeriodLoading(false);
    }
  };

  const handleDeletePeriod = async (id: string, num: number | null) => {
    if (
      !confirm(
        num !== null
          ? `Apakah Anda yakin ingin menghapus JP ${num}? Jadwal yang menggunakan JP ini akan ikut terpengaruh.`
          : `Apakah Anda yakin ingin menghapus waktu istirahat ini?`
      )
    )
      return;
 
    const res = await deletePeriodAction(id);
    if (res.success) {
      setPeriodsList((prev) => prev.filter((p) => p.id !== id));
    } else {
      alert(res.error || "Gagal menghapus Jam Pelajaran.");
    }
  };

  const handleOpenAddModal = () => {
    if (!activeSetId) return;
    setModalInitialData(null);
    setQuickAddDetails(null);
    setIsModalOpen(true);
  };

  const handleOpenQuickAddModal = (day: DayOfWeek, periodId: string) => {
    if (!activeSetId) return;
    setModalInitialData(null);
    setQuickAddDetails({ dayOfWeek: day, periodId });
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (schedule: typeof schedules[0]) => {
    setModalInitialData({
      id: schedule.id,
      dayOfWeek: schedule.dayOfWeek,
      periodId: schedule.periodId,
      classId: schedule.classId,
      subjectId: schedule.subjectId,
      teacherId: schedule.teacherId,
      scheduleSetId: schedule.scheduleSetId,
      examRoomId: schedule.examRoomId,
    });
    setQuickAddDetails(null);
    setIsModalOpen(true);
  };

  const handleDeleteSchedule = async (id: string) => {
    if (!confirm("Apakah Anda yakin ingin menghapus jadwal ini?")) return;

    try {
      const res = await deleteScheduleAction(id);
      if (res.success) {
        setSchedules((prev) => prev.filter((s) => s.id !== id));
      } else {
        alert(res.error || "Gagal menghapus jadwal.");
      }
    } catch (err: unknown) {
      alert("Terjadi kesalahan koneksi server saat menghapus jadwal.");
    }
  };

  const handleFormSubmit = async (data: CreateScheduleInput, id?: string): Promise<boolean> => {
    try {
      if (id) {
        // Update
        const res = await updateScheduleAction(id, data);
        if (res.success && res.data) {
          const refetched = await getSchedulesAction(activeSetId);
          if (refetched.success && refetched.data) {
            setSchedules(refetched.data.schedules);
          }
          return true;
        } else {
          throw new Error(res.error || "Gagal memperbarui jadwal.");
        }
      } else {
        // Create
        const res = await createScheduleAction(data);
        if (res.success && res.data) {
          const refetched = await getSchedulesAction(activeSetId);
          if (refetched.success && refetched.data) {
            setSchedules(refetched.data.schedules);
          }
          return true;
        } else {
          throw new Error(res.error || "Gagal membuat jadwal baru.");
        }
      }
    } catch (err: unknown) {
      throw err;
    }
  };

  // Helper properties to send to the modal for quick additions
  const modalQuickProps = quickAddDetails
    ? {
        initialData: {
          id: "",
          dayOfWeek: quickAddDetails.dayOfWeek,
          periodId: quickAddDetails.periodId,
          classId: selectedClassId,
          subjectId: "",
          teacherId: "",
          scheduleSetId: activeSetId || "",
          examRoomId: "",
        },
      }
    : {};

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-headline-lg font-headline-lg text-on-surface">Jadwal Pelajaran</h2>
          <p className="text-body-sm font-body-sm text-on-surface-variant">
            {activeSemester
              ? `Tahun Ajaran ${activeSemester.academicYear} — Semester ${activeSemester.name}`
              : "Belum ada Semester Aktif yang dikonfigurasi."}
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
          <div className="shrink-0">
            <select
              value={selectedClassId}
              onChange={(e) => setSelectedClassId(e.target.value)}
              className="w-full px-4 py-2 bg-surface-container border border-outline-variant rounded-lg text-body-sm font-semibold text-on-surface-variant focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary cursor-pointer transition-all"
            >
              <option value="">-- Pilih Kelas --</option>
              {classes.map((c) => (
                <option key={c.id} value={c.id}>
                  Kelas {c.name}
                </option>
              ))}
            </select>
          </div>
          {selectedClassId && !isReadOnly && (
            <button
              onClick={() => setShowImportModal(true)}
              disabled={scheduleSets.length === 0}
              className="flex items-center justify-center gap-2 border border-emerald-600 hover:bg-emerald-50 text-emerald-700 px-4 py-2 rounded-lg text-label-md font-bold active:scale-[0.98] transition-all shadow-sm cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <span className="material-symbols-outlined text-[20px]">publish</span>
              Import Jadwal Kelas
            </button>
          )}
          {!isReadOnly && (
            <button
              onClick={handleOpenAddModal}
              disabled={scheduleSets.length === 0}
              className="flex items-center justify-center gap-2 bg-primary text-on-primary px-4 py-2 rounded-lg text-label-md font-bold hover:bg-surface-tint active:scale-[0.98] transition-all shadow-sm cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <span className="material-symbols-outlined text-[20px]">add</span>
              Tambah Jadwal
            </button>
          )}
        </div>
      </div>

      {/* Schedule Sets Tab Bar */}
      <div className="bg-surface-container-lowest p-4 rounded-xl border border-outline-variant shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2 items-center">
          {scheduleSets.length === 0 ? (
            <span className="text-body-sm text-on-surface-variant italic font-medium">
              Belum ada set jadwal dibuat.
            </span>
          ) : (
            scheduleSets.map((set) => {
              const isSelected = activeSetId === set.id;
              const isSystemActive = set.isActive;
              return (
                <div key={set.id} className="flex items-center gap-1 bg-surface-container border border-outline-variant rounded-lg pr-1 hover:bg-surface-container-high transition-all">
                  <button
                    onClick={() => handleSelectSet(set.id)}
                    className={`pl-4 pr-2 py-2.5 text-body-sm font-semibold border-0 rounded-l-lg transition-all cursor-pointer flex items-center gap-2 ${
                      isSelected
                        ? "bg-primary text-on-primary shadow-sm h-full"
                        : "bg-transparent text-on-surface hover:text-on-surface"
                    }`}
                  >
                    <span>{set.name}</span>
                    <span
                      className={`inline-flex px-1.5 py-0.5 rounded text-[10px] uppercase font-bold ${
                        set.type === "EXAM"
                          ? isSelected
                            ? "bg-amber-800 text-amber-100"
                            : "bg-amber-100 text-amber-800"
                          : isSelected
                          ? "bg-primary-container text-on-primary-container"
                          : "bg-primary-container/20 text-primary"
                      }`}
                    >
                      {set.type === "EXAM" ? "Ujian" : "Reguler"}
                    </span>
                    {isSystemActive && (
                      <span
                        className="w-2.5 h-2.5 rounded-full bg-emerald-400 border border-white"
                        title="Aktif di sistem"
                      ></span>
                    )}
                  </button>

                  {isSelected && !isSystemActive && activeSemester && !isReadOnly && (
                    <button
                      onClick={() => handleSetActiveSet(set.id)}
                      className="px-2 py-1 text-xs bg-emerald-600 hover:bg-emerald-700 text-white rounded font-bold cursor-pointer transition-colors shadow-sm"
                    >
                      Aktif
                    </button>
                  )}

                  {!isReadOnly && (
                    <button
                      onClick={() => handleDeleteSet(set.id, set.name)}
                      className="p-1 text-on-surface-variant hover:text-error rounded-lg hover:bg-error-container/20 cursor-pointer transition-all"
                      title="Hapus set jadwal"
                    >
                      <span className="material-symbols-outlined text-[16px]">close</span>
                    </button>
                  )}
                </div>
              );
            })
          )}
        </div>

        {!isReadOnly && (
          <div className="flex gap-2">
            {activeSemester && (
              <button
                onClick={() => setShowPeriodModal(true)}
                className="flex items-center justify-center gap-1.5 px-4 py-2 border border-outline-variant text-on-surface-variant hover:bg-surface-container rounded-lg text-body-sm font-bold transition-all cursor-pointer shrink-0"
              >
                <span className="material-symbols-outlined text-[18px]">schedule</span>
                Manajemen JP
              </button>
            )}

            {activeSemester && (
              <button
                onClick={() => setShowSetModal(true)}
                className="flex items-center justify-center gap-1.5 px-4 py-2 border border-primary text-primary hover:bg-primary/5 rounded-lg text-body-sm font-bold transition-all cursor-pointer shrink-0"
              >
                <span className="material-symbols-outlined text-[18px]">add_circle</span>
                Set Jadwal Baru
              </button>
            )}
          </div>
        )}
      </div>

      {/* Grid Layout: Timetable Grid on Left (or full width), Daily Generator on Right */}
      <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
        <div className={`${isReadOnly ? "xl:col-span-4" : "xl:col-span-3"} space-y-4`}>
          {scheduleSets.length === 0 ? (
            <div className="bg-surface-container-lowest p-12 rounded-xl border border-outline-variant text-center space-y-3">
              <span className="material-symbols-outlined text-[48px] text-primary opacity-50">
                calendar_today
              </span>
              <h3 className="text-title-medium font-bold text-on-surface">Belum ada Set Jadwal Pelajaran</h3>
              <p className="text-body-md font-medium text-on-surface-variant max-w-md mx-auto">
                Silakan buat set jadwal pelajaran baru terlebih dahulu (misal: "Jadwal Reguler") dengan menekan tombol **"Set Jadwal Baru"** di atas.
              </p>
            </div>
          ) : !selectedClassId ? (
            <div className="bg-surface-container-lowest p-12 rounded-xl border border-outline-variant text-center space-y-3">
              <span className="material-symbols-outlined text-[48px] text-on-surface-variant opacity-50">
                school
              </span>
              <p className="text-body-md font-medium text-on-surface-variant">
                Pilih kelas di dropdown pojok kanan atas untuk melihat matriks jadwal pelajaran.
              </p>
            </div>
          ) : classes.length === 0 ? (
            <div className="bg-surface-container-lowest p-12 rounded-xl border border-outline-variant text-center space-y-3">
              <span className="material-symbols-outlined text-[48px] text-error opacity-50">
                warning
              </span>
              <p className="text-body-md font-medium text-on-surface-variant">
                Belum ada data kelas. Harap tambahkan kelas terlebih dahulu di halaman manajemen kelas.
              </p>
            </div>
          ) : (
            <div className="bg-surface-container-lowest rounded-xl border border-outline-variant shadow-sm overflow-hidden">
              <div className="px-6 py-4 border-b border-outline-variant bg-surface-container-low flex items-center justify-between gap-4">
                <span className="text-title-medium font-bold text-on-surface">
                  Matriks Mingguan — Kelas {classes.find((c) => c.id === selectedClassId)?.name}
                </span>
                <div className="flex items-center gap-3">
                  {holidayLoading && (
                    <span className="text-label-xs text-on-surface-variant animate-pulse">Memuat...</span>
                  )}
                  <div className="flex items-center gap-2">
                    <label className="text-label-xs font-bold text-on-surface-variant uppercase shrink-0">
                      Tanggal Referensi:
                    </label>
                    <input
                      type="date"
                      value={matrixDateStr}
                      onChange={(e) => handleMatrixDateChange(e.target.value)}
                      className="px-3 py-1.5 bg-surface border border-outline-variant rounded-lg text-body-xs focus:outline-none focus:ring-2 focus:ring-primary/20 cursor-pointer"
                    />
                  </div>
                  {!isReadOnly && (
                    <span className="text-label-sm text-on-surface-variant hidden md:block">
                      Klik tanda tambah (+) pada sel kosong untuk mengisi jadwal
                    </span>
                  )}
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse table-fixed min-w-[700px]">
                  <thead>
                    <tr className="bg-surface-container-low text-on-surface-variant border-b border-outline-variant">
                      <th className="px-3 py-3 text-center text-label-sm font-bold w-[120px] border-r border-outline-variant/60">
                        Jam Pelajaran
                      </th>
                      {dayList.map((day) => {
                        const holiday = weekHolidays[day];
                        return (
                          <th
                            key={day}
                            className={`px-2 py-3 text-center text-label-sm font-bold border-r border-outline-variant/60 last:border-r-0 ${
                              holiday ? "bg-error-container/20" : ""
                            }`}
                          >
                            <span className={holiday ? "text-error" : ""}>{dayLabelMap[day]}</span>
                            {holiday && (
                              <div className="mt-0.5">
                                <span
                                  className="inline-block px-1.5 py-0.5 text-[9px] font-extrabold rounded uppercase tracking-wide"
                                  style={{
                                    background: holiday.color ? `${holiday.color}30` : "rgba(220,38,38,0.12)",
                                    color: holiday.color ?? "#dc2626",
                                    border: `1px solid ${holiday.color ? `${holiday.color}60` : "rgba(220,38,38,0.3)"}`,
                                  }}
                                >
                                  LIBUR
                                </span>
                                <p className="text-[8px] text-error/80 mt-0.5 font-semibold leading-tight max-w-[80px] mx-auto truncate" title={holiday.title}>
                                  {holiday.title}
                                </p>
                              </div>
                            )}
                          </th>
                        );
                      })}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline-variant/50">
                    {/* Baris Guru Piket Harian */}
                    <tr className="bg-surface-container-low/10 h-[64px] hover:bg-surface-bright/40 transition-colors">
                      <td className="px-3 py-2 text-center border-r border-outline-variant/60 font-semibold bg-surface-container-low/30">
                        <p className="text-label-md text-primary font-bold">Guru Piket</p>
                        <p className="text-[10px] text-on-surface-variant mt-0.5 font-medium">
                          Harian
                        </p>
                      </td>
                      {dayList.map((day) => {
                        const piketRecord = piketSchedules.find((p) => p.dayOfWeek === day);
                        const selectedTeacherId = piketRecord?.teacherId || "";

                        return (
                          <td
                            key={day}
                            className="p-2 border-r border-outline-variant/60 last:border-r-0 text-center align-middle"
                          >
                            {isReadOnly ? (
                              piketRecord ? (
                                <div className="text-xs font-bold text-primary bg-primary-container/20 border border-primary-container/30 rounded-lg py-1.5 px-2.5 inline-block">
                                  {piketRecord.teacher.name} {piketRecord.teacher.code && `(${piketRecord.teacher.code})`}
                                </div>
                              ) : (
                                <span className="text-xs text-on-surface-variant/40 italic">Belum diplot</span>
                              )
                            ) : (
                              <select
                                value={selectedTeacherId}
                                onChange={(e) => handleSavePiket(day, e.target.value)}
                                className="w-full text-xs font-semibold bg-surface border border-outline-variant rounded p-1.5 focus:ring-1 focus:ring-primary focus:border-primary text-on-surface transition-all cursor-pointer"
                              >
                                <option value="">-- Pilih Piket --</option>
                                {teachers.map((t) => (
                                  <option key={t.id} value={t.id}>
                                    {t.name} {t.code && `(${t.code})`}
                                  </option>
                                ))}
                              </select>
                            )}
                          </td>
                        );
                      })}
                    </tr>

                    {periodsList.map((period) => {
                      if (period.isBreak) {
                        return (
                          <tr key={period.id} className="bg-surface-container-low/20 h-[64px]">
                            <td className="px-3 py-2 text-center border-r border-outline-variant/60 font-semibold bg-surface-container-low/30">
                              <p className="text-label-md text-secondary font-bold">Istirahat</p>
                              <p className="text-[10px] text-on-surface-variant mt-0.5 font-medium">
                                {period.startTime} - {period.endTime}
                              </p>
                            </td>
                            <td colSpan={6} className="px-6 py-2 text-center text-label-md font-bold text-on-surface-variant/70 tracking-[0.2em] bg-surface-container-low/10 italic">
                              ☀️ ISTIRAHAT
                            </td>
                          </tr>
                        );
                      }

                      return (
                        <tr key={period.id} className="hover:bg-surface-bright/40 transition-colors h-[84px]">
                          <td className="px-3 py-2 text-center border-r border-outline-variant/60 font-semibold bg-surface-container-low/30">
                            <p className="text-label-md text-primary font-bold">JP {period.periodNumber}</p>
                            <p className="text-[10px] text-on-surface-variant mt-0.5 font-medium">
                              {period.startTime} - {period.endTime}
                            </p>
                          </td>

                          {dayList.map((day) => {
                            const item = scheduleMap.get(`${period.id}_${day}`);
                            const holiday = weekHolidays[day];

                            if (holiday) {
                              return (
                                <td
                                  key={day}
                                  className="p-2 border-r border-outline-variant/60 last:border-r-0 relative"
                                  style={{ background: holiday.color ? `${holiday.color}10` : "rgba(220,38,38,0.05)" }}
                                >
                                  {/* Holiday overlay */}
                                  <div className="h-[64px] rounded-lg flex flex-col items-center justify-center gap-1"
                                    style={{
                                      background: holiday.color ? `${holiday.color}15` : "rgba(220,38,38,0.08)",
                                      border: `1px dashed ${holiday.color ?? "#dc2626"}50`,
                                    }}
                                  >
                                    <span
                                      className="text-[9px] font-extrabold px-2 py-0.5 rounded uppercase tracking-widest"
                                      style={{
                                        color: holiday.color ?? "#dc2626",
                                        background: holiday.color ? `${holiday.color}20` : "rgba(220,38,38,0.1)",
                                      }}
                                    >
                                      LIBUR
                                    </span>
                                    {item && (
                                      <span className="text-[9px] text-on-surface-variant/50 line-through font-semibold">
                                        {item.teacher.code}-{item.subject.code}
                                      </span>
                                    )}
                                  </div>
                                </td>
                              );
                            }

                            if (item) {
                              const isNonKbm = item.subject.isNonKbm;
                              return (
                                <td
                                  key={day}
                                  className="p-2 border-r border-outline-variant/60 last:border-r-0 relative group"
                                >
                                  {/* Rich Floating Hover Tooltip (Desktop) */}
                                  <div className="hidden md:block pointer-events-none absolute bottom-[calc(100%+6px)] left-1/2 -translate-x-1/2 z-50 w-60 p-3 bg-surface-container-highest border border-outline-variant rounded-xl shadow-2xl opacity-0 scale-95 group-hover:opacity-100 group-hover:scale-100 transition-all duration-200 ease-out">
                                    <div className="space-y-1.5 text-left">
                                      <div className="flex items-center justify-between border-b border-outline-variant/40 pb-1">
                                        <span className="text-[10px] font-extrabold uppercase tracking-wider text-primary">
                                          {dayLabelMap[item.dayOfWeek]} • JP {period.periodNumber}
                                        </span>
                                        <span className="text-[9px] text-on-surface-variant font-mono font-bold bg-surface-container px-1.5 py-0.5 rounded border border-outline-variant/30">
                                          {period.startTime} - {period.endTime}
                                        </span>
                                      </div>

                                      {isNonKbm ? (
                                        <div>
                                          <p className="text-label-xs font-extrabold text-amber-900">🕌 {item.subject.name}</p>
                                          {item.subject.description && (
                                            <p className="text-[10px] text-on-surface-variant italic mt-0.5 leading-snug">{item.subject.description}</p>
                                          )}
                                        </div>
                                      ) : (
                                        <div className="space-y-1">
                                          <div className="text-body-xs leading-tight">
                                            <span className="font-bold text-on-surface">Guru:</span>{" "}
                                            <span className="text-primary font-bold">
                                              {item.teacher.name} {item.teacher.code ? `(Kode: ${item.teacher.code})` : ""}
                                            </span>
                                          </div>
                                          <div className="text-body-xs leading-tight">
                                            <span className="font-bold text-on-surface">Mapel:</span>{" "}
                                            <span className="text-on-surface-variant font-bold">
                                              {item.subject.name} {item.subject.code ? `(Kode: ${item.subject.code})` : ""}
                                            </span>
                                          </div>
                                        </div>
                                      )}

                                      {item.examRoom && (
                                        <div className="text-[10px] font-bold text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200 w-fit">
                                          🏛️ Ruang: {item.examRoom.name}
                                        </div>
                                      )}
                                      {(item.linkedScheduleId || (item.linkedBy && item.linkedBy.length > 0)) && (
                                        <div className="text-[10px] font-bold text-teal-700 bg-teal-50 px-1.5 py-0.5 rounded border border-teal-200 w-fit">
                                          🔗 Kelas Gabung
                                        </div>
                                      )}

                                      <div className="pt-1 border-t border-outline-variant/30 text-[9px] text-on-surface-variant/70 text-center font-medium">
                                        💡 Klik / Tap untuk detail lengkap
                                      </div>
                                    </div>
                                  </div>

                                  {/* Schedule Card Container */}
                                  <div
                                    onClick={() => setSelectedDetailCard(item)}
                                    title={`Klik/Tap untuk detail\n${isNonKbm ? item.subject.name : `${item.teacher.name} (${item.teacher.code || "?"}) - ${item.subject.name} (${item.subject.code || "?"})`}`}
                                    className={`h-full border rounded-lg p-2 flex flex-col justify-between text-left select-none transition-all cursor-pointer hover:shadow-md hover:scale-[1.02] active:scale-[0.98] ${
                                      isNonKbm 
                                        ? "bg-amber-50 border-amber-300 hover:bg-amber-100/80" 
                                        : "bg-primary-container/10 border border-primary/20 hover:bg-primary-container/20"
                                    }`}
                                  >
                                    <div>
                                      {isNonKbm ? (
                                        <div className="text-center py-1 flex flex-col items-center">
                                          <span className="text-[14px]">🕌</span>
                                          <h4 className="text-[10px] font-extrabold text-amber-900 leading-tight">
                                            {item.subject.name}
                                          </h4>
                                        </div>
                                      ) : (
                                        <h4 className="text-body-md font-bold text-primary text-center py-1">
                                          {item.teacher.code || "?"}-{item.subject.code || "?"}
                                        </h4>
                                      )}
                                      {!isNonKbm && (item.linkedScheduleId || (item.linkedBy && item.linkedBy.length > 0)) && (
                                        <p className="text-[9px] font-bold text-teal-700 bg-teal-50 px-1 py-0.5 rounded border border-teal-200 mt-1 inline-block w-fit">
                                          🔗 Kelas Gabung
                                        </p>
                                      )}
                                      {!isNonKbm && item.examRoom && (
                                        <p className="text-[9px] font-bold text-amber-700 bg-amber-50 px-1 py-0.5 rounded border border-amber-200 mt-1 inline-block w-fit">
                                          {item.examRoom.name}
                                        </p>
                                      )}
                                    </div>
                                    {!isReadOnly && (
                                      <div className="flex gap-1 justify-end mt-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <button
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            handleOpenEditModal(item);
                                          }}
                                          className="p-1 text-primary hover:bg-primary/10 rounded cursor-pointer transition-colors"
                                          title="Edit"
                                        >
                                          <span className="material-symbols-outlined text-[16px]">edit</span>
                                        </button>
                                        <button
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            handleDeleteSchedule(item.id);
                                          }}
                                          className="p-1 text-error hover:bg-error/10 rounded cursor-pointer transition-colors"
                                          title="Hapus"
                                        >
                                          <span className="material-symbols-outlined text-[16px]">delete</span>
                                        </button>
                                      </div>
                                    )}
                                  </div>
                                </td>
                              );
                            } else {
                              return (
                                <td
                                  key={day}
                                  className="p-2 border-r border-outline-variant/60 last:border-r-0 text-center"
                                >
                                  {!isReadOnly ? (
                                    <button
                                      onClick={() => handleOpenQuickAddModal(day, period.id)}
                                      className="w-8 h-8 rounded-full border border-dashed border-outline-variant text-on-surface-variant/40 hover:text-primary hover:border-primary hover:bg-primary/5 transition-all cursor-pointer inline-flex items-center justify-center"
                                      title="Tambah Jadwal"
                                    >
                                      <span className="material-symbols-outlined text-[18px]">add</span>
                                    </button>
                                  ) : (
                                    <span className="text-on-surface-variant/20">-</span>
                                  )}
                                </td>
                              );
                            }
                          })}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* Sidebar Controls (Daily Generator) */}
        {!isReadOnly && (
          <div className="xl:col-span-1">
            <DailyGeneratorControl />
          </div>
        )}
      </div>

      {/* Tabel Referensi Sinkronisasi Kode */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
        {/* Referensi Guru */}
        <div className="bg-surface-container-lowest rounded-xl border border-outline-variant shadow-sm p-5 flex flex-col overflow-hidden">
          <div className="flex items-center gap-2 mb-3">
            <span className="material-symbols-outlined text-primary text-[22px]">groups</span>
            <h3 className="text-title-medium font-bold text-on-surface">Daftar Kode Guru</h3>
          </div>
          <p className="text-body-xs text-on-surface-variant font-medium mb-3">
            Gunakan kode singkat berikut saat membaca/mengisi jadwal pelajaran.
          </p>
          <div className="max-h-60 overflow-y-auto border border-outline-variant/60 rounded-lg">
            <table className="w-full text-left border-collapse text-body-sm">
              <thead>
                <tr className="bg-surface-container-low text-on-surface-variant font-bold text-xs uppercase border-b border-outline-variant sticky top-0">
                  <th className="py-2.5 px-4 w-28">Kode Guru</th>
                  <th className="py-2.5 px-4">Nama Lengkap</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/45">
                {teachers && teachers.length > 0 ? (
                  teachers.map((t) => (
                    <tr key={t.id} className="hover:bg-surface-container-low/30 transition-colors">
                      <td className="py-2 px-4 font-bold text-primary">
                        <span className="inline-flex px-2 py-0.5 rounded bg-primary-container/20 text-primary text-xs font-bold uppercase">
                          {t.code || "-"}
                        </span>
                      </td>
                      <td className="py-2 px-4 font-semibold text-on-surface">{t.name}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={2} className="py-4 text-center text-on-surface-variant/60">
                      Belum ada data guru.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Referensi Mapel */}
        <div className="bg-surface-container-lowest rounded-xl border border-outline-variant shadow-sm p-5 flex flex-col overflow-hidden">
          <div className="flex items-center gap-2 mb-3">
            <span className="material-symbols-outlined text-primary text-[22px]">book</span>
            <h3 className="text-title-medium font-bold text-on-surface">Daftar Kode Mata Pelajaran</h3>
          </div>
          <p className="text-body-xs text-on-surface-variant font-medium mb-3">
            Gunakan kode singkat berikut saat membaca/mengisi jadwal pelajaran.
          </p>
          <div className="max-h-60 overflow-y-auto border border-outline-variant/60 rounded-lg">
            <table className="w-full text-left border-collapse text-body-sm">
              <thead>
                <tr className="bg-surface-container-low text-on-surface-variant font-bold text-xs uppercase border-b border-outline-variant sticky top-0">
                  <th className="py-2.5 px-4 w-28">Kode Mapel</th>
                  <th className="py-2.5 px-4">Nama Mata Pelajaran</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/45">
                {subjects && subjects.length > 0 ? (
                  subjects.map((s) => (
                    <tr key={s.id} className="hover:bg-surface-container-low/30 transition-colors">
                      <td className="py-2 px-4 font-bold text-primary">
                        <span className="inline-flex px-2 py-0.5 rounded bg-primary-container/20 text-primary text-xs font-bold uppercase">
                          {s.code || "-"}
                        </span>
                      </td>
                      <td className="py-2 px-4 font-semibold text-on-surface">{s.name}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={2} className="py-4 text-center text-on-surface-variant/60">
                      Belum ada data mata pelajaran.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* New ScheduleSet Modal */}
      {showSetModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-surface w-full max-w-md rounded-2xl shadow-2xl border border-outline-variant flex flex-col overflow-hidden animate-scale-up">
            <div className="flex items-center justify-between px-6 py-4 border-b border-outline-variant bg-surface shrink-0">
              <h2 className="text-title-md font-semibold text-on-surface">Buat Set Jadwal Baru</h2>
              <button
                onClick={() => setShowSetModal(false)}
                className="p-1.5 rounded-full hover:bg-surface-container text-on-surface-variant transition-colors"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <form onSubmit={handleCreateSet} className="p-6 space-y-4 flex-1">
              {setErrorSet && (
                <div className="p-3 bg-error-container text-on-error-container rounded-lg text-xs font-medium flex items-center gap-2">
                  <span className="material-symbols-outlined text-[16px]">error</span>
                  {setErrorSet}
                </div>
              )}

              <div className="space-y-1.5">
                <label className="text-label-md font-medium text-on-surface-variant">Nama Set Jadwal <span className="text-error">*</span></label>
                <input
                  type="text"
                  className="w-full px-4 py-2 bg-surface-container-lowest border border-outline-variant rounded-lg text-body-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                  placeholder="e.g. UAS Ganjil 2026, Penilaian Tengah Semester"
                  value={setName}
                  onChange={(e) => setSetName(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-label-md font-medium text-on-surface-variant">Tipe Set Jadwal <span className="text-error">*</span></label>
                <div className="flex gap-4">
                  <label className="flex items-center gap-2 text-body-sm font-medium cursor-pointer">
                    <input
                      type="radio"
                      name="setType"
                      value="REGULAR"
                      checked={setTypeVal === "REGULAR"}
                      onChange={() => setSetTypeVal("REGULAR")}
                      className="accent-primary w-4 h-4 cursor-pointer"
                    />
                    Reguler (KBM biasa)
                  </label>
                  <label className="flex items-center gap-2 text-body-sm font-medium cursor-pointer">
                    <input
                      type="radio"
                      name="setType"
                      value="EXAM"
                      checked={setTypeVal === "EXAM"}
                      onChange={() => setSetTypeVal("EXAM")}
                      className="accent-primary w-4 h-4 cursor-pointer"
                    />
                    Ujian (PTS/PAS/UAS)
                  </label>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="setIsActiveSet"
                  checked={isActiveSet}
                  onChange={(e) => setIsActiveSet(e.target.checked)}
                  className="accent-primary w-4 h-4 cursor-pointer"
                />
                <label htmlFor="setIsActiveSet" className="text-body-sm font-medium text-on-surface cursor-pointer select-none">
                  Langsung aktifkan set jadwal ini untuk absensi harian
                </label>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-outline-variant mt-6">
                <button
                  type="button"
                  onClick={() => setShowSetModal(false)}
                  className="px-4 py-2 border border-outline-variant rounded-lg text-body-sm font-semibold hover:bg-surface-container transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSetLoading}
                  className="px-4 py-2 bg-primary text-on-primary rounded-lg text-body-sm font-bold hover:bg-primary/90 transition-colors disabled:opacity-50"
                >
                  {isSetLoading ? "Menyimpan..." : "Buat Set"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Period Manager Modal */}
      {showPeriodModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-surface w-full max-w-2xl rounded-2xl shadow-2xl border border-outline-variant flex flex-col overflow-hidden max-h-[85vh] animate-scale-up">
            <div className="flex items-center justify-between px-6 py-4 border-b border-outline-variant bg-surface shrink-0">
              <h2 className="text-title-md font-semibold text-on-surface">Manajemen Jam Pelajaran (JP)</h2>
              <button
                onClick={() => {
                  setShowPeriodModal(false);
                  setEditingPeriod(null);
                  setPeriodNumber("");
                  setStartTime("");
                  setEndTime("");
                  setPeriodError("");
                }}
                className="p-1.5 rounded-full hover:bg-surface-container text-on-surface-variant transition-colors"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-6 flex-1">
              {/* Form Input / Edit */}
              <form onSubmit={handleCreateOrUpdatePeriod} className="p-4 bg-surface-container-low rounded-xl border border-outline-variant space-y-4">
                <div className="flex justify-between items-start">
                  <h3 className="text-body-md font-bold text-on-surface">
                    {editingPeriod 
                      ? editingPeriod.isBreak
                        ? "Ubah Waktu Istirahat"
                        : `Ubah JP ${editingPeriod.periodNumber}` 
                      : isBreak 
                        ? "Tambah Waktu Istirahat Baru" 
                        : "Tambah Jam Pelajaran (JP) Baru"}
                  </h3>
                </div>

                {!editingPeriod && (
                  <div className="flex bg-surface-container p-1 rounded-lg w-fit border border-outline-variant">
                    <button
                      type="button"
                      onClick={() => {
                        setIsBreak(false);
                        setPeriodNumber("");
                        setPeriodError("");
                      }}
                      className={`px-3 py-1 text-xs font-semibold rounded transition-all cursor-pointer ${
                        !isBreak
                          ? "bg-primary text-on-primary shadow-sm font-bold"
                          : "text-on-surface-variant hover:text-on-surface"
                      }`}
                    >
                      Jam Pelajaran (JP)
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setIsBreak(true);
                        setPeriodNumber("");
                        setPeriodError("");
                      }}
                      className={`px-3 py-1 text-xs font-semibold rounded transition-all cursor-pointer ${
                        isBreak
                          ? "bg-primary text-on-primary shadow-sm font-bold"
                          : "text-on-surface-variant hover:text-on-surface"
                      }`}
                    >
                      Waktu Istirahat
                    </button>
                  </div>
                )}

                {periodError && (
                  <div className="p-3 bg-error-container text-on-error-container rounded-lg text-xs font-medium flex items-center gap-2">
                    <span className="material-symbols-outlined text-[16px]">error</span>
                    {periodError}
                  </div>
                )}

                <div className={`grid gap-4 ${isBreak ? "grid-cols-1 sm:grid-cols-2" : "grid-cols-1 sm:grid-cols-3"}`}>
                  {!isBreak && (
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-on-surface-variant">Nomor JP *</label>
                      <input
                        type="number"
                        required
                        min={1}
                        className="w-full px-3 py-1.5 bg-surface-container-lowest border border-outline-variant rounded-lg text-body-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                        placeholder="e.g. 1"
                        value={periodNumber}
                        onChange={(e) => setPeriodNumber(e.target.value)}
                        disabled={!!editingPeriod}
                      />
                    </div>
                  )}
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-on-surface-variant">Jam Mulai (HH:MM) *</label>
                    <input
                      type="text"
                      required
                      pattern="^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$"
                      className="w-full px-3 py-1.5 bg-surface-container-lowest border border-outline-variant rounded-lg text-body-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                      placeholder="07:00"
                      value={startTime}
                      onChange={(e) => setStartTime(e.target.value)}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-on-surface-variant">Jam Selesai (HH:MM) *</label>
                    <input
                      type="text"
                      required
                      pattern="^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$"
                      className="w-full px-3 py-1.5 bg-surface-container-lowest border border-outline-variant rounded-lg text-body-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                      placeholder="07:45"
                      value={endTime}
                      onChange={(e) => setEndTime(e.target.value)}
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-2 border-t border-outline-variant/30">
                  {editingPeriod && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingPeriod(null);
                        setPeriodNumber("");
                        setStartTime("");
                        setEndTime("");
                        setIsBreak(false);
                        setPeriodError("");
                      }}
                      className="px-3 py-1.5 border border-outline-variant rounded-lg text-xs font-semibold hover:bg-surface-container transition-colors"
                    >
                      Batal Edit
                    </button>
                  )}
                  <button
                    type="submit"
                    disabled={periodLoading}
                    className="px-4 py-1.5 bg-primary text-on-primary rounded-lg text-xs font-bold hover:bg-primary/90 transition-colors disabled:opacity-50"
                  >
                    {periodLoading 
                      ? "Menyimpan..." 
                      : editingPeriod 
                        ? "Simpan Perubahan" 
                        : isBreak 
                          ? "Tambah Istirahat" 
                          : "Tambah JP"}
                  </button>
                </div>
              </form>

              {/* List Table */}
              <div className="border border-outline-variant rounded-xl overflow-hidden bg-surface-container-lowest">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-surface-container-low text-label-xs font-bold text-on-surface-variant uppercase border-b border-outline-variant">
                      <th className="py-2.5 px-4 w-28">JP / Tipe</th>
                      <th className="py-2.5 px-4">Jam Belajar</th>
                      <th className="py-2.5 px-4 text-right w-24">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline-variant/40 text-body-sm text-on-surface">
                    {periodsList.length > 0 ? (
                      periodsList.map((p) => (
                        <tr key={p.id} className="hover:bg-surface-container-low/40 transition-colors">
                          <td className="py-2.5 px-4 font-bold text-primary">
                            {p.isBreak ? (
                              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300 uppercase">
                                Istirahat
                              </span>
                            ) : (
                              <span>JP {p.periodNumber}</span>
                            )}
                          </td>
                          <td className="py-2.5 px-4 font-medium">{p.startTime} - {p.endTime}</td>
                          <td className="py-2.5 px-4 text-right">
                            <div className="flex items-center justify-end gap-1">
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingPeriod(p);
                                  setPeriodNumber(p.periodNumber ? String(p.periodNumber) : "");
                                  setStartTime(p.startTime);
                                  setEndTime(p.endTime);
                                  setIsBreak(!!p.isBreak);
                                  setPeriodError("");
                                }}
                                className="p-1 hover:text-primary hover:bg-surface-container rounded transition-colors"
                                title={p.isBreak ? "Edit Istirahat" : "Edit JP"}
                              >
                                <span className="material-symbols-outlined text-[16px]">edit</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeletePeriod(p.id, p.periodNumber)}
                                className="p-1 hover:text-error hover:bg-error-container/20 rounded transition-colors"
                                title={p.isBreak ? "Hapus Istirahat" : "Hapus JP"}
                              >
                                <span className="material-symbols-outlined text-[16px]">delete</span>
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={3} className="py-6 text-center text-on-surface-variant/60">
                          Belum ada Jam Pelajaran terdaftar.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Form Modal */}
      {isModalOpen && (
        <ScheduleFormModal
          isOpen={isModalOpen}
          onClose={() => {
            setIsModalOpen(false);
            setModalInitialData(null);
            setQuickAddDetails(null);
          }}
          onSubmit={handleFormSubmit}
          classes={classes}
          teachers={teachers}
          subjects={subjects}
          periods={periodsList}
          scheduleSets={scheduleSets}
          examRooms={examRooms}
          defaultClassId={selectedClassId}
          defaultScheduleSetId={activeSetId || ""}
          {...modalQuickProps}
        />
      )}

      {showImportModal && selectedClassId && activeSetId && (
        <ScheduleImportModal
          isOpen={showImportModal}
          onClose={() => setShowImportModal(false)}
          classId={selectedClassId}
          classNameStr={classes.find((c) => c.id === selectedClassId)?.name || ""}
          scheduleSetId={activeSetId}
          onSuccess={async () => {
            const refetched = await getSchedulesAction(activeSetId);
            if (refetched.success && refetched.data) {
              setSchedules(refetched.data.schedules);
            }
          }}
        />
      )}

      {/* Card Detail Popover Modal (For Desktop & Mobile / All Roles) */}
      {selectedDetailCard && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-surface-container-lowest border border-outline-variant rounded-2xl shadow-2xl max-w-md w-full overflow-hidden animate-scale-in">
            {/* Modal Header */}
            <div className={`p-5 border-b border-outline-variant/60 ${selectedDetailCard.subject.isNonKbm ? "bg-amber-50/80" : "bg-primary-container/10"}`}>
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <span className={`inline-block px-2.5 py-0.5 text-[10px] font-extrabold uppercase rounded-full tracking-wider ${
                    selectedDetailCard.subject.isNonKbm
                      ? "bg-amber-200/80 text-amber-900 border border-amber-300"
                      : "bg-primary/10 text-primary border border-primary/20"
                  }`}>
                    {selectedDetailCard.subject.isNonKbm ? "Kegiatan / Non-KBM" : "Mata Pelajaran Formal"}
                  </span>
                  <h3 className="text-headline-sm font-bold text-on-surface">
                    {selectedDetailCard.subject.name}
                  </h3>
                  {selectedDetailCard.subject.code && (
                    <p className="text-body-xs font-semibold text-on-surface-variant">
                      Kode Mata Pelajaran: <span className="font-bold text-primary font-mono bg-primary/10 px-1.5 py-0.5 rounded">{selectedDetailCard.subject.code}</span>
                    </p>
                  )}
                </div>
                <button
                  onClick={() => setSelectedDetailCard(null)}
                  className="p-1.5 text-on-surface-variant hover:text-on-surface hover:bg-surface-container rounded-full transition-colors cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[20px]">close</span>
                </button>
              </div>
            </div>

            {/* Modal Body */}
            <div className="p-5 space-y-4">
              {/* Guru Info */}
              {!selectedDetailCard.subject.isNonKbm && (
                <div className="flex items-start gap-3 p-3.5 bg-surface-container-low rounded-xl border border-outline-variant/40">
                  <div className="w-10 h-10 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shrink-0 mt-0.5">
                    <span className="material-symbols-outlined text-[22px]">person</span>
                  </div>
                  <div>
                    <p className="text-label-xs font-bold text-on-surface-variant uppercase">Guru Pengajar / Asatidz</p>
                    <p className="text-body-md font-bold text-on-surface mt-0.5">{selectedDetailCard.teacher.name}</p>
                    {selectedDetailCard.teacher.code && (
                      <p className="text-body-xs text-primary font-bold mt-1">
                        Kode Guru: <span className="font-mono bg-primary/10 px-1.5 py-0.5 rounded border border-primary/20">{selectedDetailCard.teacher.code}</span>
                      </p>
                    )}
                  </div>
                </div>
              )}

              {/* Class & Time Grid */}
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 bg-surface-container-low rounded-xl border border-outline-variant/40">
                  <p className="text-label-xs font-bold text-on-surface-variant uppercase">Kelas</p>
                  <p className="text-body-sm font-bold text-on-surface mt-1">
                    {classes.find((c) => c.id === selectedDetailCard.classId)?.name || selectedDetailCard.class?.name || "Kelas"}
                  </p>
                </div>
                <div className="p-3 bg-surface-container-low rounded-xl border border-outline-variant/40">
                  <p className="text-label-xs font-bold text-on-surface-variant uppercase">Waktu Pelaksanaan</p>
                  <p className="text-body-sm font-bold text-on-surface mt-1">
                    {dayLabelMap[selectedDetailCard.dayOfWeek]} • JP {selectedDetailCard.period.periodNumber}
                  </p>
                  <p className="text-[11px] font-mono text-on-surface-variant font-bold mt-0.5">
                    {selectedDetailCard.period.startTime} - {selectedDetailCard.period.endTime}
                  </p>
                </div>
              </div>

              {/* Extra Info Badges */}
              {(selectedDetailCard.examRoom || selectedDetailCard.linkedScheduleId || (selectedDetailCard.linkedBy && selectedDetailCard.linkedBy.length > 0)) && (
                <div className="space-y-2 pt-2 border-t border-outline-variant/30">
                  {selectedDetailCard.examRoom && (
                    <div className="flex items-center gap-2 p-2.5 bg-amber-50 border border-amber-200 text-amber-900 rounded-lg text-body-xs font-semibold">
                      <span className="material-symbols-outlined text-[18px] text-amber-700">meeting_room</span>
                      <span>Ruang Ujian: <strong>{selectedDetailCard.examRoom.name}</strong></span>
                    </div>
                  )}
                  {(selectedDetailCard.linkedScheduleId || (selectedDetailCard.linkedBy && selectedDetailCard.linkedBy.length > 0)) && (
                    <div className="flex items-center gap-2 p-2.5 bg-teal-50 border border-teal-200 text-teal-900 rounded-lg text-body-xs font-semibold">
                      <span className="material-symbols-outlined text-[18px] text-teal-700">link</span>
                      <span>Jadwal Kelas Gabungan</span>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t border-outline-variant bg-surface-container-low flex justify-between items-center gap-3">
              {!isReadOnly ? (
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      const item = selectedDetailCard;
                      setSelectedDetailCard(null);
                      handleOpenEditModal(item);
                    }}
                    className="px-3.5 py-2 bg-primary text-on-primary rounded-xl text-label-sm font-bold hover:bg-surface-tint active:scale-[0.98] transition-all cursor-pointer flex items-center gap-1.5 shadow-sm"
                  >
                    <span className="material-symbols-outlined text-[16px]">edit</span>
                    Edit
                  </button>
                  <button
                    onClick={() => {
                      const id = selectedDetailCard.id;
                      setSelectedDetailCard(null);
                      handleDeleteSchedule(id);
                    }}
                    className="px-3 py-2 border border-error/30 text-error hover:bg-error-container/20 rounded-xl text-label-sm font-bold active:scale-[0.98] transition-all cursor-pointer flex items-center gap-1.5"
                  >
                    <span className="material-symbols-outlined text-[16px]">delete</span>
                    Hapus
                  </button>
                </div>
              ) : <div />}

              <button
                onClick={() => setSelectedDetailCard(null)}
                className="px-4 py-2 border border-outline-variant text-on-surface-variant hover:bg-surface-container rounded-xl text-label-sm font-bold cursor-pointer"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
