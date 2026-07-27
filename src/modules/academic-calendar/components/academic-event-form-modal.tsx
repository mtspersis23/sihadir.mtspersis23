"use client";

import { useState, useEffect } from "react";
import { AcademicEvent, EventType } from "@prisma/client";
import {
  createAcademicEventAction,
  updateAcademicEventAction,
} from "../actions/academic-event.action";

interface AcademicEventFormModalProps {
  event?: AcademicEvent | null;
  onClose: () => void;
  onSuccess: () => void;
}

const EVENT_TYPE_LABELS: Record<EventType, { label: string; color: string }> = {
  HOLIDAY: { label: "Libur Sekolah/Nasional", color: "text-error" },
  NON_KBM: { label: "Kegiatan Non-KBM (Study Tour, Class Meeting, dll.)", color: "text-tertiary" },
  EXAM: { label: "Pekan Ujian (UTS/UAS/Asesmen)", color: "text-primary" },
  OTHER: { label: "Agenda Lainnya", color: "text-on-surface-variant" },
};

function formatDateForInput(date: Date | string): string {
  const d = new Date(date);
  return d.toISOString().split("T")[0];
}

export function AcademicEventFormModal({
  event,
  onClose,
  onSuccess,
}: AcademicEventFormModalProps) {
  const isEditing = !!event;

  const [title, setTitle] = useState(event?.title ?? "");
  const [description, setDescription] = useState(event?.description ?? "");
  const [startDate, setStartDate] = useState(
    event ? formatDateForInput(event.startDate) : ""
  );
  const [endDate, setEndDate] = useState(
    event ? formatDateForInput(event.endDate) : ""
  );
  const [eventType, setEventType] = useState<EventType>(
    event?.eventType ?? "HOLIDAY"
  );
  const [isKbmActive, setIsKbmActive] = useState(event?.isKbmActive ?? false);
  const [targetGrade, setTargetGrade] = useState<string>(
    event?.targetGrade !== null && event?.targetGrade !== undefined
      ? String(event.targetGrade)
      : ""
  );
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Auto-set isKbmActive based on event type
  useEffect(() => {
    if (eventType === "HOLIDAY" || eventType === "NON_KBM") {
      setIsKbmActive(false);
    } else if (eventType === "EXAM") {
      setIsKbmActive(false); // EXAM also blocks regular KBM
    } else {
      setIsKbmActive(false); // default safe
    }
  }, [eventType]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    const input = {
      title,
      description,
      startDate,
      endDate,
      eventType,
      isKbmActive,
      targetGrade: targetGrade === "" ? null : Number(targetGrade),
    };

    const result = isEditing
      ? await updateAcademicEventAction(event.id, input)
      : await createAcademicEventAction(input);

    setIsLoading(false);

    if (result.success) {
      onSuccess();
    } else {
      setError(result.error ?? "Terjadi kesalahan.");
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-surface w-full max-w-lg rounded-2xl shadow-2xl border border-outline-variant flex flex-col max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-outline-variant shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center">
              <span className="material-symbols-outlined text-primary text-[20px]">event</span>
            </div>
            <h2 className="text-title-md font-title-md text-on-surface font-semibold">
              {isEditing ? "Edit Agenda Akademik" : "Tambah Agenda Akademik"}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-surface-container transition-colors text-on-surface-variant"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {error && (
            <div className="flex items-center gap-2 p-3 bg-error-container text-on-error-container rounded-lg text-body-sm">
              <span className="material-symbols-outlined text-[18px]">error</span>
              {error}
            </div>
          )}

          {/* Title */}
          <div className="space-y-1.5">
            <label className="text-label-md font-label-md text-on-surface-variant">
              Judul Agenda <span className="text-error">*</span>
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Libur Semester Ganjil, Study Tour Pangandaran"
              required
              className="w-full px-4 py-2.5 bg-surface-container-lowest border border-outline-variant rounded-lg text-body-md text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
            />
          </div>

          {/* Event Type */}
          <div className="space-y-1.5">
            <label className="text-label-md font-label-md text-on-surface-variant">
              Jenis Agenda <span className="text-error">*</span>
            </label>
            <select
              value={eventType}
              onChange={(e) => setEventType(e.target.value as EventType)}
              className="w-full px-4 py-2.5 bg-surface-container-lowest border border-outline-variant rounded-lg text-body-md text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all cursor-pointer"
            >
              {Object.entries(EVENT_TYPE_LABELS).map(([key, val]) => (
                <option key={key} value={key}>
                  {val.label}
                </option>
              ))}
            </select>
          </div>

          {/* Target Grade (Scope) */}
          <div className="space-y-1.5">
            <label className="text-label-md font-label-md text-on-surface-variant">
              Sasaran Tingkat Kelas (Cakupan) <span className="text-error">*</span>
            </label>
            <select
              value={targetGrade}
              onChange={(e) => setTargetGrade(e.target.value)}
              className="w-full px-4 py-2.5 bg-surface-container-lowest border border-outline-variant rounded-lg text-body-md text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all cursor-pointer"
            >
              <option value="">Semua Kelas (Berlaku Global)</option>
              <option value="7">Hanya Kelas 7</option>
              <option value="8">Hanya Kelas 8</option>
              <option value="9">Hanya Kelas 9</option>
            </select>
          </div>

          {/* Date Range */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-label-md font-label-md text-on-surface-variant">
                Tanggal Mulai <span className="text-error">*</span>
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => {
                  setStartDate(e.target.value);
                  if (!endDate || e.target.value > endDate) setEndDate(e.target.value);
                }}
                required
                className="w-full px-4 py-2.5 bg-surface-container-lowest border border-outline-variant rounded-lg text-body-md text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-label-md font-label-md text-on-surface-variant">
                Tanggal Selesai <span className="text-error">*</span>
              </label>
              <input
                type="date"
                value={endDate}
                min={startDate}
                onChange={(e) => setEndDate(e.target.value)}
                required
                className="w-full px-4 py-2.5 bg-surface-container-lowest border border-outline-variant rounded-lg text-body-md text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
              />
            </div>
          </div>

          {/* KBM Status indicator (read-only, auto-derived) */}
          <div className={`flex items-center gap-3 p-3 rounded-lg border ${
            isKbmActive
              ? "bg-primary/5 border-primary/20"
              : "bg-error/5 border-error/20"
          }`}>
            <span className={`material-symbols-outlined ${isKbmActive ? "text-primary" : "text-error"}`}>
              {isKbmActive ? "check_circle" : "cancel"}
            </span>
            <div>
              <p className={`text-label-md font-label-md font-semibold ${isKbmActive ? "text-primary" : "text-error"}`}>
                KBM {isKbmActive ? "Tetap Aktif" : "Nonaktif"}
              </p>
              <p className="text-label-sm text-on-surface-variant">
                {isKbmActive
                  ? "Jadwal absensi reguler tetap berjalan pada tanggal ini."
                  : "Jadwal absensi reguler akan dinonaktifkan otomatis pada tanggal ini."}
              </p>
            </div>
            {/* Manual override toggle */}
            <button
              type="button"
              onClick={() => setIsKbmActive(!isKbmActive)}
              className="ml-auto shrink-0 text-label-sm text-on-surface-variant underline hover:text-primary transition-colors"
            >
              Override
            </button>
          </div>

          {/* Description */}
          <div className="space-y-1.5">
            <label className="text-label-md font-label-md text-on-surface-variant">
              Keterangan <span className="text-on-surface-variant opacity-60">(opsional)</span>
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Tambahkan catatan atau keterangan tambahan..."
              rows={3}
              className="w-full px-4 py-2.5 bg-surface-container-lowest border border-outline-variant rounded-lg text-body-md text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all resize-none"
            />
          </div>
        </form>

        {/* Footer */}
        <div className="flex justify-end gap-3 px-6 py-4 border-t border-outline-variant shrink-0 bg-surface">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-lg border border-outline-variant text-on-surface-variant text-label-md font-label-md hover:bg-surface-container transition-colors"
          >
            Batal
          </button>
          <button
            onClick={handleSubmit as unknown as React.MouseEventHandler}
            disabled={isLoading}
            className="px-5 py-2 rounded-lg bg-primary text-on-primary text-label-md font-label-md shadow-sm hover:bg-primary/90 transition-all disabled:opacity-50 flex items-center gap-2"
          >
            {isLoading && (
              <span className="material-symbols-outlined text-[18px] animate-spin">progress_activity</span>
            )}
            {isEditing ? "Simpan Perubahan" : "Tambah Agenda"}
          </button>
        </div>
      </div>
    </div>
  );
}
