"use client";

import React, { useState } from "react";
import { CreateClassInput, UpdateClassInput } from "../schemas/class.schema";
import { TeacherWithUser } from "@/src/modules/teachers/components/teacher-form-modal";

export interface ClassWithDetails {
  id: string;
  name: string;
  grade: number;
  homeroomTeacher?: {
    id: string;
    name: string;
  } | null;
  academicYearId: string;
  _count?: {
    enrollments: number;
  };
}

interface ClassFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: CreateClassInput | UpdateClassInput) => Promise<boolean>;
  initialData?: ClassWithDetails | null;
  teachers: TeacherWithUser[];
}

export function ClassFormModal({ isOpen, onClose, onSubmit, initialData, teachers }: ClassFormModalProps) {
  const [name, setName] = useState(initialData?.name || "");
  const [grade, setGrade] = useState<number>(initialData?.grade || 7);
  const [homeroomTeacherId, setHomeroomTeacherId] = useState(initialData?.homeroomTeacher?.id || "");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const basePayload = {
      name,
      grade,
      homeroomTeacherId: homeroomTeacherId || null,
    };

    const payload = initialData
      ? ({ ...basePayload, id: initialData.id } as UpdateClassInput)
      : (basePayload as CreateClassInput);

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
            {initialData ? "Ubah Data Kelas" : "Tambah Kelas Baru"}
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
              <span>{error}</span>
            </div>
          )}

          <div>
            <label className="block text-label-md font-semibold text-on-surface-variant mb-1" htmlFor="name">
              Nama Kelas *
            </label>
            <input
              id="name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2 bg-surface-container-lowest border border-outline-variant rounded-lg text-body-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
              placeholder="Contoh: VII-A, VIII-B"
            />
          </div>

          <div>
            <label className="block text-label-md font-semibold text-on-surface-variant mb-1" htmlFor="grade">
              Tingkat (Grade) *
            </label>
            <select
              id="grade"
              value={grade}
              onChange={(e) => setGrade(parseInt(e.target.value))}
              className="w-full px-3 py-2 bg-surface-container-lowest border border-outline-variant rounded-lg text-body-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all cursor-pointer"
            >
              <option value="7">Tingkat 7 (Grade 7)</option>
              <option value="8">Tingkat 8 (Grade 8)</option>
              <option value="9">Tingkat 9 (Grade 9)</option>
              <option value="10">Tingkat 10 (Grade 10)</option>
              <option value="11">Tingkat 11 (Grade 11)</option>
              <option value="12">Tingkat 12 (Grade 12)</option>
            </select>
          </div>

          <div>
            <label className="block text-label-md font-semibold text-on-surface-variant mb-1" htmlFor="homeroomTeacherId">
              Wali Kelas
            </label>
            <select
              id="homeroomTeacherId"
              value={homeroomTeacherId}
              onChange={(e) => setHomeroomTeacherId(e.target.value)}
              className="w-full px-3 py-2 bg-surface-container-lowest border border-outline-variant rounded-lg text-body-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all cursor-pointer"
            >
              <option value="">-- Pilih Wali Kelas --</option>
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
