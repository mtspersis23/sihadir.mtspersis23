"use client";

import React, { useState } from "react";
import { CreateStudentInput, UpdateStudentInput } from "../schemas/student.schema";

export interface StudentWithEnrollment {
  id: string;
  nis: string;
  name: string;
  gender: "MALE" | "FEMALE";
  status: "ACTIVE" | "INACTIVE";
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

export function StudentFormModal({ isOpen, onClose, onSubmit, initialData, classes }: StudentFormModalProps) {
  const [nis, setNis] = useState(initialData?.nis || "");
  const [name, setName] = useState(initialData?.name || "");
  const [gender, setGender] = useState<"MALE" | "FEMALE">(initialData?.gender || "MALE");
  const [status, setStatus] = useState<"ACTIVE" | "INACTIVE">(initialData?.status || "ACTIVE");
  const [classId, setClassId] = useState(initialData?.enrollments?.[0]?.class?.id || "");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const basePayload = {
      nis,
      name,
      gender,
      status,
      classId: classId || null,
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
      <div className="bg-surface-container-lowest border border-outline-variant rounded-2xl w-full max-w-lg shadow-level-3 overflow-hidden flex flex-col my-8">
        {/* Header */}
        <div className="px-6 py-4 border-b border-outline-variant flex justify-between items-center">
          <h3 className="text-headline-sm font-bold text-on-surface">
            {initialData ? "Ubah Data Siswa" : "Tambah Siswa Baru"}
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
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-4 max-h-[70vh]">
          {error && (
            <div className="p-3 bg-error-container text-on-error-container text-body-sm rounded-lg flex items-center gap-2">
              <span className="material-symbols-outlined text-[20px]">error</span>
              <span>{error}</span>
            </div>
          )}

          <div>
            <label className="block text-label-md font-semibold text-on-surface-variant mb-1" htmlFor="nis">
              NIS (Nomor Induk Siswa) *
            </label>
            <input
              id="nis"
              type="text"
              required
              value={nis}
              onChange={(e) => setNis(e.target.value)}
              className="w-full px-3 py-2 bg-surface-container-lowest border border-outline-variant rounded-lg text-body-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
              placeholder="Masukkan NIS"
            />
          </div>

          <div>
            <label className="block text-label-md font-semibold text-on-surface-variant mb-1" htmlFor="name">
              Nama Lengkap *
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

            <div>
              <label className="block text-label-md font-semibold text-on-surface-variant mb-1" htmlFor="status">
                Status *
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

          <div>
            <label className="block text-label-md font-semibold text-on-surface-variant mb-1" htmlFor="classId">
              Kelas Pengadopsi (Kelas Saat Ini)
            </label>
            <select
              id="classId"
              value={classId}
              onChange={(e) => setClassId(e.target.value)}
              className="w-full px-3 py-2 bg-surface-container-lowest border border-outline-variant rounded-lg text-body-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all cursor-pointer"
            >
              <option value="">-- Tanpa Kelas / Belum Ditentukan --</option>
              {classes.map((cls) => (
                <option key={cls.id} value={cls.id}>
                  Kelas {cls.name} (Grade {cls.grade})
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
