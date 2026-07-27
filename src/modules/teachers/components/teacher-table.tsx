"use client";

import React, { useState } from "react";
import { TeacherWithUser } from "./teacher-form-modal";

interface TeacherTableProps {
  teachers: TeacherWithUser[];
  onEdit: (teacher: TeacherWithUser) => void;
  onDelete: (id: string) => void;
  onHardDelete?: (id: string) => void;
  isArchivedMode?: boolean;
  onRestore?: (id: string) => void;
  isReadOnly?: boolean;
}

export function TeacherTable({ teachers, onEdit, onDelete, onHardDelete, isArchivedMode = false, onRestore, isReadOnly = false }: TeacherTableProps) {
  const [search, setSearch] = useState("");
  const [genderFilter, setGenderFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Filter & Search Logic
  const filteredTeachers = teachers.filter((teacher) => {
    const matchesSearch =
      teacher.name.toLowerCase().includes(search.toLowerCase()) ||
      (teacher.nip && teacher.nip.includes(search));
    const matchesGender = genderFilter ? teacher.gender === genderFilter : true;
    const matchesStatus = statusFilter ? teacher.status === statusFilter : true;
    return matchesSearch && matchesGender && matchesStatus;
  });

  // Pagination Logic
  const totalPages = Math.ceil(filteredTeachers.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedTeachers = filteredTeachers.slice(startIndex, startIndex + itemsPerPage);

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  // Helper for teacher initials
  const getInitials = (name: string) => {
    const words = name.replace(/[^a-zA-Z\s]/g, "").split(" ");
    if (words.length >= 2) {
      return `${words[0][0]}${words[1][0]}`.toUpperCase();
    }
    return words[0] ? words[0][0].toUpperCase() : "T";
  };

  return (
    <div className="bg-surface-container-lowest rounded-xl border border-outline-variant shadow-sm overflow-hidden flex flex-col">
      {/* Search & Filter Toolbar */}
      <div className="p-4 border-b border-outline-variant flex flex-col sm:flex-row gap-4 justify-between bg-surface-container-lowest shrink-0">
        <div className="relative w-full sm:w-72">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant/60 text-[20px]">
            search
          </span>
          <input
            type="text"
            className="w-full pl-10 pr-4 py-2 bg-surface-container-lowest border border-outline-variant rounded-lg text-body-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
            placeholder="Cari nama atau NIP..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1);
            }}
          />
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <select
            className="px-3 py-2 bg-surface-container-lowest border border-outline-variant rounded-lg text-body-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all appearance-none cursor-pointer"
            value={genderFilter}
            onChange={(e) => {
              setGenderFilter(e.target.value);
              setCurrentPage(1);
            }}
          >
            <option value="">Semua Jenis Kelamin</option>
            <option value="MALE">Laki-laki</option>
            <option value="FEMALE">Perempuan</option>
          </select>
          <select
            className="px-3 py-2 bg-surface-container-lowest border border-outline-variant rounded-lg text-body-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all appearance-none cursor-pointer"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setCurrentPage(1);
            }}
          >
            <option value="">Semua Status</option>
            <option value="ACTIVE">Aktif</option>
            <option value="INACTIVE">Nonaktif</option>
          </select>
        </div>
      </div>

      {/* Table Container */}
      <div className="overflow-x-auto flex-1">
        <table className="w-full text-left border-collapse min-w-[700px]">
          <thead>
            <tr className="border-b border-surface-variant bg-surface-container-low text-label-sm font-bold text-on-surface-variant uppercase tracking-wider">
              <th className="py-4 px-6">Guru</th>
              <th className="py-4 px-6">Kode</th>
              <th className="py-4 px-6">NIP</th>
              <th className="py-4 px-6">Kontak</th>
              <th className="py-4 px-6">Email Login</th>
              <th className="py-4 px-6">Wali Kelas</th>
              <th className="py-4 px-6">Status</th>
              {!isReadOnly && <th className="py-4 px-6 text-right">Aksi</th>}
            </tr>
          </thead>
          <tbody className="text-body-sm text-on-surface divide-y divide-surface-variant">
            {paginatedTeachers.length > 0 ? (
              paginatedTeachers.map((teacher) => (
                <tr key={teacher.id} className="hover:bg-surface-container-low transition-colors group">
                  <td className="py-3 px-6 flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-xs shrink-0 ${
                      teacher.gender === "MALE"
                        ? "bg-primary-container text-on-primary-fixed-variant"
                        : "bg-secondary-container text-on-secondary-container"
                    }`}>
                      {getInitials(teacher.name)}
                    </div>
                    <div>
                      <p className="font-semibold text-on-surface leading-tight">{teacher.name}</p>
                      <p className="text-label-sm text-on-surface-variant">
                        {teacher.gender === "MALE" ? "Laki-laki" : "Perempuan"}
                      </p>
                    </div>
                  </td>
                  <td className="py-3 px-6 text-on-surface-variant font-bold">
                    {teacher.code ? (
                      <span className="inline-flex items-center px-2 py-0.5 rounded bg-primary-container/20 text-primary text-xs font-bold">
                        {teacher.code}
                      </span>
                    ) : (
                      <span className="text-outline text-xs">-</span>
                    )}
                  </td>
                  <td className="py-3 px-6 text-on-surface-variant font-medium">
                    {teacher.nip || <span className="text-outline text-xs">-</span>}
                  </td>
                  <td className="py-3 px-6 text-on-surface">{teacher.phone}</td>
                  <td className="py-3 px-6 text-on-surface-variant">
                    {teacher.user?.email || <span className="text-outline text-xs">Belum ada akun</span>}
                  </td>
                  <td className="py-3 px-6 text-on-surface font-semibold">
                    {"homeroomClass" in teacher && teacher.homeroomClass ? (
                      <span className="inline-flex items-center px-2 py-0.5 rounded bg-primary-container/20 text-primary text-xs">
                        {(teacher.homeroomClass as { name: string }).name}
                      </span>
                    ) : (
                      <span className="text-outline text-xs">-</span>
                    )}
                  </td>
                  <td className="py-3 px-6">
                    {teacher.status === "ACTIVE" ? (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#ECFDF5] text-[#047857]">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#059669]"></span>
                        Aktif
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-error-container text-on-error-container">
                        <span className="w-1.5 h-1.5 rounded-full bg-error"></span>
                        Nonaktif
                      </span>
                    )}
                  </td>
                  {!isReadOnly && (
                    <td className="py-3 px-6 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {isArchivedMode ? (
                          <div className="flex gap-2">
                            <button
                              onClick={() => onRestore && onRestore(teacher.id)}
                              className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 hover:bg-emerald-600 border border-emerald-300 hover:border-emerald-600 text-emerald-700 hover:text-white rounded-lg transition-all cursor-pointer shadow-sm text-xs font-bold"
                              title="Restore Guru"
                            >
                              <span className="material-symbols-outlined text-[16px]">settings_backup_restore</span>
                              Pulihkan
                            </button>
                            {onHardDelete && (
                              <button
                                onClick={() => {
                                  if (confirm(`PERINGATAN KRITIS: Apakah Anda yakin ingin menghapus PERMANEN guru ${teacher.name}? Semua riwayat absen & jadwal asisten guru ini akan dialihkan ke placeholder sistem terhapus.`)) {
                                    onHardDelete(teacher.id);
                                  }
                                }}
                                className="flex items-center gap-1.5 px-3 py-1.5 bg-rose-50 hover:bg-rose-600 border border-rose-300 hover:border-rose-600 text-rose-700 hover:text-white rounded-lg transition-all cursor-pointer shadow-sm text-xs font-bold"
                                title="Hapus Permanen Guru"
                              >
                                <span className="material-symbols-outlined text-[16px]">delete_forever</span>
                                Hapus Permanen
                              </button>
                            )}
                          </div>
                        ) : (
                          <>
                            <button
                              onClick={() => onEdit(teacher)}
                              className="p-1.5 text-on-surface-variant hover:text-primary hover:bg-surface-container rounded-lg transition-colors cursor-pointer"
                              title="Edit Guru"
                            >
                              <span className="material-symbols-outlined text-[20px]">edit</span>
                            </button>
                            <button
                              onClick={() => {
                                if (confirm(`Apakah Anda yakin ingin menghapus data guru ${teacher.name}?`)) {
                                  onDelete(teacher.id);
                                }
                              }}
                              className="p-1.5 text-on-surface-variant hover:text-error hover:bg-error-container/20 rounded-lg transition-colors cursor-pointer"
                              title="Hapus Guru"
                            >
                              <span className="material-symbols-outlined text-[20px]">delete</span>
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  )}
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={isReadOnly ? 7 : 8} className="py-8 text-center text-on-surface-variant">
                  Tidak ada data guru ditemukan
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      {totalPages > 1 && (
        <div className="px-6 py-4 border-t border-outline-variant flex items-center justify-between bg-surface-container-lowest shrink-0">
          <div className="text-body-sm text-on-surface-variant">
            Menampilkan <span className="font-semibold text-on-surface">{startIndex + 1}</span> sampai{" "}
            <span className="font-semibold text-on-surface">
              {Math.min(startIndex + itemsPerPage, filteredTeachers.length)}
            </span>{" "}
            dari <span className="font-semibold text-on-surface">{filteredTeachers.length}</span> guru
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
              className="px-3 py-1.5 border border-outline-variant rounded-md text-sm text-on-surface-variant hover:bg-surface-container disabled:opacity-50 cursor-pointer"
            >
              Sebelumnya
            </button>
            <span className="px-3 py-1.5 text-sm font-semibold text-on-surface">
              Halaman {currentPage} dari {totalPages}
            </span>
            <button
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
              className="px-3 py-1.5 border border-outline-variant rounded-md text-sm text-on-surface-variant hover:bg-surface-container disabled:opacity-50 cursor-pointer"
            >
              Berikutnya
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
