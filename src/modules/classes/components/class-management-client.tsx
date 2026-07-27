"use client";

import React, { useState } from "react";
import { ClassGrid } from "./class-grid";
import { ClassFormModal, ClassWithDetails } from "./class-form-modal";
import { createClassAction, updateClassAction, deleteClassAction } from "../actions/class.action";
import { CreateClassInput, UpdateClassInput } from "../schemas/class.schema";
import { TeacherWithUser } from "@/src/modules/teachers/components/teacher-form-modal";
import { ExamRoomsClient } from "@/src/modules/exam-rooms/components/exam-rooms-client";
import { ExamRoom } from "@prisma/client";

interface ClassManagementClientProps {
  initialClasses: ClassWithDetails[];
  teachers: TeacherWithUser[];
  examRooms: ExamRoom[];
  userRole?: string;
}

export function ClassManagementClient({ initialClasses, teachers, examRooms, userRole = "TEACHER" }: ClassManagementClientProps) {
  const isReadOnly = userRole === "TEACHER";
  const [classes, setClasses] = useState<ClassWithDetails[]>(initialClasses);
  const [activeTab, setActiveTab] = useState<"classes" | "examRooms">("classes");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedClass, setSelectedClass] = useState<ClassWithDetails | null>(null);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const handleAddClick = () => {
    setSelectedClass(null);
    setIsModalOpen(true);
  };

  const handleEditClick = (cls: ClassWithDetails) => {
    setSelectedClass(cls);
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    setMessage(null);
    const res = await deleteClassAction(id);
    if (res.success) {
      setClasses((prev) => prev.filter((c) => c.id !== id));
      setMessage({ type: "success", text: "Kelas berhasil dihapus" });
    } else {
      setMessage({ type: "error", text: res.error || "Gagal menghapus kelas" });
    }
  };

  const handleFormSubmit = async (data: CreateClassInput | UpdateClassInput) => {
    setMessage(null);
    if (selectedClass) {
      // Update
      const res = await updateClassAction(data as UpdateClassInput);
      if (res.success && res.data) {
        setClasses((prev) =>
          prev.map((c) => (c.id === selectedClass.id ? (res.data as ClassWithDetails) : c))
        );
        setMessage({ type: "success", text: "Data kelas berhasil diperbarui" });
        return true;
      } else {
        throw new Error(res.error || "Gagal memperbarui data kelas");
      }
    } else {
      // Create
      const res = await createClassAction(data as CreateClassInput);
      if (res.success && res.data) {
        setClasses((prev) => [...prev, res.data as ClassWithDetails].sort((a, b) => {
          if (a.grade !== b.grade) return a.grade - b.grade;
          return a.name.localeCompare(b.name);
        }));
        setMessage({ type: "success", text: "Kelas baru berhasil ditambahkan" });
        return true;
      } else {
        throw new Error(res.error || "Gagal menambahkan kelas baru");
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Tabs Selector */}
      <div className="flex border-b border-outline-variant bg-surface-container-lowest rounded-t-xl px-2 shrink-0">
        <button
          onClick={() => setActiveTab("classes")}
          className={`px-4 py-3 text-body-sm font-semibold border-b-2 transition-all cursor-pointer ${
            activeTab === "classes"
              ? "border-primary text-primary"
              : "border-transparent text-on-surface-variant hover:text-on-surface"
          }`}
        >
          Kelas Reguler
        </button>
        <button
          onClick={() => setActiveTab("examRooms")}
          className={`px-4 py-3 text-body-sm font-semibold border-b-2 transition-all cursor-pointer ${
            activeTab === "examRooms"
              ? "border-primary text-primary"
              : "border-transparent text-on-surface-variant hover:text-on-surface"
          }`}
        >
          Ruang Ujian
        </button>
      </div>

      {activeTab === "classes" ? (
        <>
          {/* Header */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h2 className="text-headline-md font-headline-md font-bold text-on-surface">Manajemen Kelas</h2>
              <p className="text-body-sm font-body-sm text-on-surface-variant mt-1">
                Kelola data kelas, tingkat kelas paralel, dan penetapan wali kelas untuk tahun ajaran aktif.
              </p>
            </div>
            {!isReadOnly && (
              <button
                onClick={handleAddClick}
                className="flex items-center gap-2 px-4 py-2 bg-primary rounded-lg text-body-sm font-label-md text-on-primary hover:bg-primary-container transition-colors shadow-sm cursor-pointer font-bold"
              >
                <span className="material-symbols-outlined text-sm">add</span>
                Tambah Kelas
              </button>
            )}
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

          {/* Bento Grid */}
          <ClassGrid
            classes={classes}
            onEdit={handleEditClick}
            onDelete={handleDelete}
            isReadOnly={isReadOnly}
          />

          {/* Form Modal */}
          {isModalOpen && (
            <ClassFormModal
              key={selectedClass?.id || "new"}
              isOpen={isModalOpen}
              onClose={() => setIsModalOpen(false)}
              onSubmit={handleFormSubmit}
              initialData={selectedClass}
              teachers={teachers}
            />
          )}
        </>
      ) : (
        <div className="space-y-4 animate-fade-in">
          <div>
            <h2 className="text-headline-md font-headline-md font-bold text-on-surface">Ruang Ujian</h2>
            <p className="text-body-sm font-body-sm text-on-surface-variant mt-1">
              Kelola data ruang ujian yang digunakan untuk pelaksanaan UTS, UAS, atau asesmen lainnya.
            </p>
          </div>
          <ExamRoomsClient initialRooms={examRooms} isReadOnly={isReadOnly} />
        </div>
      )}
    </div>
  );
}
