"use client";

import React, { useState } from "react";
import { StudentWithEnrollment, ClassSummary } from "./student-form-modal";

interface StudentTableProps {
  students: StudentWithEnrollment[];
  classes: ClassSummary[];
  onEdit: (student: StudentWithEnrollment) => void;
  onDelete: (id: string) => void;
  onDeleteMany?: (ids: string[]) => void;
  isAdminOrCurriculum?: boolean;
}

export function StudentTable({ students, classes, onEdit, onDelete, onDeleteMany, isAdminOrCurriculum = false }: StudentTableProps) {
  const [search, setSearch] = useState("");
  const [gradeFilter, setGradeFilter] = useState("");
  const [classFilter, setClassFilter] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Selected Student for Detail Modal
  const [detailStudent, setDetailStudent] = useState<StudentWithEnrollment | null>(null);

  // Selected IDs for Bulk operations
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  // Filter Logic
  const filteredStudents = students.filter((student) => {
    const enrollment = student.enrollments?.[0];
    const studentClass = enrollment?.class;

    const matchesSearch =
      student.name.toLowerCase().includes(search.toLowerCase()) ||
      student.nis.includes(search) ||
      (student.nisn && student.nisn.includes(search)) ||
      (student.nik && student.nik.includes(search));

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

  const formatDate = (dateVal?: string | Date | null) => {
    if (!dateVal) return "-";
    const d = new Date(dateVal);
    if (isNaN(d.getTime())) return "-";
    return d.toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
  };

  return (
    <div className="bg-surface-container-lowest rounded-xl border border-outline-variant shadow-sm overflow-hidden flex flex-col">
      {/* Filters Toolbar */}
      <div className="p-4 border-b border-outline-variant flex flex-col sm:flex-row gap-4 justify-between bg-surface-container-lowest shrink-0">
        <div className="relative w-full sm:w-80">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant/60 text-[20px]">
            search
          </span>
          <input
            type="text"
            className="w-full pl-10 pr-4 py-2 bg-surface-container-lowest border border-outline-variant rounded-lg text-body-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
            placeholder="Cari (Nama, NIS Lokal, NISN, NIK)..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1);
            }}
          />
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <select
            className="px-3 py-2 bg-surface-container-lowest border border-outline-variant rounded-lg text-body-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all appearance-none cursor-pointer font-medium text-on-surface-variant"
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
            className="px-3 py-2 bg-surface-container-lowest border border-outline-variant rounded-lg text-body-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all appearance-none cursor-pointer font-medium text-on-surface-variant"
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

      {/* Bulk Actions Bar */}
      {selectedIds.size > 0 && isAdminOrCurriculum && (
        <div className="px-6 py-3.5 bg-error-container/10 border-b border-outline-variant flex items-center justify-between gap-4 animate-fade-in shrink-0">
          <span className="text-body-sm font-bold text-error flex items-center gap-1.5">
            <span className="material-symbols-outlined text-[20px]">check_box</span>
            {selectedIds.size} siswa terpilih
          </span>
          <div className="flex gap-2">
            <button
              onClick={() => setSelectedIds(new Set())}
              className="px-3.5 py-1.5 border border-outline-variant rounded-lg text-label-sm font-bold text-on-surface hover:bg-surface-container transition-colors cursor-pointer"
            >
              Batal
            </button>
            <button
              onClick={() => {
                if (
                  confirm(
                    `Apakah Anda yakin ingin menghapus ${selectedIds.size} data siswa yang terpilih? Tindakan ini akan menghapus seluruh data kehadiran dan pendaftaran kelas terkait, serta tidak dapat dibatalkan.`
                  )
                ) {
                  if (onDeleteMany) {
                    onDeleteMany(Array.from(selectedIds));
                    setSelectedIds(new Set());
                  }
                }
              }}
              className="px-3.5 py-1.5 bg-error text-on-error hover:bg-red-700 rounded-lg text-label-sm font-bold transition-all cursor-pointer shadow-sm flex items-center gap-1"
            >
              <span className="material-symbols-outlined text-[16px]">delete</span>
              Hapus Terpilih
            </button>
          </div>
        </div>
      )}

      {/* Table */}
      <div className="overflow-x-auto flex-1">
        <table className="w-full text-left border-collapse min-w-[950px]">
          <thead>
            <tr className="border-b border-surface-variant bg-surface-container-low text-label-sm font-bold text-on-surface-variant uppercase tracking-wider">
              {isAdminOrCurriculum && (
                <th className="py-4 px-4 w-12 text-center">
                  <input
                    type="checkbox"
                    className="rounded border-outline-variant text-primary focus:ring-primary/20 w-4.5 h-4.5 cursor-pointer accent-primary"
                    checked={
                      paginatedStudents.length > 0 &&
                      paginatedStudents.every((s) => selectedIds.has(s.id))
                    }
                    onChange={(e) => {
                      const checked = e.target.checked;
                      const newSelected = new Set(selectedIds);
                      paginatedStudents.forEach((s) => {
                        if (checked) {
                          newSelected.add(s.id);
                        } else {
                          newSelected.delete(s.id);
                        }
                      });
                      setSelectedIds(newSelected);
                    }}
                  />
                </th>
              )}
              <th className="py-4 px-6">Siswa</th>
              <th className="py-4 px-6">NIS Lokal</th>
              <th className="py-4 px-6">NISN</th>
              <th className="py-4 px-6">NIK</th>
              <th className="py-4 px-6">L/P</th>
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
                    {isAdminOrCurriculum && (
                      <td className="py-3 px-4 text-center">
                        <input
                          type="checkbox"
                          className="rounded border-outline-variant text-primary focus:ring-primary/20 w-4.5 h-4.5 cursor-pointer accent-primary"
                          checked={selectedIds.has(student.id)}
                          onChange={(e) => {
                            const checked = e.target.checked;
                            const newSelected = new Set(selectedIds);
                            if (checked) {
                              newSelected.add(student.id);
                            } else {
                              newSelected.delete(student.id);
                            }
                            setSelectedIds(newSelected);
                          }}
                        />
                      </td>
                    )}
                    <td className="py-3 px-6 flex items-center gap-3">
                      <div className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs shrink-0 ${
                        student.gender === "MALE"
                          ? "bg-primary-container text-on-primary-fixed-variant"
                          : "bg-secondary-container text-on-secondary-container"
                      }`}>
                        {getInitials(student.name)}
                      </div>
                      <span className="font-semibold text-on-surface leading-tight">{student.name}</span>
                    </td>
                    <td className="py-3 px-6 text-on-surface-variant font-medium">{student.nis || <span className="text-outline/40">-</span>}</td>
                    <td className="py-3 px-6 text-on-surface-variant font-medium">{student.nisn || <span className="text-outline/40">-</span>}</td>
                    <td className="py-3 px-6 text-on-surface-variant font-medium">{student.nik || <span className="text-outline/40">-</span>}</td>
                    <td className="py-3 px-6 text-on-surface font-semibold">
                      {student.gender === "MALE" ? "L" : "P"}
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
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => setDetailStudent(student)}
                          className="p-1.5 text-on-surface-variant hover:text-primary hover:bg-surface-container rounded-lg transition-colors cursor-pointer"
                          title="Detail Profil Siswa"
                        >
                          <span className="material-symbols-outlined text-[20px]">info</span>
                        </button>
                        {isAdminOrCurriculum && (
                          <>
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
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan={isAdminOrCurriculum ? 9 : 8} className="py-8 text-center text-on-surface-variant">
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
              className="p-2 border border-outline-variant rounded-lg hover:bg-surface-container disabled:opacity-50 transition-colors cursor-pointer flex items-center justify-center"
            >
              <span className="material-symbols-outlined text-[18px]">chevron_left</span>
            </button>
            {Array.from({ length: totalPages }).map((_, idx) => (
              <button
                key={idx}
                onClick={() => handlePageChange(idx + 1)}
                className={`w-9 h-9 rounded-lg text-body-sm font-semibold transition-all cursor-pointer ${
                  currentPage === idx + 1
                    ? "bg-primary text-on-primary shadow-sm"
                    : "border border-outline-variant hover:bg-surface-container text-on-surface"
                }`}
              >
                {idx + 1}
              </button>
            ))}
            <button
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
              className="p-2 border border-outline-variant rounded-lg hover:bg-surface-container disabled:opacity-50 transition-colors cursor-pointer flex items-center justify-center"
            >
              <span className="material-symbols-outlined text-[18px]">chevron_right</span>
            </button>
          </div>
        </div>
      )}

      {/* DETAIL MODAL POPUP */}
      {detailStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-fade-in overflow-y-auto">
          <div className="bg-surface-container-lowest border border-outline-variant rounded-2xl w-full max-w-lg shadow-level-3 overflow-hidden flex flex-col my-8 animate-scale-up animate-duration-200">
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-outline-variant bg-surface-container-lowest flex justify-between items-center shrink-0">
              <h3 className="text-headline-sm font-bold text-on-surface flex items-center gap-2">
                <span className="material-symbols-outlined text-primary">account_circle</span>
                Profil Lengkap Siswa
              </h3>
              <button
                onClick={() => setDetailStudent(null)}
                className="p-1 rounded-full hover:bg-surface-container text-on-surface-variant transition-all cursor-pointer"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-6 overflow-y-auto max-h-[70vh]">
              {/* Header Profile Summary */}
              <div className="flex items-center gap-4 p-4 bg-primary/[0.03] border border-primary/10 rounded-xl">
                <div className={`w-14 h-14 rounded-full flex items-center justify-center font-bold text-lg shrink-0 ${
                  detailStudent.gender === "MALE"
                    ? "bg-primary-container text-on-primary-fixed-variant"
                    : "bg-secondary-container text-on-secondary-container"
                }`}>
                  {getInitials(detailStudent.name)}
                </div>
                <div>
                  <h4 className="text-title-large font-bold text-on-surface leading-snug">{detailStudent.name}</h4>
                  <div className="flex flex-wrap items-center gap-2 mt-1.5">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded bg-primary-container/20 text-primary text-xs font-semibold">
                      Kelas {detailStudent.enrollments?.[0]?.class?.name || "Belum Ditentukan"}
                    </span>
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                      detailStudent.status === "ACTIVE"
                        ? "bg-[#ECFDF5] text-[#047857]"
                        : "bg-error-container text-on-error-container"
                    }`}>
                      {detailStudent.status === "ACTIVE" ? "Aktif" : "Nonaktif"}
                    </span>
                  </div>
                </div>
              </div>

              {/* Data Akademik */}
              <div className="space-y-3">
                <h5 className="text-label-md font-bold text-primary border-b border-outline-variant/60 pb-1 flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[18px]">school</span>
                  Informasi Akademik
                </h5>
                <div className="grid grid-cols-2 gap-4 text-body-sm">
                  <div>
                    <p className="text-on-surface-variant font-semibold">NIS Lokal (Sekolah)</p>
                    <p className="text-on-surface font-medium mt-0.5">{detailStudent.nis}</p>
                  </div>
                  <div>
                    <p className="text-on-surface-variant font-semibold">NISN (Nasional)</p>
                    <p className="text-on-surface font-medium mt-0.5">{detailStudent.nisn || <span className="text-outline/65 italic text-xs">Belum diisi</span>}</p>
                  </div>
                </div>
              </div>

              {/* Data Pribadi */}
              <div className="space-y-3">
                <h5 className="text-label-md font-bold text-primary border-b border-outline-variant/60 pb-1 flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[18px]">person</span>
                  Data Pribadi Siswa
                </h5>
                <div className="grid grid-cols-2 gap-y-3 gap-x-4 text-body-sm">
                  <div className="col-span-2">
                    <p className="text-on-surface-variant font-semibold">NIK (Nomor Induk Kependudukan)</p>
                    <p className="text-on-surface font-medium mt-0.5">{detailStudent.nik || <span className="text-outline/65 italic text-xs">Belum diisi</span>}</p>
                  </div>
                  <div>
                    <p className="text-on-surface-variant font-semibold">Jenis Kelamin</p>
                    <p className="text-on-surface font-medium mt-0.5">{detailStudent.gender === "MALE" ? "Laki-laki" : "Perempuan"}</p>
                  </div>
                  <div>
                    <p className="text-on-surface-variant font-semibold">No. HP Siswa</p>
                    <p className="text-on-surface font-medium mt-0.5">{detailStudent.phone || <span className="text-outline/65 italic text-xs">Belum diisi</span>}</p>
                  </div>
                  <div className="col-span-2">
                    <p className="text-on-surface-variant font-semibold">Tempat, Tanggal Lahir</p>
                    <p className="text-on-surface font-medium mt-0.5">
                      {detailStudent.birthPlace ? detailStudent.birthPlace : ""}{detailStudent.birthPlace && detailStudent.birthDate ? ", " : ""}{formatDate(detailStudent.birthDate)}
                      {!detailStudent.birthPlace && !detailStudent.birthDate && <span className="text-outline/65 italic text-xs">Belum diisi</span>}
                    </p>
                  </div>
                </div>
              </div>

              {/* Data Orang Tua */}
              <div className="space-y-3">
                <h5 className="text-label-md font-bold text-primary border-b border-outline-variant/60 pb-1 flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[18px]">family_history</span>
                  Data Orang Tua / Wali
                </h5>
                <div className="grid grid-cols-2 gap-y-3 gap-x-4 text-body-sm">
                  <div>
                    <p className="text-on-surface-variant font-semibold">Nama Ayah</p>
                    <p className="text-on-surface font-medium mt-0.5">{detailStudent.fatherName || <span className="text-outline/65 italic text-xs">Belum diisi</span>}</p>
                  </div>
                  <div>
                    <p className="text-on-surface-variant font-semibold">Nama Ibu</p>
                    <p className="text-on-surface font-medium mt-0.5">{detailStudent.motherName || <span className="text-outline/65 italic text-xs">Belum diisi</span>}</p>
                  </div>
                  <div className="col-span-2">
                    <p className="text-on-surface-variant font-semibold">No. HP Orang Tua / Wali</p>
                    <p className="text-on-surface font-medium mt-0.5">{detailStudent.parentPhone || <span className="text-outline/65 italic text-xs">Belum diisi</span>}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-4 border-t border-outline-variant/60 bg-surface-container-lowest flex justify-end shrink-0">
              <button
                onClick={() => setDetailStudent(null)}
                className="px-5 py-2 bg-primary text-on-primary rounded-lg text-label-md font-bold hover:bg-primary-container cursor-pointer shadow-sm"
              >
                Tutup Detail
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
