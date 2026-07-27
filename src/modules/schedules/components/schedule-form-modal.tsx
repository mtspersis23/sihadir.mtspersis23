"use client";

import React, { useState, useEffect } from "react";
import { DayOfWeek } from "@prisma/client";
import { CreateScheduleInput } from "../schemas/schedule.schema";

export interface SimpleClass {
  id: string;
  name: string;
}

export interface SimpleTeacher {
  id: string;
  name: string;
  status: string;
  code?: string | null;
}

export interface SimpleSubject {
  id: string;
  code: string;
  name: string;
  isNonKbm?: boolean;
  description?: string | null;
}

export interface SimplePeriod {
  id: string;
  periodNumber: number;
  startTime: string;
  endTime: string;
  isBreak?: boolean;
}

export interface SimpleScheduleSet {
  id: string;
  name: string;
  type: string;
  isActive: boolean;
}

export interface SimpleExamRoom {
  id: string;
  name: string;
}

export interface ScheduleWithDetails {
  id: string;
  dayOfWeek: DayOfWeek;
  periodId: string;
  classId: string;
  subjectId: string;
  teacherId: string;
  scheduleSetId?: string | null;
  examRoomId?: string | null;
  linkedScheduleId?: string | null;
  linkedBy?: Array<{ id: string }> | null;
}

interface ScheduleFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: CreateScheduleInput, id?: string) => Promise<boolean>;
  initialData?: ScheduleWithDetails | null;
  classes: SimpleClass[];
  teachers: SimpleTeacher[];
  subjects: SimpleSubject[];
  periods: SimplePeriod[];
  scheduleSets: SimpleScheduleSet[];
  examRooms: SimpleExamRoom[];
  defaultClassId?: string;
  defaultScheduleSetId?: string | null;
}

const dayLabelMap: Record<DayOfWeek, string> = {
  [DayOfWeek.MONDAY]: "Senin",
  [DayOfWeek.TUESDAY]: "Selasa",
  [DayOfWeek.WEDNESDAY]: "Rabu",
  [DayOfWeek.THURSDAY]: "Kamis",
  [DayOfWeek.FRIDAY]: "Jumat",
  [DayOfWeek.SATURDAY]: "Sabtu",
};

