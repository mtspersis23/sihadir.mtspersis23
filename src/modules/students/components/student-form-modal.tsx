"use client";

import React, { useState } from "react";
import { CreateStudentInput, UpdateStudentInput } from "../schemas/student.schema";

export interface StudentWithEnrollment {
  id: string;
  nis: string;
  name: string;
  gender: "MALE" | "FEMALE";
  status: "ACTIVE" | "INACTIVE";
  nisn?: string | null;
  birthPlace?: string | null;
  birthDate?: string | Date | null;
  nik?: string | null;
  phone?: string | null;
  fatherName?: string | null;
  motherName?: string | null;
  parentPhone?: string | null;
  enrollments: {
    class: {
      id: string;
      name: string;
      grade: number;
    } | null;
  }[];
}

export interface ClassSummary {
  id: string;
  name: string;
  grade: number;
}

interface StudentFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: CreateStudentInput | UpdateStudentInput) => Promise<boolean>;
  initialData?: StudentWithEnrollment | null;
  classes: ClassSummary[];
}

type TabType = "akademik" | "pribadi" | "ortu";

export function StudentFormModal({ isOpen, onClose, onSubmit, initialData, classes }: StudentFormModalProps) {
  const [activeTab, setActiveTab] = useState<TabType>("akademik");

  // State fields
  const [nis, setNis] = useState(initialData?.nis || "");
  const [hasNoNis, setHasNoNis] = useState(!initialData?.nis && initialData !== null && initialData !== undefined);
  const [name, setName] = useState(initialData?.name || "");
  const [gender, setGender] = useState<"MALE" | "FEMALE">(initialData?.gender || "MALE");
  const [status, setStatus] = useState<"ACTIVE" | "INACTIVE">(initialData?.status || "ACTIVE");
  const [classId, setClassId] = useState(initialData?.enrollments?.[0]?.class?.id || "");

  // New Fields
  const [nisn, setNisn] = useState(initialData?.nisn || "");
  const [hasNoNisn, setHasNoNisn] = useState(!initialData?.nisn && initialData !== null && initialData !== undefined);
  const [nik, setNik] = useState(initialData?.nik || "");
  const [birthPlace, setBirthPlace] = useState(initialData?.birthPlace || "");
  const [birthDate, setBirthDate] = useState(() => {
    if (initialData?.birthDate) {
      const d = new Date(initialData.birthDate);
      return d.toISOString().split("T")[0];
    }
    return "";
  });
  const [phone, setPhone] = useState(initialData?.phone || "");
  const [fatherName, setFatherName] = useState(initialData?.fatherName || "");
  const [motherName, setMotherName] = useState(initialData?.motherName || "");
  const [parentPhone, setParentPhone] = useState(initialData?.parentPhone || "");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    // Validate NIS Lokal if checkbox is not checked
    if (!hasNoNis && (!nis || nis.trim() === "")) {
      setError("NIS Lokal wajib diisi atau centang 'Belum memiliki NIS Lokal' jika belum ada.");
      setLoading(false);
      setActiveTab("akademik");
      return;
    }

    // Validate NISN if checkbox is not checked
    if (!hasNoNisn && (!nisn || nisn.trim() === "")) {
      setError("NISN wajib diisi atau centang 'Belum memiliki NISN' jika belum ada.");
      setLoading(false);
      setActiveTab("akademik");
      return;
    }

    const basePayload = {
      nis: hasNoNis ? null : (nis || null),
      name,
      gender,
      status,
      classId: classId || null,
      nisn: hasNoNisn ? null : (nisn || null),
      nik: nik || null,
      birthPlace: birthPlace || null,
      birthDate: birthDate || null,
      phone: phone || null,
      fatherName: fatherName || null,
      motherName: motherName || null,
      parentPhone: parentPhone || null,
    };

    const payload = initialData
      ? ({ ...basePayload, id: initialData.id } as UpdateStudentInput)
      : (basePayload as CreateStudentInput);

    try {
      const success = await onSubmit(payload);
      if (success) {
        onClose();
      }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : "Terjadi kesalahan saat memproses data";
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm animate-fade-in p-4 overflow-y-auto">
      <div className="bg-surface-container-lowest border border-outline-variant rounded-2xl w-full max-w-xl shadow-level-3 overflow-hidden flex flex-col my-8 animate-scale-up">
        {/* Header */}
        <div className="px-6 py-4 border-b border-outline-variant flex justify-between items-center bg-surface-container-lowest shrink-0">
          <h3 className="text-headline-sm font-bold text-on-surface">
            {initialData ? "Ubah Data Siswa" : "Tambah Siswa Baru"}
          </h3>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full text-on-surface-variant hover:bg-surface-container transition-all cursor-pointer"
            type="button"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        {/* Tab Header Navigation */}
        <div className="flex border-b border-outline-variant/60 bg-surface-container-lowest shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab("akademik")}
            className={`flex-1 py-3 text-label-md font-bold border-b-2 transition-all cursor-pointer ${
              activeTab === "akademik"
                ? "border-primary text-primary"
                : "border-transparent text-on-surface-variant hover:text-on-surface"
            }`}
          >
            1. Akademik
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("pribadi")}
            className={`flex-1 py-3 text-label-md font-bold border-b-2 transition-all cursor-pointer ${
              activeTab === "pribadi"
                ? "border-primary text-primary"
                : "border-transparent text-on-surface-variant hover:text-on-surface"
            }`}
          >
            2. Data Pribadi
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("ortu")}
            className={`flex-1 py-3 text-label-md font-bold border-b-2 transition-all cursor-pointer ${
              activeTab === "ortu"
                ? "border-primary text-primary"
                : "border-transparent text-on-surface-variant hover:text-on-surface"
            }`}
          >
            3. Orang Tua
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-4 max-h-[60vh]">
          {error && (
            <div className="p-3 bg-error-container text-on-error-container text-body-sm rounded-lg flex items-center gap-2">
              <span className="material-symbols-outlined text-[20px]">error</span>
              <span>{error}</span>
            </div>
          )}

          {/* TAB 1: AKADEMIK */}
          {activeTab === "akademik" && (
            <div className="space-y-4 animate-fade-in">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-label-md font-semibold text-on-surface-variant mb-1" htmlFor="nis">
                    NIS Lokal (Nomor Induk) {!hasNoNis && "*"}
                  </label>
                  <input
                    id="nis"
                    type="text"
                    disabled={hasNoNis}
                    value={hasNoNis ? "" : nis}
                    onChange={(e) => setNis(e.target.value)}
                    className="w-full px-3 py-2 bg-surface-container-lowest border border-outline-variant rounded-lg text-body-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all disabled:opacity-50"
                    placeholder={hasNoNis ? "Ditangguhkan" : "Masukkan NIS Lokal"}
                  />
                  <label className="flex items-center gap-2 mt-2 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={hasNoNis}
                      onChange={(e) => setHasNoNis(e.target.checked)}
                      className="rounded border-outline-variant text-primary focus:ring-primary/20 w-4 h-4 cursor-pointer"
                    />
                    <span className="text-body-xs text-on-surface-variant font-medium">Belum memiliki NIS Lokal</span>
                  </label>
                </div>

                <div>
                  <label className="block text-label-md font-semibold text-on-surface-variant mb-1" htmlFor="nisn">
                    NISN (Nasional) {!hasNoNisn && "*"}
                  </label>
                  <input
                    id="nisn"
                    type="text"
                    disabled={hasNoNisn}
                    value={hasNoNisn ? "" : nisn}
                    onChange={(e) => setNisn(e.target.value)}
                    className="w-full px-3 py-2 bg-surface-container-lowest border border-outline-variant rounded-lg text-body-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all disabled:opacity-50"
                    placeholder={hasNoNisn ? "Ditangguhkan" : "Masukkan 10 digit NISN"}
                  />
                  <label className="flex items-center gap-2 mt-2 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={hasNoNisn}
                      onChange={(e) => setHasNoNisn(e.target.checked)}
                      className="rounded border-outline-variant text-primary focus:ring-primary/20 w-4 h-4 cursor-pointer"
                    />
                    <span className="text-body-xs text-on-surface-variant font-medium">Belum memiliki NISN</span>
                  </label>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-label-md font-semibold text-on-surface-variant mb-1" htmlFor="classId">
                    Kelas Saat Ini
                  </label>
                  <select
                    id="classId"
                    value={classId}
                    onChange={(e) => setClassId(e.target.value)}
                    className="w-full px-3 py-2 bg-surface-container-lowest border border-outline-variant rounded-lg text-body-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all cursor-pointer"
                  >
                    <option value="">-- Tanpa Kelas --</option>
                    {classes.map((cls) => (
                      <option key={cls.id} value={cls.id}>
                        Kelas {cls.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-label-md font-semibold text-on-surface-variant mb-1" htmlFor="status">
                    Status Siswa *
                  </label>
                  <select
                    id="status"
                    value={status}
                    onChange={(e) => setStatus(e.target.value as "ACTIVE" | "INACTIVE")}
                    className="w-full px-3 py-2 bg-surface-container-lowest border border-outline-variant rounded-lg text-body-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all cursor-pointer"
                  >
                    <option value="ACTIVE">Aktif</option>
                    <option value="INACTIVE">Nonaktif</option>
                  </select>
                </div>
              </div>
              
              <div className="pt-4 flex justify-end">
                <button
                  type="button"
                  onClick={() => setActiveTab("pribadi")}
                  className="px-4 py-2 bg-secondary-container text-primary rounded-lg text-label-md font-bold hover:bg-primary/5 transition-all flex items-center gap-1 cursor-pointer"
                >
                  Lanjut ke Data Pribadi
                  <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                </button>
              </div>
            </div>
          )}

          {/* TAB 2: DATA PRIBADI */}
          {activeTab === "pribadi" && (
            <div className="space-y-4 animate-fade-in">
              <div>
                <label className="block text-label-md font-semibold text-on-surface-variant mb-1" htmlFor="name">
                  Nama Lengkap Siswa *
                </label>
                <input
                  id="name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 bg-surface-container-lowest border border-outline-variant rounded-lg text-body-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                  placeholder="Masukkan nama lengkap siswa"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-label-md font-semibold text-on-surface-variant mb-1" htmlFor="nik">
                    NIK (Nomor Induk Kependudukan)
                  </label>
                  <input
                    id="nik"
                    type="text"
                    value={nik}
                    onChange={(e) => setNik(e.target.value)}
                    className="w-full px-3 py-2 bg-surface-container-lowest border border-outline-variant rounded-lg text-body-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                    placeholder="16 digit NIK"
                  />
                </div>

                <div>
                  <label className="block text-label-md font-semibold text-on-surface-variant mb-1" htmlFor="gender">
                    Jenis Kelamin *
                  </label>
                  <select
                    id="gender"
                    value={gender}
                    onChange={(e) => setGender(e.target.value as "MALE" | "FEMALE")}
                    className="w-full px-3 py-2 bg-surface-container-lowest border border-outline-variant rounded-lg text-body-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all cursor-pointer"
                  >
                    <option value="MALE">Laki-laki</option>
                    <option value="FEMALE">Perempuan</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-label-md font-semibold text-on-surface-variant mb-1" htmlFor="birthPlace">
                    Tempat Lahir
                  </label>
                  <input
                    id="birthPlace"
                    type="text"
                    value={birthPlace}
                    onChange={(e) => setBirthPlace(e.target.value)}
                    className="w-full px-3 py-2 bg-surface-container-lowest border border-outline-variant rounded-lg text-body-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                    placeholder="e.g. Cirebon"
                  />
                </div>

                <div>
                  <label className="block text-label-md font-semibold text-on-surface-variant mb-1" htmlFor="birthDate">
                    Tanggal Lahir
                  </label>
                  <input
                    id="birthDate"
                    type="date"
                    value={birthDate}
                    onChange={(e) => setBirthDate(e.target.value)}
                    className="w-full px-3 py-2 bg-surface-container-lowest border border-outline-variant rounded-lg text-body-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all cursor-pointer"
                  />
                </div>
              </div>

              <div>
                <label className="block text-label-md font-semibold text-on-surface-variant mb-1" htmlFor="phone">
                  No. HP Siswa <span className="text-on-surface-variant/50 font-normal">(opsional)</span>
                </label>
                <input
                  id="phone"
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-3 py-2 bg-surface-container-lowest border border-outline-variant rounded-lg text-body-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                  placeholder="e.g. 08123456789"
                />
              </div>

              <div className="pt-4 flex justify-between">
                <button
                  type="button"
                  onClick={() => setActiveTab("akademik")}
                  className="px-4 py-2 border border-outline-variant rounded-lg text-label-md font-bold text-on-surface hover:bg-surface-container transition-all flex items-center gap-1 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px]">arrow_back</span>
                  Kembali
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("ortu")}
                  className="px-4 py-2 bg-secondary-container text-primary rounded-lg text-label-md font-bold hover:bg-primary/5 transition-all flex items-center gap-1 cursor-pointer"
                >
                  Lanjut ke Data Orang Tua
                  <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                </button>
              </div>
            </div>
          )}

          {/* TAB 3: DATA ORANG TUA */}
          {activeTab === "ortu" && (
            <div className="space-y-4 animate-fade-in">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-label-md font-semibold text-on-surface-variant mb-1" htmlFor="fatherName">
                    Nama Lengkap Ayah
                  </label>
                  <input
                    id="fatherName"
                    type="text"
                    value={fatherName}
                    onChange={(e) => setFatherName(e.target.value)}
                    className="w-full px-3 py-2 bg-surface-container-lowest border border-outline-variant rounded-lg text-body-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                    placeholder="Nama lengkap ayah kandung"
                  />
                </div>

                <div>
                  <label className="block text-label-md font-semibold text-on-surface-variant mb-1" htmlFor="motherName">
                    Nama Lengkap Ibu
                  </label>
                  <input
                    id="motherName"
                    type="text"
                    value={motherName}
                    onChange={(e) => setMotherName(e.target.value)}
                    className="w-full px-3 py-2 bg-surface-container-lowest border border-outline-variant rounded-lg text-body-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                    placeholder="Nama lengkap ibu kandung"
                  />
                </div>
              </div>

              <div>
                <label className="block text-label-md font-semibold text-on-surface-variant mb-1" htmlFor="parentPhone">
                  No. HP Orang Tua / Wali <span className="text-on-surface-variant/50 font-normal">(opsional)</span>
                </label>
                <input
                  id="parentPhone"
                  type="text"
                  value={parentPhone}
                  onChange={(e) => setParentPhone(e.target.value)}
                  className="w-full px-3 py-2 bg-surface-container-lowest border border-outline-variant rounded-lg text-body-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                  placeholder="e.g. 08987654321"
                />
              </div>

              <div className="pt-4 flex justify-between">
                <button
                  type="button"
                  onClick={() => setActiveTab("pribadi")}
                  className="px-4 py-2 border border-outline-variant rounded-lg text-label-md font-bold text-on-surface hover:bg-surface-container transition-all flex items-center gap-1 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px]">arrow_back</span>
                  Kembali
                </button>
              </div>
            </div>
          )}

          {/* Actions (Always visible at the bottom of form) */}
          <div className="pt-4 border-t border-outline-variant/50 flex justify-end gap-3 shrink-0">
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
              className="px-5 py-2 bg-primary text-on-primary rounded-lg text-label-md font-bold hover:bg-primary-container transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50 shadow-sm"
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="animate-spin inline-block w-4 h-4 border-2 border-on-primary border-t-transparent rounded-full"></span>
                  Menyimpan...
                </>
              ) : (
                "Simpan Data Siswa"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
