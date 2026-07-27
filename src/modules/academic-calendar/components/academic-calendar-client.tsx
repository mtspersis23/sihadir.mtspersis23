"use client";

import React, { useState, useEffect, useTransition } from "react";
import { AcademicEvent, EventType } from "@prisma/client";
import {
  saveBatchAcademicEventsAction,
  deleteBatchAcademicEventsAction,
  deleteAcademicEventAction,
} from "../actions/academic-event.action";
import { useRouter } from "next/navigation";

const EVENT_TYPE_CONFIG: Record<
  EventType,
  { label: string; bg: string; text: string; border: string; icon: string }
> = {
  HOLIDAY: {
    label: "Libur",
    bg: "bg-error-container/20",
    text: "text-error",
    border: "border-error/30",
    icon: "celebration",
  },
  NON_KBM: {
    label: "Non-KBM",
    bg: "bg-tertiary-container/20",
    text: "text-tertiary",
    border: "border-tertiary/30",
    icon: "luggage",
  },
  EXAM: {
    label: "Ujian",
    bg: "bg-secondary-container/20",
    text: "text-secondary",
    border: "border-secondary/30",
    icon: "edit_document",
  },
  OTHER: {
    label: "Lainnya",
    bg: "bg-surface-container",
    text: "text-on-surface-variant",
    border: "border-outline-variant/50",
    icon: "event_note",
  },
};

