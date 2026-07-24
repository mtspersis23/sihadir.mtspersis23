"use client";

import React, { useState } from "react";
import { StudentWithEnrollment, ClassSummary } from "./student-form-modal";

interface StudentTableProps {
  students: StudentWithEnrollment[];
  classes: ClassSummary[];
  onEdit: (student: StudentWithEnrollment) => void;
  onDelete: (id: string) => void;
}

export function StudentTable({ students, classes, onEdit, onDelete }: StudentTableProps) {
  const [search, setSearch] = useState("");
  const [gradeFilter, setGradeFilter] = useState("");
  const [classFilter, setClassFilter] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Filter Logic
  const filteredStudents = students.filter((student) => {
    const enrollment = student.enrollments?.[0];
    const studentClass = enrollment?.class;

    const matchesSearch =
      student.name.toLowerCase().includes(search.toLowerCase()) ||
      student.nis.includes(search);

    const matchesGrade = gradeFilter
      ? studentClass?.grade === parseInt(gradeFilter)
      : true;

    const matchesClass = classFilter
      ? studentClass?.id === classFilter
      : true;

    return matchesSearch && matchesGrade && matchesClass;
  });

  // Pagination Logic
  const totalPages = Math.ceil(filteredStudents.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedStudents = filteredStudents.slice(startIndex, startIndex + itemsPerPage);

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  const getInitials = (name: string) => {
    const words = name.replace(/[^a-zA-Z\s]/g, "").split(" ");
    if (words.length >= 2) {
      return `${words[0][0]}${words[1][0]}`.toUpperCase();
    }
    return words[0] ? words[0][0].toUpperCase() : "S";
  };

  return (
    <div className="bg-surface-container-lowest rounded-xl border border-outline-variant shadow-sm overflow-hidden flex flex-col">
      {/* Filters Toolbar */}
      <div className="p-4 border-b border-outline-variant flex flex-col sm:flex-row gap-4 justify-between bg-surface-container-lowest shrink-0">
        <div className="relative w-full sm:w-72">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant/60 text-[20px]">
            search
          </span>
          <input
            type="text"
            className="w-full pl-10 pr-4 py-2 bg-surface-container-lowest border border-outline-variant rounded-lg text-body-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
            placeholder="Cari siswa (Nama atau NIS)..."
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
            value={gradeFilter}
            onChange={(e) => {
              setGradeFilter(e.target.value);
              setClassFilter(""); // Reset class filter when grade changes
              setCurrentPage(1);
            }}
          >
            <option value="">Semua Jenjang (Grade)</option>
            <option value="7">Grade 7</option>
            <option value="8">Grade 8</option>
            <option value="9">Grade 9</option>
          </select>
          <select
            className="px-3 py-2 bg-surface-container-lowest border border-outline-variant rounded-lg text-body-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all appearance-none cursor-pointer"
            value={classFilter}
            onChange={(e) => {
              setClassFilter(e.target.value);
              setCurrentPage(1);
            }}
          >
            <option value="">Semua Kelas</option>
            {classes
              .filter((c) => (gradeFilter ? c.grade === parseInt(gradeFilter) : true))
              .map((c) => (
                <option key={c.id} value={c.id}>
                  Kelas {c.name}
                </option>
              ))}
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto flex-1">
        <table className="w-full text-left border-collapse min-w-[700px]">
          <thead>
            <tr className="border-b border-surface-variant bg-surface-container-low text-label-sm font-bold text-on-surface-variant uppercase tracking-wider">
              <th className="py-4 px-6">Siswa</th>
              <th className="py-4 px-6">NIS</th>
              <th className="py-4 px-6">Jenis Kelamin</th>
              <th className="py-4 px-6">Kelas</th>
              <th className="py-4 px-6">Status</th>
              <th className="py-4 px-6 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="text-body-sm text-on-surface divide-y divide-surface-variant">
            {paginatedStudents.length > 0 ? (
              paginatedStudents.map((student) => {
                const enrollment = student.enrollments?.[0];
                const studentClass = enrollment?.class;

                return (
                  <tr key={student.id} className="hover:bg-surface-container-low transition-colors group">
                    <td className="py-3 px-6 flex items-center gap-3">
                      <div className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs shrink-0 ${
                        student.gender === "MALE"
                          ? "bg-primary-container text-on-primary-fixed-variant"
                          : "bg-secondary-container text-on-secondary-container"
                      }`}>
                        {getInitials(student.name)}
                      </div>
                      <span className="font-semibold text-on-surface">{student.name}</span>
                    </td>
                    <td className="py-3 px-6 text-on-surface-variant font-medium">{student.nis}</td>
                    <td className="py-3 px-6 text-on-surface">
                      {student.gender === "MALE" ? "Laki-laki" : "Perempuan"}
                    </td>
                    <td className="py-3 px-6 text-on-surface font-semibold">
                      {studentClass ? (
                        <span className="inline-flex items-center px-2 py-0.5 rounded bg-primary-container/20 text-primary text-xs">
                          {studentClass.name}
                        </span>
                      ) : (
                        <span className="text-outline text-xs">-</span>
                      )}
                    </td>
                    <td className="py-3 px-6">
                      {student.status === "ACTIVE" ? (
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
                    <td className="py-3 px-6 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => onEdit(student)}
                          className="p-1.5 text-on-surface-variant hover:text-primary hover:bg-surface-container rounded-lg transition-colors cursor-pointer"
                          title="Edit Siswa"
                        >
                          <span className="material-symbols-outlined text-[20px]">edit</span>
                        </button>
                        <button
                          onClick={() => {
                            if (confirm(`Apakah Anda yakin ingin menghapus data siswa ${student.name}?`)) {
                              onDelete(student.id);
                            }
                          }}
                          className="p-1.5 text-on-surface-variant hover:text-error hover:bg-error-container/20 rounded-lg transition-colors cursor-pointer"
                          title="Hapus Siswa"
                        >
                          <span className="material-symbols-outlined text-[20px]">delete</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan={6} className="py-8 text-center text-on-surface-variant">
                  Tidak ada data siswa ditemukan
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
              {Math.min(startIndex + itemsPerPage, filteredStudents.length)}
            </span>{" "}
            dari <span className="font-semibold text-on-surface">{filteredStudents.length}</span> siswa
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
