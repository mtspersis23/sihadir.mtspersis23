"use client";

import React, { useState } from "react";
import { StudentTable } from "./student-table";
import { StudentFormModal, StudentWithEnrollment, ClassSummary } from "./student-form-modal";
import { createStudentAction, updateStudentAction, deleteStudentAction } from "../actions/student.action";
import { CreateStudentInput, UpdateStudentInput } from "../schemas/student.schema";

interface StudentManagementClientProps {
  initialStudents: StudentWithEnrollment[];
  classes: ClassSummary[];
}

export function StudentManagementClient({ initialStudents, classes }: StudentManagementClientProps) {
  const [students, setStudents] = useState<StudentWithEnrollment[]>(initialStudents);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<StudentWithEnrollment | null>(null);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const handleAddClick = () => {
    setSelectedStudent(null);
    setIsModalOpen(true);
  };

  const handleEditClick = (student: StudentWithEnrollment) => {
    setSelectedStudent(student);
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    setMessage(null);
    const res = await deleteStudentAction(id);
    if (res.success) {
      setStudents((prev) => prev.filter((s) => s.id !== id));
      setMessage({ type: "success", text: "Data siswa berhasil dihapus" });
    } else {
      setMessage({ type: "error", text: res.error || "Gagal menghapus data siswa" });
    }
  };

  const handleFormSubmit = async (data: CreateStudentInput | UpdateStudentInput) => {
    setMessage(null);
    if (selectedStudent) {
      // Update
      const res = await updateStudentAction(data as UpdateStudentInput);
      if (res.success && res.data) {
        setStudents((prev) =>
          prev.map((s) => (s.id === selectedStudent.id ? (res.data as StudentWithEnrollment) : s))
        );
        setMessage({ type: "success", text: "Data siswa berhasil diperbarui" });
        return true;
      } else {
        throw new Error(res.error || "Gagal memperbarui data siswa");
      }
    } else {
      // Create
      const res = await createStudentAction(data as CreateStudentInput);
      if (res.success && res.data) {
        setStudents((prev) => [res.data as StudentWithEnrollment, ...prev]);
        setMessage({ type: "success", text: "Data siswa berhasil ditambahkan" });
        return true;
      } else {
        throw new Error(res.error || "Gagal menambahkan siswa baru");
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-headline-md font-headline-md font-bold text-on-surface">Manajemen Siswa</h2>
          <p className="text-body-sm font-body-sm text-on-surface-variant mt-1">
            Kelola data siswa, tingkat kelas, dan pendaftaran rombongan belajar.
          </p>
        </div>
        <button
          onClick={handleAddClick}
          className="flex items-center gap-2 px-4 py-2 bg-primary rounded-lg text-body-sm font-label-md text-on-primary hover:bg-primary-container transition-colors shadow-sm cursor-pointer font-bold"
        >
          <span className="material-symbols-outlined text-sm">add</span>
          Tambah Siswa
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

      {/* Table */}
      <StudentTable
        students={students}
        classes={classes}
        onEdit={handleEditClick}
        onDelete={handleDelete}
      />

      {/* Form Modal (conditional render with key guarantees state resets when student selection changes) */}
      {isModalOpen && (
        <StudentFormModal
          key={selectedStudent?.id || "new"}
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onSubmit={handleFormSubmit}
          initialData={selectedStudent}
          classes={classes}
        />
      )}
    </div>
  );
}
