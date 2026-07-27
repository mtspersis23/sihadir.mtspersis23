"use client";

import { useState, useTransition } from "react";
import { createAcademicYearAction, setActiveAcademicYearAction, setActiveSemesterAction } from "../actions/academic-year.action";
import { useRouter } from "next/navigation";

interface Semester {
  id: string;
  name: string;
  isActive: boolean;
}

interface AcademicYear {
  id: string;
  name: string;
  isActive: boolean;
  semesters: Semester[];
}

interface AcademicYearClientProps {
  initialCycles: AcademicYear[];
}

export function AcademicYearClient({ initialCycles }: AcademicYearClientProps) {
  const router = useRouter();
  const [cycles, setCycles] = useState<AcademicYear[]>(initialCycles);
  const [showModal, setShowModal] = useState(false);
  const [newYearName, setNewYearName] = useState("");
  
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  
  const [isPending, startTransition] = useTransition();

  const activeYear = cycles.find((y) => y.isActive);

  async function handleSetYearActive(id: string, name: string) {
    if (!confirm(`Aktifkan tahun akademik "${name}"? Ini akan menonaktifkan tahun akademik lainnya.`)) return;
    setMessage(null);

    const res = await setActiveAcademicYearAction(id);
    if (res.success) {
      setCycles((prev) =>
        prev.map((y) => ({
          ...y,
          isActive: y.id === id,
        }))
      );
      setMessage({ type: "success", text: `Tahun akademik "${name}" berhasil diaktifkan.` });
      startTransition(() => router.refresh());
    } else {
      setMessage({ type: "error", text: res.error || "Gagal mengaktifkan tahun akademik." });
    }
  }

  async function handleSetSemesterActive(id: string, name: string) {
    if (!confirm(`Aktifkan semester "${name}"? Ini akan menonaktifkan semester lainnya di tahun akademik ini.`)) return;
    setMessage(null);

    const res = await setActiveSemesterAction(id);
    if (res.success) {
      setCycles((prev) =>
        prev.map((y) => ({
          ...y,
          semesters: y.semesters.map((s) => ({
            ...s,
            isActive: s.id === id,
          })),
        }))
      );
      setMessage({ type: "success", text: `Semester "${name}" berhasil diaktifkan.` });
      startTransition(() => router.refresh());
    } else {
      setMessage({ type: "error", text: res.error || "Gagal mengaktifkan semester." });
    }
  }

  async function handleCreateYear(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    const res = await createAcademicYearAction({ name: newYearName });
    setIsLoading(false);

    if (res.success && res.data) {
      const newYear: AcademicYear = {
        id: res.data.id,
        name: res.data.name,
        isActive: res.data.isActive,
        semesters: [
          { id: "ganjil-seed", name: "Ganjil", isActive: true }, // temporary seeded view before refetch
          { id: "genap-seed", name: "Genap", isActive: false },
        ],
      };
      setCycles((prev) => [newYear, ...prev]);
      setMessage({ type: "success", text: `Tahun akademik "${newYearName}" berhasil ditambahkan.` });
      setShowModal(false);
      setNewYearName("");
      startTransition(() => router.refresh());
    } else {
      setError(res.error || "Terjadi kesalahan.");
    }
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-headline-md font-headline-md font-bold text-on-surface">Tahun Akademik & Semester</h2>
          <p className="text-body-sm font-body-sm text-on-surface-variant mt-1">
            Atur siklus tahun ajaran dan semester aktif untuk penugasan dan absensi KBM.
          </p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 px-4 py-2.5 bg-primary rounded-lg text-body-sm font-label-md text-on-primary hover:bg-primary/90 transition-colors shadow-sm cursor-pointer font-bold shrink-0"
        >
          <span className="material-symbols-outlined text-[20px]">add</span>
          Tambah Tahun Ajaran
        </button>
      </div>

      {/* Alert Message */}
      {message && (
        <div
          className={`p-4 rounded-xl border text-body-sm flex items-center gap-2 animate-fade-in ${
            message.type === "success"
              ? "bg-[#ECFDF5] border-[#D1FAE5] text-[#065F46]"
              : "bg-error-container border-error text-on-error-container"
          }`}
        >
          <span className="material-symbols-outlined text-[20px]">
            {message.type === "success" ? "check_circle" : "error"}
          </span>
          <span>{message.text}</span>
        </div>
      )}

      {/* Active Cycle Callout Panel */}
      {activeYear && (
        <div className="p-6 bg-primary/[0.04] border border-primary/20 rounded-2xl flex items-center gap-4 shadow-sm">
          <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary shrink-0">
            <span className="material-symbols-outlined text-[28px]">calendar_today</span>
          </div>
          <div>
            <h3 className="text-title-md font-bold text-on-surface">Siklus Aktif Saat Ini</h3>
            <p className="text-body-sm text-on-surface-variant mt-0.5">
              Tahun Ajaran <span className="font-bold text-primary">{activeYear.name}</span> • Semester{" "}
              <span className="font-bold text-primary">
                {activeYear.semesters.find((s) => s.isActive)?.name ?? "-"}
              </span>
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Side: Academic Years List */}
        <div className="lg:col-span-2 space-y-4">
          <div className="p-4 bg-surface-container-low rounded-xl border border-outline-variant">
            <h3 className="text-title-sm font-bold text-on-surface mb-3 flex items-center gap-2">
              <span className="material-symbols-outlined text-primary text-[20px]">history</span>
              Daftar Tahun Ajaran
            </h3>
            <div className="space-y-3">
              {cycles.map((year) => (
                <div
                  key={year.id}
                  className={`p-4 rounded-xl border flex items-center justify-between shadow-sm transition-all ${
                    year.isActive
                      ? "bg-surface-container-lowest border-primary shadow-primary/5"
                      : "bg-surface-container-lowest border-outline-variant hover:border-on-surface-variant/30"
                  }`}
                >
                  <div>
                    <h4 className="font-bold text-on-surface flex items-center gap-2">
                      Tahun Ajaran {year.name}
                      {year.isActive && (
                        <span className="text-label-xs px-2 py-0.5 rounded-full bg-primary-container text-on-primary-container font-semibold animate-pulse">
                          Aktif
                        </span>
                      )}
                    </h4>
                    <p className="text-label-sm text-on-surface-variant mt-0.5">
                      Jumlah Semester: {year.semesters.length}
                    </p>
                  </div>
                  {!year.isActive && (
                    <button
                      onClick={() => handleSetYearActive(year.id, year.name)}
                      className="px-3 py-1.5 border border-outline-variant rounded-lg text-xs font-bold hover:bg-surface-container transition-all cursor-pointer"
                    >
                      Aktifkan
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Side: Semesters List for active Year */}
        <div className="space-y-4">
          <div className="p-4 bg-surface-container-low rounded-xl border border-outline-variant">
            <h3 className="text-title-sm font-bold text-on-surface mb-3 flex items-center gap-2">
              <span className="material-symbols-outlined text-primary text-[20px]">event_note</span>
              Semester ({activeYear?.name ?? "Tidak Ada TA Aktif"})
            </h3>
            <div className="space-y-3">
              {activeYear ? (
                activeYear.semesters.map((sem) => (
                  <div
                    key={sem.id}
                    className={`p-4 rounded-xl border flex items-center justify-between shadow-sm transition-all ${
                      sem.isActive
                        ? "bg-surface-container-lowest border-primary"
                        : "bg-surface-container-lowest border-outline-variant"
                    }`}
                  >
                    <div>
                      <h4 className="font-bold text-on-surface flex items-center gap-2">
                        Semester {sem.name}
                        {sem.isActive && (
                          <span className="text-label-xs px-2 py-0.5 rounded-full bg-primary-container text-on-primary-container font-semibold">
                            Aktif
                          </span>
                        )}
                      </h4>
                    </div>
                    {!sem.isActive && (
                      <button
                        onClick={() => handleSetSemesterActive(sem.id, sem.name)}
                        className="px-3 py-1.5 border border-outline-variant rounded-lg text-xs font-bold hover:bg-surface-container transition-all cursor-pointer"
                      >
                        Aktifkan
                      </button>
                    )}
                  </div>
                ))
              ) : (
                <p className="text-xs text-center text-on-surface-variant py-4">
                  Silakan aktifkan tahun ajaran terlebih dahulu.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Add Year Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-surface w-full max-w-md rounded-2xl shadow-2xl border border-outline-variant flex flex-col overflow-hidden animate-scale-up">
            <div className="flex items-center justify-between px-6 py-4 border-b border-outline-variant bg-surface shrink-0">
              <h2 className="text-title-md font-semibold text-on-surface">Tambah Tahun Ajaran</h2>
              <button
                onClick={() => setShowModal(false)}
                className="p-1.5 rounded-full hover:bg-surface-container text-on-surface-variant transition-colors"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <form onSubmit={handleCreateYear} className="p-6 space-y-4">
              {error && (
                <div className="p-3 bg-error-container text-on-error-container rounded-lg text-xs font-medium flex items-center gap-2">
                  <span className="material-symbols-outlined text-[16px]">error</span>
                  {error}
                </div>
              )}

              <div className="space-y-1.5">
                <label className="text-label-md font-medium text-on-surface-variant">Tahun Ajaran <span className="text-error">*</span></label>
                <input
                  type="text"
                  className="w-full px-4 py-2 bg-surface-container-lowest border border-outline-variant rounded-lg text-body-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                  placeholder="e.g. 2024/2025"
                  value={newYearName}
                  onChange={(e) => setNewYearName(e.target.value)}
                  required
                />
                <p className="text-[11px] text-on-surface-variant/70">
                  Format harus YYYY/YYYY (contoh: 2024/2025). Semester Ganjil & Genap akan terbuat otomatis.
                </p>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-outline-variant mt-6">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 border border-outline-variant rounded-lg text-body-sm font-semibold hover:bg-surface-container transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="px-4 py-2 bg-primary text-on-primary rounded-lg text-body-sm font-bold hover:bg-primary/90 transition-colors disabled:opacity-50"
                >
                  {isLoading ? "Menyimpan..." : "Tambah"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
