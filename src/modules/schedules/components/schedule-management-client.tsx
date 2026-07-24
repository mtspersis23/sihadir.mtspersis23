"use client";

import React, { useState } from "react";
import { DayOfWeek } from "@prisma/client";
import { CreateScheduleInput } from "../schemas/schedule.schema";
import { createScheduleAction, updateScheduleAction, deleteScheduleAction } from "../actions/schedule.action";
import {
  ScheduleFormModal,
  SimpleClass,
  SimpleTeacher,
  SimpleSubject,
  SimplePeriod,
  ScheduleWithDetails,
} from "./schedule-form-modal";
import { DailyGeneratorControl } from "./daily-generator-control";

interface ScheduleManagementClientProps {
  initialData: {
    activeSemester: {
      id: string;
      name: string;
      academicYear: string;
    } | null;
    schedules: Array<
      ScheduleWithDetails & {
        class: SimpleClass;
        teacher: SimpleTeacher;
        subject: SimpleSubject;
        period: SimplePeriod;
      }
    >;
  };
  classes: SimpleClass[];
  teachers: SimpleTeacher[];
  subjects: SimpleSubject[];
  periods: SimplePeriod[];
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
}: ScheduleManagementClientProps) {
  const [selectedClassId, setSelectedClassId] = useState<string>(classes[0]?.id || "");
  const [schedules, setSchedules] = useState(initialData.schedules);
  const [activeSemester] = useState(initialData.activeSemester);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalInitialData, setModalInitialData] = useState<ScheduleWithDetails | null>(null);

  // Quick Cell Add State
  const [quickAddDetails, setQuickAddDetails] = useState<{
    dayOfWeek: DayOfWeek;
    periodId: string;
  } | null>(null);

  const filteredSchedules = schedules.filter((s) => s.classId === selectedClassId);

  // Organize schedules by periodId and dayOfWeek for easy lookups
  // key format: `${periodId}_${dayOfWeek}`
  const scheduleMap = new Map<string, typeof schedules[0]>();
  filteredSchedules.forEach((s) => {
    scheduleMap.set(`${s.periodId}_${s.dayOfWeek}`, s);
  });

  const handleOpenAddModal = () => {
    setModalInitialData(null);
    setQuickAddDetails(null);
    setIsModalOpen(true);
  };

  const handleOpenQuickAddModal = (day: DayOfWeek, periodId: string) => {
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
          setSchedules((prev) =>
            prev.map((s) => (s.id === id ? { ...s, ...res.data } : s))
          );
          return true;
        } else {
          throw new Error(res.error || "Gagal memperbarui jadwal.");
        }
      } else {
        // Create
        const res = await createScheduleAction(data);
        if (res.success && res.data) {
          setSchedules((prev) => [...prev, res.data]);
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
          <button
            onClick={handleOpenAddModal}
            className="flex items-center justify-center gap-2 bg-primary text-on-primary px-4 py-2 rounded-lg text-label-md font-bold hover:bg-surface-tint active:scale-[0.98] transition-all shadow-sm cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px]">add</span>
            Tambah Jadwal
          </button>
        </div>
      </div>

      {/* Grid Layout: Timetable Grid on Left (or full width), Daily Generator on Right */}
      <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
        <div className="xl:col-span-3 space-y-4">
          {!selectedClassId ? (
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
              <div className="px-6 py-4 border-b border-outline-variant bg-surface-container-low flex items-center justify-between">
                <span className="text-title-medium font-bold text-on-surface">
                  Matriks Mingguan — Kelas {classes.find((c) => c.id === selectedClassId)?.name}
                </span>
                <span className="text-label-sm text-on-surface-variant">
                  Klik tanda tambah (+) pada sel kosong untuk mengisi jadwal
                </span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse table-fixed min-w-[700px]">
                  <thead>
                    <tr className="bg-surface-container-low text-on-surface-variant border-b border-outline-variant">
                      <th className="px-3 py-3 text-center text-label-sm font-bold w-[120px] border-r border-outline-variant/60">
                        Jam Pelajaran
                      </th>
                      {dayList.map((day) => (
                        <th
                          key={day}
                          className="px-2 py-3 text-center text-label-sm font-bold border-r border-outline-variant/60 last:border-r-0"
                        >
                          {dayLabelMap[day]}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline-variant/50">
                    {periods.map((period) => (
                      <tr key={period.id} className="hover:bg-surface-bright/40 transition-colors h-[84px]">
                        <td className="px-3 py-2 text-center border-r border-outline-variant/60 font-semibold bg-surface-container-low/30">
                          <p className="text-label-md text-primary font-bold">JP {period.periodNumber}</p>
                          <p className="text-[10px] text-on-surface-variant mt-0.5 font-medium">
                            {period.startTime} - {period.endTime}
                          </p>
                        </td>

                        {dayList.map((day) => {
                          const item = scheduleMap.get(`${period.id}_${day}`);

                          if (item) {
                            return (
                              <td
                                key={day}
                                className="p-2 border-r border-outline-variant/60 last:border-r-0 relative group"
                              >
                                <div className="h-full bg-primary-container/10 border border-primary/20 rounded-lg p-2 flex flex-col justify-between text-left select-none hover:shadow-sm hover:bg-primary-container/20 transition-all">
                                  <div>
                                    <h4 className="text-label-md font-bold text-primary line-clamp-1">
                                      {item.subject.name}
                                    </h4>
                                    <p className="text-[10px] font-semibold text-on-surface-variant mt-0.5 line-clamp-1">
                                      {item.teacher.name}
                                    </p>
                                  </div>
                                  <div className="flex gap-1 justify-end mt-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <button
                                      onClick={() => handleOpenEditModal(item)}
                                      className="p-1 text-primary hover:bg-primary/10 rounded cursor-pointer transition-colors"
                                      title="Edit"
                                    >
                                      <span className="material-symbols-outlined text-[16px]">edit</span>
                                    </button>
                                    <button
                                      onClick={() => handleDeleteSchedule(item.id)}
                                      className="p-1 text-error hover:bg-error/10 rounded cursor-pointer transition-colors"
                                      title="Hapus"
                                    >
                                      <span className="material-symbols-outlined text-[16px]">delete</span>
                                    </button>
                                  </div>
                                </div>
                              </td>
                            );
                          } else {
                            return (
                              <td
                                key={day}
                                className="p-2 border-r border-outline-variant/60 last:border-r-0 text-center"
                              >
                                <button
                                  onClick={() => handleOpenQuickAddModal(day, period.id)}
                                  className="w-8 h-8 rounded-full border border-dashed border-outline-variant text-on-surface-variant/40 hover:text-primary hover:border-primary hover:bg-primary/5 transition-all cursor-pointer inline-flex items-center justify-center"
                                  title="Tambah Jadwal"
                                >
                                  <span className="material-symbols-outlined text-[18px]">add</span>
                                </button>
                              </td>
                            );
                          }
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* Sidebar Controls (Daily Generator) */}
        <div className="xl:col-span-1">
          <DailyGeneratorControl />
        </div>
      </div>

      {/* Form Modal */}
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
        periods={periods}
        defaultClassId={selectedClassId}
        {...modalQuickProps}
        initialData={modalInitialData}
      />
    </div>
  );
}