export function ScheduleFormModal({
  isOpen,
  onClose,
  onSubmit,
  initialData,
  classes,
  teachers,
  subjects,
  periods,
  scheduleSets,
  examRooms,
  defaultClassId = "",
  defaultScheduleSetId = "",
}: ScheduleFormModalProps) {
  const [dayOfWeek, setDayOfWeek] = useState<DayOfWeek>(DayOfWeek.MONDAY);
  const [periodId, setPeriodId] = useState("");
  const [classId, setClassId] = useState(defaultClassId);
  const [subjectId, setSubjectId] = useState("");
  const [teacherId, setTeacherId] = useState("");
  const [scheduleSetId, setScheduleSetId] = useState("");
  const [examRoomId, setExamRoomId] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Sync state with initialData when modal opens or initialData changes
  useEffect(() => {
    if (initialData) {
      setDayOfWeek(initialData.dayOfWeek);
      setPeriodId(initialData.periodId);
      setClassId(initialData.classId);
      setSubjectId(initialData.subjectId);
      setTeacherId(initialData.teacherId);
      setScheduleSetId(initialData.scheduleSetId || "");
      setExamRoomId(initialData.examRoomId || "");
    } else {
      setDayOfWeek(DayOfWeek.MONDAY);
      setPeriodId(periods[0]?.id || "");
      setClassId(defaultClassId || (classes[0]?.id || ""));
      setSubjectId(subjects[0]?.id || "");
      setTeacherId("");
      setScheduleSetId(defaultScheduleSetId || "");
      setExamRoomId("");
    }
    setError("");
  }, [initialData, isOpen, classes, periods, subjects, defaultClassId, defaultScheduleSetId]);

  const selectedSet = scheduleSets.find((s) => s.id === scheduleSetId);
  const isExamSet = selectedSet?.type === "EXAM";

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    if (!dayOfWeek || !periodId || !classId || !subjectId || !teacherId) {
      setError("Semua kolom bertanda bintang (*) wajib diisi.");
      setLoading(false);
      return;
    }

    if (isExamSet && !examRoomId) {
      setError("Ruang Ujian wajib diisi untuk pekan ujian.");
      setLoading(false);
      return;
    }

    const payload: CreateScheduleInput = {
      dayOfWeek,
      periodId,
      classId,
      subjectId,
      teacherId,
      scheduleSetId,
      examRoomId: isExamSet ? examRoomId : null,
    };

    try {
      const success = await onSubmit(payload, initialData?.id);
      if (success) {
        onClose();
      }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : "Terjadi kesalahan saat memproses data jadwal";
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm animate-fade-in p-4 overflow-y-auto">
      <div className="bg-surface-container-lowest border border-outline-variant rounded-2xl w-full max-w-lg shadow-level-3 overflow-hidden flex flex-col my-8">
        {/* Header */}
        <div className="px-6 py-4 border-b border-outline-variant flex justify-between items-center">
          <h3 className="text-headline-sm font-bold text-on-surface">
            {initialData ? "Ubah Jadwal Pelajaran" : "Tambah Jadwal Baru"}
          </h3>
          <button
            onClick={onClose}
            className="p-1 rounded-full text-on-surface-variant hover:bg-surface-container transition-all cursor-pointer"
            type="button"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-3 bg-error-container text-on-error-container text-body-sm rounded-lg flex items-center gap-2">
              <span className="material-symbols-outlined text-[20px]">error</span>
              <span className="font-medium">{error}</span>
            </div>
          )}

          {/* Schedule Set Selection */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-label-md font-semibold text-on-surface-variant mb-1" htmlFor="scheduleSetId">
                Set Jadwal *
              </label>
              <select
                id="scheduleSetId"
                value={scheduleSetId}
                onChange={(e) => {
                  setScheduleSetId(e.target.value);
                  const isNewSetExam = scheduleSets.find((s) => s.id === e.target.value)?.type === "EXAM";
                  if (!isNewSetExam) {
                    setExamRoomId("");
                  }
                }}
                className="w-full px-3 py-2 bg-surface-container-lowest border border-outline-variant rounded-lg text-body-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all cursor-pointer"
                required
              >
                <option value="">-- Pilih Set Jadwal --</option>
                {scheduleSets.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.type === "EXAM" ? "Ujian" : "Reguler"})
                  </option>
                ))}
              </select>
            </div>

            {isExamSet && (
              <div>
                <label className="block text-label-md font-semibold text-on-surface-variant mb-1" htmlFor="examRoomId">
                  Ruang Ujian *
                </label>
                <select
                  id="examRoomId"
                  value={examRoomId}
                  onChange={(e) => setExamRoomId(e.target.value)}
                  className="w-full px-3 py-2 bg-surface-container-lowest border border-outline-variant rounded-lg text-body-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all cursor-pointer"
                  required={isExamSet}
                >
                  <option value="">-- Pilih Ruang Ujian --</option>
                  {examRooms.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-label-md font-semibold text-on-surface-variant mb-1" htmlFor="dayOfWeek">
                Hari *
              </label>
              <select
                id="dayOfWeek"
                value={dayOfWeek}
                onChange={(e) => setDayOfWeek(e.target.value as DayOfWeek)}
                className="w-full px-3 py-2 bg-surface-container-lowest border border-outline-variant rounded-lg text-body-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all cursor-pointer"
              >
                {Object.values(DayOfWeek).map((d) => (
                  <option key={d} value={d}>
                    {dayLabelMap[d]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-label-md font-semibold text-on-surface-variant mb-1" htmlFor="periodId">
                Jam Pelajaran (JP) *
              </label>
              <select
                id="periodId"
                value={periodId}
                onChange={(e) => setPeriodId(e.target.value)}
                className="w-full px-3 py-2 bg-surface-container-lowest border border-outline-variant rounded-lg text-body-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all cursor-pointer"
              >
                <option value="">-- Pilih JP --</option>
                {periods.filter((p) => !p.isBreak).map((p) => (
                  <option key={p.id} value={p.id}>
                    JP {p.periodNumber} ({p.startTime} - {p.endTime})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-label-md font-semibold text-on-surface-variant mb-1" htmlFor="classId">
              Kelas *
            </label>
            <select
              id="classId"
              value={classId}
              onChange={(e) => setClassId(e.target.value)}
              className="w-full px-3 py-2 bg-surface-container-lowest border border-outline-variant rounded-lg text-body-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all cursor-pointer"
            >
              <option value="">-- Pilih Kelas --</option>
              {classes.map((c) => (
                <option key={c.id} value={c.id}>
                  Kelas {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-label-md font-semibold text-on-surface-variant mb-1" htmlFor="subjectId">
              Mata Pelajaran *
            </label>
            <select
              id="subjectId"
              value={subjectId}
              onChange={(e) => setSubjectId(e.target.value)}
              className="w-full px-3 py-2 bg-surface-container-lowest border border-outline-variant rounded-lg text-body-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all cursor-pointer"
            >
              <option value="">-- Pilih Mata Pelajaran --</option>
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.code}){s.isNonKbm ? " [Non-KBM]" : ""}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-label-md font-semibold text-on-surface-variant mb-1" htmlFor="teacherId">
              Guru Pengampu *
            </label>
            <select
              id="teacherId"
              value={teacherId}
              onChange={(e) => setTeacherId(e.target.value)}
              className="w-full px-3 py-2 bg-surface-container-lowest border border-outline-variant rounded-lg text-body-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all cursor-pointer"
            >
              <option value="">-- Pilih Guru --</option>
              {teachers
                .filter((t) => t.status === "ACTIVE")
                .map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
            </select>
          </div>

          {/* Actions */}
          <div className="pt-4 border-t border-outline-variant/50 flex justify-end gap-3">
            <button
              onClick={onClose}
              className="px-4 py-2 border border-outline-variant rounded-lg text-label-md font-bold text-on-surface hover:bg-surface-container transition-colors cursor-pointer"
              type="button"
              disabled={loading}
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-primary text-on-primary rounded-lg text-label-md font-bold hover:bg-primary-container transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="animate-spin inline-block w-4 h-4 border-2 border-on-primary border-t-transparent rounded-full"></span>
                  Menyimpan...
                </>
              ) : (
                "Simpan"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
