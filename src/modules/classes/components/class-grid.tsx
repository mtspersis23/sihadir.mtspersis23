"use client";

import React from "react";
import Link from "next/link";
import { ClassWithDetails } from "./class-form-modal";

interface ClassGridProps {
  classes: ClassWithDetails[];
  onEdit: (cls: ClassWithDetails) => void;
  onDelete: (id: string) => void;
  isReadOnly?: boolean;
}

export function ClassGrid({ classes, onEdit, onDelete, isReadOnly = false }: ClassGridProps) {
  if (classes.length === 0) {
    return (
      <div className="py-12 text-center text-on-surface-variant bg-surface-container-lowest border border-outline-variant rounded-xl shadow-sm">
        <span className="material-symbols-outlined text-[48px] text-outline">
          school
        </span>
        <p className="mt-2 text-body-md">Belum ada data kelas pada tahun ajaran aktif</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {classes.map((cls) => {
        const studentCount = cls._count?.enrollments ?? 0;

        return (
          <div
            key={cls.id}
            className="bg-surface-container-lowest rounded-xl p-5 shadow-level-1 border border-outline-variant hover:-translate-y-[2px] hover:shadow-level-2 transition-all duration-300 flex flex-col group"
          >
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="text-headline-md font-headline-md text-on-surface font-bold">
                  {cls.name}
                </h3>
                <div className="flex items-center gap-2 mt-1">
                  <span className="px-2 py-0.5 rounded-full bg-surface-variant text-on-surface-variant text-label-sm font-label-sm">
                    Tingkat {cls.grade}
                  </span>
                </div>
              </div>
              {!isReadOnly && (
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => onEdit(cls)}
                    className="p-1.5 text-on-surface-variant hover:text-primary hover:bg-surface-container-high rounded-md transition-colors cursor-pointer"
                    title="Edit Kelas"
                  >
                    <span className="material-symbols-outlined text-[18px]">edit</span>
                  </button>
                  <button
                    onClick={() => {
                      if (
                        confirm(
                          `Apakah Anda yakin ingin menghapus kelas ${cls.name}? Menghapus kelas akan menghapus semua pendaftaran siswa di kelas ini.`
                        )
                      ) {
                        onDelete(cls.id);
                      }
                    }}
                    className="p-1.5 text-on-surface-variant hover:text-error hover:bg-error-container rounded-md transition-colors cursor-pointer"
                    title="Hapus Kelas"
                  >
                    <span className="material-symbols-outlined text-[18px]">delete</span>
                  </button>
                </div>
              )}
            </div>

            <div className="space-y-3 flex-1 mb-6">
              {/* Homeroom Teacher */}
              <div className="flex items-center gap-3 text-body-sm">
                <div className="w-8 h-8 rounded-full bg-secondary-container flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-on-secondary-container text-[16px]">
                    person
                  </span>
                </div>
                <div>
                  <p className="text-label-sm text-on-surface-variant leading-none">Wali Kelas</p>
                  <p className="text-on-surface font-medium mt-1">
                    {cls.homeroomTeacher?.name || (
                      <span className="text-outline italic text-xs font-normal">Belum ditentukan</span>
                    )}
                  </p>
                </div>
              </div>

              {/* Students Count */}
              <div className="flex items-center gap-3 text-body-sm">
                <div className="w-8 h-8 rounded-full bg-primary-container/20 flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-primary text-[16px]">
                    groups
                  </span>
                </div>
                <div>
                  <p className="text-label-sm text-on-surface-variant leading-none">Jumlah Siswa</p>
                  <p className="text-on-surface font-medium mt-1">{studentCount} Terdaftar</p>
                </div>
              </div>
            </div>

            {/* View Students Link */}
            <Link
              href={`/students?classId=${cls.id}`}
              className="w-full py-2 border border-outline-variant text-on-surface-variant rounded-lg text-label-md font-bold hover:bg-surface-container-low transition-colors flex justify-center items-center gap-2 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">visibility</span>
              Lihat Daftar Siswa
            </Link>
          </div>
        );
      })}
    </div>
  );
}
