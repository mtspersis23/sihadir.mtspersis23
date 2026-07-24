"use client";

import React, { useState } from "react";
import { TeacherTable } from "./teacher-table";
import { TeacherFormModal, TeacherWithUser } from "./teacher-form-modal";
import { createTeacherAction, updateTeacherAction, deleteTeacherAction } from "../actions/teacher.action";
import { CreateTeacherInput, UpdateTeacherInput } from "../schemas/teacher.schema";

interface TeacherManagementClientProps {
  initialTeachers: TeacherWithUser[];
}

export function TeacherManagementClient({ initialTeachers }: TeacherManagementClientProps) {
  const [teachers, setTeachers] = useState<TeacherWithUser[]>(initialTeachers);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedTeacher, setSelectedTeacher] = useState<TeacherWithUser | null>(null);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const handleAddClick = () => {
    setSelectedTeacher(null);
    setIsModalOpen(true);
  };

  const handleEditClick = (teacher: TeacherWithUser) => {
    setSelectedTeacher(teacher);
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    setMessage(null);
    const res = await deleteTeacherAction(id);
    if (res.success) {
      setTeachers((prev) => prev.filter((t) => t.id !== id));
      setMessage({ type: "success", text: "Data guru berhasil dihapus" });
    } else {
      setMessage({ type: "error", text: res.error || "Gagal menghapus data guru" });
    }
  };

  const handleFormSubmit = async (data: CreateTeacherInput | UpdateTeacherInput) => {
    setMessage(null);
    if (selectedTeacher) {
      // Update
      const res = await updateTeacherAction(data as UpdateTeacherInput);
      if (res.success && res.data) {
        setTeachers((prev) =>
          prev.map((t) => (t.id === selectedTeacher.id ? (res.data as TeacherWithUser) : t))
        );
        setMessage({ type: "success", text: "Data guru berhasil diperbarui" });
        return true;
      } else {
        throw new Error(res.error || "Gagal memperbarui data guru");
      }
    } else {
      // Create
      const res = await createTeacherAction(data as CreateTeacherInput);
      if (res.success && res.data) {
        setTeachers((prev) => [res.data as TeacherWithUser, ...prev]);
        setMessage({ type: "success", text: "Data guru berhasil ditambahkan" });
        return true;
      } else {
        throw new Error(res.error || "Gagal menambahkan guru baru");
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-headline-md font-headline-md font-bold text-on-surface">Manajemen Guru</h2>
          <p className="text-body-sm font-body-sm text-on-surface-variant mt-1">
            Kelola direktori data guru aktif dan akun login sistem.
          </p>
        </div>
        <button
          onClick={handleAddClick}
          className="flex items-center gap-2 px-4 py-2 bg-primary rounded-lg text-body-sm font-label-md text-on-primary hover:bg-primary-container transition-colors shadow-sm cursor-pointer font-bold"
        >
          <span className="material-symbols-outlined text-sm">add</span>
          Tambah Guru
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
      <TeacherTable
        teachers={teachers}
        onEdit={handleEditClick}
        onDelete={handleDelete}
      />

      {/* Form Modal (conditional render with key guarantees state resets when teacher selection changes) */}
      {isModalOpen && (
        <TeacherFormModal
          key={selectedTeacher?.id || "new"}
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onSubmit={handleFormSubmit}
          initialData={selectedTeacher}
        />
      )}
    </div>
  );
}