const hexToRgba = (hex: string, alpha: number) => {
  const cleanHex = hex.replace("#", "");
  const r = parseInt(cleanHex.substring(0, 2), 16);
  const g = parseInt(cleanHex.substring(2, 4), 16);
  const b = parseInt(cleanHex.substring(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
};

const MONTH_NAMES = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

interface AcademicCalendarClientProps {
  initialEvents: AcademicEvent[];
  userRole?: string;
}

export function AcademicCalendarClient({ initialEvents, userRole = "TEACHER" }: AcademicCalendarClientProps) {
  const isReadOnly = userRole === "TEACHER" || userRole === "STAFF";
  const router = useRouter();
  const [events, setEvents] = useState<AcademicEvent[]>(initialEvents);
  
  // Sync state with server component updates
  useEffect(() => {
    setEvents(initialEvents);
  }, [initialEvents]);

  // Calendar view states
  const now = new Date();
  const [currentYear, setCurrentYear] = useState(now.getFullYear());
  const [currentMonth, setCurrentMonth] = useState(now.getMonth());
  const [selectedDates, setSelectedDates] = useState<string[]>([]);

  // Form states for batch operations
  const [batchTitle, setBatchTitle] = useState("");
  const [batchType, setBatchType] = useState<EventType>("HOLIDAY");
  const [batchKbmActive, setBatchKbmActive] = useState(false);
  const [batchGrade, setBatchGrade] = useState<number | null>(null);
  const [batchDescription, setBatchDescription] = useState("");
  const [batchColor, setBatchColor] = useState<string | null>(null);
  
  const [isPending, startTransition] = useTransition();
  const [isActionPending, setIsActionPending] = useState(false);

  // Auto KBM switch logic based on EventType selection
  useEffect(() => {
    if (batchType === "HOLIDAY") {
      setBatchKbmActive(false);
    } else if (batchType === "EXAM") {
      setBatchKbmActive(true);
    } else if (batchType === "NON_KBM") {
      setBatchKbmActive(false);
    }
  }, [batchType]);

  // Monthly Calendar Grid Generation
  const firstDayIndex = new Date(currentYear, currentMonth, 1).getDay();
  const totalDays = new Date(currentYear, currentMonth + 1, 0).getDate();
  const prevMonthTotalDays = new Date(currentYear, currentMonth, 0).getDate();
  
  const days: Array<{ dateStr: string; dayNumber: number; isCurrentMonth: boolean }> = [];

  // 1. Previous month days (padding)
  for (let i = firstDayIndex - 1; i >= 0; i--) {
    const d = prevMonthTotalDays - i;
    const m = currentMonth === 0 ? 11 : currentMonth - 1;
    const y = currentMonth === 0 ? currentYear - 1 : currentYear;
    const dateStr = `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
    days.push({ dateStr, dayNumber: d, isCurrentMonth: false });
  }

  // 2. Current month days
  for (let d = 1; d <= totalDays; d++) {
    const dateStr = `${currentYear}-${String(currentMonth + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
    days.push({ dateStr, dayNumber: d, isCurrentMonth: true });
  }

  // 3. Next month days (padding to 42 cells)
  const remainingSlots = 42 - days.length;
  for (let d = 1; d <= remainingSlots; d++) {
    const m = currentMonth === 11 ? 0 : currentMonth + 1;
    const y = currentMonth === 11 ? currentYear + 1 : currentYear;
    const dateStr = `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
    days.push({ dateStr, dayNumber: d, isCurrentMonth: false });
  }

  // Lookup active event for a given date
  const getEventForDate = (dateStr: string): AcademicEvent | undefined => {
    const target = new Date(dateStr);
    target.setHours(0, 0, 0, 0);

    return events.find((e) => {
      const start = new Date(e.startDate);
      start.setHours(0, 0, 0, 0);
      const end = new Date(e.endDate);
      end.setHours(23, 59, 59, 999);
      return start <= target && target <= end;
    });
  };

  const handleToggleDate = (dateStr: string) => {
    if (isReadOnly) return;
    setSelectedDates((prev) =>
      prev.includes(dateStr)
        ? prev.filter((d) => d !== dateStr)
        : [...prev, dateStr]
    );
  };

  const handleSelectAllDays = () => {
    const currentMonthDates = days
      .filter((d) => d.isCurrentMonth)
      .map((d) => d.dateStr);
    setSelectedDates(currentMonthDates);
  };

  const handleSelectAllSundays = () => {
    const sundays = days
      .filter((d) => d.isCurrentMonth && new Date(d.dateStr).getDay() === 0)
      .map((d) => d.dateStr);
    setSelectedDates(sundays);
  };

  const handlePrevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear((y) => y - 1);
    } else {
      setCurrentMonth((m) => m - 1);
    }
    setSelectedDates([]);
  };

  const handleNextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear((y) => y + 1);
    } else {
      setCurrentMonth((m) => m + 1);
    }
    setSelectedDates([]);
  };

  const handleSaveBatch = async () => {
    if (selectedDates.length === 0) return;
    if (!batchTitle.trim()) {
      alert("Masukkan judul agenda terlebih dahulu.");
      return;
    }

    setIsActionPending(true);
    const res = await saveBatchAcademicEventsAction({
      dates: selectedDates,
      title: batchTitle,
      eventType: batchType,
      isKbmActive: batchKbmActive,
      targetGrade: batchGrade,
      description: batchDescription,
      color: batchColor,
    });
    setIsActionPending(false);

    if (res.success) {
      setSelectedDates([]);
      setBatchTitle("");
      setBatchDescription("");
      setBatchColor(null);
      startTransition(() => {
        router.refresh();
      });
    } else {
      alert(res.error || "Gagal menyimpan agenda.");
    }
  };

  const handleDeleteBatch = async () => {
    if (selectedDates.length === 0) return;
    if (
      !confirm(
        `Apakah Anda yakin ingin menghapus agenda akademik pada ${selectedDates.length} tanggal terpilih? Absensi harian pada hari-hari tersebut akan kembali normal.`
      )
    )
      return;

    setIsActionPending(true);
    const res = await deleteBatchAcademicEventsAction(selectedDates);
    setIsActionPending(false);

    if (res.success) {
      setSelectedDates([]);
      startTransition(() => {
        router.refresh();
      });
    } else {
      alert(res.error || "Gagal menghapus agenda.");
    }
  };

  const handleDeleteSingle = async (id: string, title: string) => {
    if (!confirm(`Hapus agenda "${title}"?`)) return;
    setIsActionPending(true);
    const res = await deleteAcademicEventAction(id);
    setIsActionPending(false);
    if (res.success) {
      startTransition(() => {
        router.refresh();
      });
    } else {
      alert(res.error || "Gagal menghapus agenda.");
    }
  };

  // Timeline view calculations
  const sortedEvents = [...events].sort(
    (a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime()
  );

  const isEventUpcoming = (start: Date | string): boolean => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return new Date(start) > today;
  };

  const isEventActive = (start: Date | string, end: Date | string): boolean => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return new Date(start) <= today && today <= new Date(end);
  };

  const activeEvents = sortedEvents.filter((e) => isEventActive(e.startDate, e.endDate));
  const upcomingEvents = sortedEvents.filter((e) => isEventUpcoming(e.startDate));

  return (
    <div className="space-y-6">
      {/* Title Header */}
      <div>
        <h2 className="text-headline-lg font-bold text-on-surface">Kalender Akademik Madrasah</h2>
        <p className="text-body-sm text-on-surface-variant mt-1">
          Atur hari libur, pekan ujian, atau kegiatan madrasah secara dinamis. Anda dapat memblokir/mengaktifkan KBM dengan menyeleksi tanggal pada grid kalender.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Monthly Calendar Grid (Left side) */}
        <div className="lg:col-span-7 bg-surface-container-lowest border border-outline-variant p-6 rounded-2xl shadow-sm space-y-4">
          
          {/* Monthly Navigation Header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <select
                value={currentMonth}
                onChange={(e) => { setCurrentMonth(parseInt(e.target.value, 10)); setSelectedDates([]); }}
                className="bg-surface border border-outline-variant rounded-lg px-3 py-1.5 text-body-sm font-semibold text-on-surface focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary"
              >
                {MONTH_NAMES.map((name, idx) => (
                  <option key={name} value={idx}>{name}</option>
                ))}
              </select>
              <select
                value={currentYear}
                onChange={(e) => { setCurrentYear(parseInt(e.target.value, 10)); setSelectedDates([]); }}
                className="bg-surface border border-outline-variant rounded-lg px-3 py-1.5 text-body-sm font-semibold text-on-surface focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary"
              >
                {Array.from({ length: 5 }, (_, i) => now.getFullYear() - 2 + i).map((y) => (
                  <option key={y} value={y}>{y}</option>
                ))}
              </select>
            </div>
            <div className="flex items-center gap-1">
              <button
                onClick={handlePrevMonth}
                className="p-2 border border-outline-variant rounded-lg text-on-surface-variant hover:bg-surface-container transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">chevron_left</span>
              </button>
              <button
                onClick={handleNextMonth}
                className="p-2 border border-outline-variant rounded-lg text-on-surface-variant hover:bg-surface-container transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">chevron_right</span>
              </button>
            </div>
          </div>

          {/* Quick Selection Buttons (Admin/Curriculum only) */}
          {!isReadOnly && (
            <div className="flex gap-2 flex-wrap text-label-xs">
              <button
                onClick={handleSelectAllDays}
                className="px-2.5 py-1.5 border border-outline-variant rounded-md hover:bg-surface-container font-semibold text-on-surface transition-colors cursor-pointer"
              >
                Pilih Semua Hari Sebulan
              </button>
              <button
                onClick={handleSelectAllSundays}
                className="px-2.5 py-1.5 border border-outline-variant rounded-md hover:bg-surface-container font-semibold text-on-surface transition-colors cursor-pointer"
              >
                Pilih Hari Ahad Saja
              </button>
              {selectedDates.length > 0 && (
                <button
                  onClick={() => setSelectedDates([])}
                  className="px-2.5 py-1.5 bg-error-container/20 border border-error/20 rounded-md hover:bg-error-container/30 font-semibold text-error transition-colors cursor-pointer"
                >
                  Batalkan Pilihan ({selectedDates.length})
                </button>
              )}
            </div>
          )}

          {/* Grid View */}
          <div className="grid grid-cols-7 gap-1.5 text-center">
            {/* Days name header */}
            {["Ahd", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"].map((d, index) => (
              <div key={d} className={`text-label-xs font-bold py-1.5 uppercase ${index === 0 ? "text-error" : "text-on-surface-variant"}`}>
                {d}
              </div>
            ))}

            {days.map(({ dateStr, dayNumber, isCurrentMonth }) => {
              const activeEvent = getEventForDate(dateStr);
              
              const typeConfig = activeEvent ? EVENT_TYPE_CONFIG[activeEvent.eventType] : null;
              const isHexColor = activeEvent?.color && activeEvent.color.startsWith("#");
              
              const hexStyles = isHexColor && activeEvent?.color
                ? {
                    backgroundColor: hexToRgba(activeEvent.color, 0.15),
                    borderColor: hexToRgba(activeEvent.color, 0.3),
                    color: activeEvent.color,
                  }
                : null;

              const eventConfig = typeConfig
                ? {
                    ...typeConfig,
                    ...(hexStyles ? { bg: "", border: "", text: "" } : {}),
                  }
                : null;
              
              const isSelected = selectedDates.includes(dateStr);
              
              // Base styling for Sunday check
              const isSunday = new Date(dateStr).getDay() === 0;

              return (
                <div
                  key={dateStr}
                  onClick={() => handleToggleDate(dateStr)}
                  style={hexStyles || undefined}
                  className={`
                    h-[64px] border rounded-xl flex flex-col justify-between p-1.5 relative transition-all group select-none
                    ${!isReadOnly ? "cursor-pointer active:scale-95" : ""}
                    ${isCurrentMonth ? "bg-surface text-on-surface" : "bg-surface-container-low text-on-surface-variant/40 border-transparent"}
                    ${isSelected ? "ring-2 ring-primary bg-primary/10 border-primary" : "border-outline-variant/40"}
                    ${!isSelected && eventConfig ? `${eventConfig.bg} ${eventConfig.border}` : ""}
                  `}
                  title={activeEvent ? `${activeEvent.title} (${activeEvent.isKbmActive ? "KBM Tetap Aktif" : "Libur KBM"})` : undefined}
                >
                  {/* Date number */}
                  <div className="flex justify-between items-start">
                    <span className={`text-body-sm font-bold ${isSunday && isCurrentMonth ? "text-error" : ""}`}>
                      {dayNumber}
                    </span>
                    {/* Visual indicators */}
                    <div className="flex items-center gap-0.5">
                      {activeEvent && (
                        <span
                          style={isHexColor && activeEvent?.color ? { color: activeEvent.color } : undefined}
                          className={`material-symbols-outlined text-[12px] font-bold ${eventConfig?.text}`}
                        >
                          {eventConfig?.icon}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* KBM Status Dot */}
                  <div className="flex items-center justify-between">
                    {/* Overlay title info inside cell */}
                    {activeEvent && (
                      <span className="text-[7px] font-bold text-on-surface-variant truncate max-w-[44px] tracking-tight">
                        {activeEvent.title}
                      </span>
                    )}

                    {/* Green check / Red cross indicator of KBM status */}
                    <span
                      className={`w-2.5 h-2.5 rounded-full inline-block self-end ml-auto ${
                        activeEvent
                          ? activeEvent.isKbmActive
                            ? "bg-emerald-500"
                            : "bg-error"
                          : isSunday
                          ? "bg-error"
                          : "bg-emerald-500"
                      }`}
                      title={
                        activeEvent
                          ? activeEvent.isKbmActive
                            ? "KBM Tetap Aktif"
                            : "KBM Libur"
                          : isSunday
                          ? "Minggu - KBM Libur"
                          : "Hari KBM Efektif"
                      }
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Color Legends */}
          <div className="flex flex-wrap gap-4 text-label-xs justify-center pt-2 border-t border-outline-variant/60">
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-error-container/20 border border-error/30" />
              <span className="text-on-surface-variant">Libur KBM</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-tertiary-container/20 border border-tertiary/30" />
              <span className="text-on-surface-variant">Non-KBM</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-secondary-container/20 border border-secondary/30" />
              <span className="text-on-surface-variant">Pekan Ujian</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3.5 h-3.5 rounded-full bg-emerald-500 border border-white" />
              <span className="text-on-surface-variant">KBM Aktif</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3.5 h-3.5 rounded-full bg-error border border-white" />
              <span className="text-on-surface-variant">KBM Libur</span>
            </div>
          </div>
        </div>

        {/* Sidebar Controls/Agenda list (Right side) */}
        <div className="lg:col-span-5 space-y-6">
          {/* Action Batch Form Panel (If dates selected) */}
          {selectedDates.length > 0 ? (
            <div className="bg-surface-container-lowest border border-outline-variant p-6 rounded-2xl shadow-md space-y-4">
              <div className="flex items-center justify-between border-b border-outline-variant pb-3">
                <h3 className="text-title-md font-bold text-on-surface">
                  Pilihan Tanggal ({selectedDates.length})
                </h3>
                <button
                  onClick={() => setSelectedDates([])}
                  className="text-label-xs font-bold text-error hover:underline cursor-pointer"
                >
                  Batalkan
                </button>
              </div>

              <div className="space-y-3 text-body-sm">
                <div>
                  <label className="block text-label-sm font-semibold text-on-surface-variant mb-1">
                    Judul Agenda *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: Libur Semester Ganjil, Testing Ahad"
                    value={batchTitle}
                    onChange={(e) => setBatchTitle(e.target.value)}
                    className="w-full px-3 py-2 bg-surface border border-outline-variant rounded-lg text-body-sm focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-label-sm font-semibold text-on-surface-variant mb-1">
                      Kategori Agenda
                    </label>
                    <select
                      value={batchType}
                      onChange={(e) => setBatchType(e.target.value as EventType)}
                      className="w-full px-3 py-2 bg-surface border border-outline-variant rounded-lg text-body-sm focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary"
                    >
                      <option value="HOLIDAY">Libur</option>
                      <option value="NON_KBM">Non-KBM</option>
                      <option value="EXAM">Ujian</option>
                      <option value="OTHER">Lainnya</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-label-sm font-semibold text-on-surface-variant mb-1">
                      Target Kelas
                    </label>
                    <select
                      value={batchGrade === null ? "" : batchGrade}
                      onChange={(e) => setBatchGrade(e.target.value === "" ? null : parseInt(e.target.value, 10))}
                      className="w-full px-3 py-2 bg-surface border border-outline-variant rounded-lg text-body-sm focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary"
                    >
                      <option value="">Semua Kelas</option>
                      <option value="7">Kelas 7</option>
                      <option value="8">Kelas 8</option>
                      <option value="9">Kelas 9</option>
                    </select>
                  </div>
                </div>

                <div className="flex items-center justify-between p-3 bg-surface-container rounded-lg border border-outline-variant">
                  <div>
                    <p className="text-label-sm font-bold text-on-surface">Kegiatan KBM Madrasah</p>
                    <p className="text-[10px] text-on-surface-variant">Tentukan status aktivitas absensi siswa/guru</p>
                  </div>
                  <button
                    onClick={() => setBatchKbmActive(!batchKbmActive)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all border cursor-pointer ${
                      batchKbmActive
                        ? "bg-emerald-500 hover:bg-emerald-600 text-white border-transparent"
                        : "bg-error hover:bg-error/90 text-white border-transparent"
                    }`}
                  >
                    <span className="material-symbols-outlined text-[16px]">
                      {batchKbmActive ? "check_circle" : "cancel"}
                    </span>
                    KBM {batchKbmActive ? "Tetap Aktif" : "Nonaktif"}
                  </button>
                </div>

                <div>
                  <label className="block text-label-sm font-semibold text-on-surface-variant mb-1.5">
                    Warna Kustom Agenda
                  </label>
                  <div className="flex items-center gap-2.5 bg-surface-container-low p-2.5 rounded-lg border border-outline-variant/50">
                    <input
                      type="color"
                      value={batchColor || "#6200ee"}
                      onChange={(e) => setBatchColor(e.target.value)}
                      className="w-8 h-8 rounded border border-outline-variant cursor-pointer shrink-0"
                    />
                    <input
                      type="text"
                      placeholder="Bawaan Kategori (Def)"
                      value={batchColor || ""}
                      onChange={(e) => {
                        const val = e.target.value;
                        if (val === "") {
                          setBatchColor(null);
                        } else if (val.startsWith("#")) {
                          setBatchColor(val);
                        }
                      }}
                      className="flex-1 px-3 py-1.5 bg-surface border border-outline-variant rounded-lg text-body-xs focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary font-mono text-on-surface"
                    />
                    {batchColor !== null && (
                      <button
                        type="button"
                        onClick={() => setBatchColor(null)}
                        className="text-label-xs font-bold text-error hover:underline cursor-pointer"
                      >
                        Reset
                      </button>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-label-sm font-semibold text-on-surface-variant mb-1">
                    Keterangan Tambahan
                  </label>
                  <textarea
                    placeholder="Deskripsi singkat kegiatan..."
                    value={batchDescription}
                    onChange={(e) => setBatchDescription(e.target.value)}
                    className="w-full px-3 py-2 bg-surface border border-outline-variant rounded-lg text-body-sm focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary h-20 resize-none"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-2 pt-2 border-t border-outline-variant">
                <button
                  onClick={handleSaveBatch}
                  disabled={isActionPending}
                  className="w-full py-2.5 bg-primary text-on-primary font-bold text-label-md rounded-xl hover:bg-primary/95 transition-all shadow cursor-pointer flex items-center justify-center gap-1"
                >
                  {isActionPending ? "Menyimpan..." : "Simpan Agenda Terpilih"}
                </button>
                <button
                  onClick={handleDeleteBatch}
                  disabled={isActionPending}
                  className="w-full py-2.5 bg-error-container/20 border border-error/20 text-error hover:bg-error-container/30 font-bold text-label-md rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1"
                >
                  {isActionPending ? "Memproses..." : "Hapus Blokir Terpilih"}
                </button>
              </div>
            </div>
          ) : (
            // Active events timeline list view (If no dates selected)
            <div className="bg-surface-container-lowest border border-outline-variant p-6 rounded-2xl shadow-md space-y-4">
              <h3 className="text-title-md font-bold text-on-surface flex items-center gap-1.5">
                <span className="material-symbols-outlined text-primary text-[20px]">calendar_today</span>
                Agenda Terdaftar
              </h3>
              
              <div className="text-xs text-on-surface-variant/80 bg-surface-container-low p-3 rounded-lg border border-outline-variant/60 leading-relaxed">
                👉 <strong>Tips:</strong> Klik satu atau serangkaian tanggal pada kalender di sebelah kiri untuk memblokir libur KBM atau mengaktifkan KBM secara masal.
              </div>

              <div className="space-y-4 max-h-[380px] overflow-y-auto pr-1">
                {activeEvents.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-label-sm font-bold text-tertiary uppercase tracking-wider">Sedang Berlangsung</p>
                    {activeEvents.map((event) => (
                      <MiniEventCard key={event.id} event={event} isReadOnly={isReadOnly} onDelete={handleDeleteSingle} isActionPending={isActionPending} />
                    ))}
                  </div>
                )}

                {upcomingEvents.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-label-sm font-bold text-primary uppercase tracking-wider">Akan Datang</p>
                    {upcomingEvents.map((event) => (
                      <MiniEventCard key={event.id} event={event} isReadOnly={isReadOnly} onDelete={handleDeleteSingle} isActionPending={isActionPending} />
                    ))}
                  </div>
                )}

                {activeEvents.length === 0 && upcomingEvents.length === 0 && (
                  <div className="text-center py-10 text-on-surface-variant/50">
                    <span className="material-symbols-outlined text-[40px] block mb-2">event_busy</span>
                    <p className="text-body-sm font-medium">Belum ada agenda akademik aktif.</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

interface MiniEventCardProps {
  event: AcademicEvent;
  isReadOnly: boolean;
  onDelete: (id: string, title: string) => void;
  isActionPending: boolean;
}

function MiniEventCard({ event, isReadOnly, onDelete, isActionPending }: MiniEventCardProps) {
  const typeConfig = EVENT_TYPE_CONFIG[event.eventType];
  const isHexColor = event.color && event.color.startsWith("#");
  
  const hexStyles = isHexColor && event.color
    ? {
        backgroundColor: hexToRgba(event.color, 0.15),
        borderColor: hexToRgba(event.color, 0.3),
      }
    : null;

  const config = typeConfig
    ? {
        ...typeConfig,
        ...(hexStyles ? { bg: "", border: "", text: "" } : {}),
      }
    : typeConfig;
  
  const start = new Date(event.startDate).toLocaleDateString("id-ID", { day: "numeric", month: "short" });
  const end = new Date(event.endDate).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });
  
  return (
    <div
      style={hexStyles || undefined}
      className={`p-3 bg-surface border rounded-xl shadow-xs flex items-start gap-2.5 ${hexStyles ? "" : config.border}`}
    >
      <span
        style={isHexColor && event.color ? { color: event.color } : undefined}
        className={`material-symbols-outlined text-[16px] mt-0.5 ${config.text}`}
      >
        {config.icon}
      </span>
      <div className="flex-1 min-w-0 text-body-xs">
        <div className="flex items-center gap-1.5">
          <p className="font-semibold text-on-surface truncate">{event.title}</p>
          <span
            style={isHexColor && event.color ? { color: event.color, backgroundColor: hexToRgba(event.color, 0.1) } : undefined}
            className={`text-[8px] font-bold px-1.5 py-0.5 rounded-full ${config.bg} ${config.text}`}
          >
            {config.label}
          </span>
        </div>
        <p className="text-[10px] text-on-surface-variant mt-0.5 font-medium">{start} - {end}</p>
        
        <div className={`flex items-center gap-0.5 mt-1 text-[9px] font-bold ${event.isKbmActive ? "text-emerald-600" : "text-error"}`}>
          <span className="material-symbols-outlined text-[12px]">{event.isKbmActive ? "check_circle" : "cancel"}</span>
          KBM {event.isKbmActive ? "Aktif" : "Libur"}
          {event.targetGrade !== null && ` (Kelas ${event.targetGrade})`}
        </div>
      </div>
      {!isReadOnly && (
        <button
          onClick={() => onDelete(event.id, event.title)}
          disabled={isActionPending}
          className="p-1 rounded hover:bg-error-container hover:text-error text-on-surface-variant transition-colors shrink-0 cursor-pointer disabled:opacity-40"
          title="Hapus"
        >
          <span className="material-symbols-outlined text-[16px]">delete</span>
        </button>
      )}
    </div>
  );
}
