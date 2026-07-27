import { prisma } from "@/src/common/lib/prisma";
import { Status, Gender } from "@prisma/client";

export class HardDeleteTeacherUseCase {
  async execute(teacherId: string) {
    if (!teacherId) {
      throw new Error("ID guru wajib ditentukan");
    }

    // 1. Dapatkan data guru yang akan dihapus
    const teacher = await prisma.teacher.findUnique({
      where: { id: teacherId },
    });

    if (!teacher) {
      throw new Error("Guru tidak ditemukan");
    }

    // Hindari menghapus placeholder guru itu sendiri
    if (teacher.code === "DELETED_TEACHER_PLACEHOLDER") {
      throw new Error("Tidak dapat menghapus data guru placeholder sistem");
    }

    // 2. Dapatkan atau buat placeholder guru terhapus
    let placeholder = await prisma.teacher.findUnique({
      where: { code: "DELETED_TEACHER_PLACEHOLDER" },
    });

    if (!placeholder) {
      placeholder = await prisma.teacher.create({
        data: {
          code: "DELETED_TEACHER_PLACEHOLDER",
          name: "[Guru] telah di hapus",
          gender: Gender.MALE,
          phone: "0000000000",
          isPlaceholder: true,
          status: Status.INACTIVE,
        },
      });
    }

    const placeholderId = placeholder.id;
    const userId = teacher.userId;

    // 3. Jalankan pembersihan dan migrasi dalam transaksi
    await prisma.$transaction(async (tx) => {
      // a. Nullable relations - set to null
      await tx.class.updateMany({
        where: { homeroomTeacherId: teacherId },
        data: { homeroomTeacherId: null },
      });

      await tx.staff.updateMany({
        where: { teacherId: teacherId },
        data: { teacherId: null },
      });

      await tx.dailyTeacherAttendance.updateMany({
        where: { piketTeacherId: teacherId },
        data: { piketTeacherId: null },
      });

      await tx.dailyStudentAttendance.updateMany({
        where: { recordedById: teacherId },
        data: { recordedById: null },
      });

      // b. Non-nullable relations - reroute to placeholder
      await tx.dailyAssignment.updateMany({
        where: { originalTeacherId: teacherId },
        data: { originalTeacherId: placeholderId },
      });

      await tx.dailyAssignment.updateMany({
        where: { assignedTeacherId: teacherId },
        data: { assignedTeacherId: placeholderId },
      });

      await tx.masterSchedule.updateMany({
        where: { teacherId: teacherId },
        data: { teacherId: placeholderId },
      });

      await tx.monitoringLog.updateMany({
        where: { piketTeacherId: teacherId },
        data: { piketTeacherId: placeholderId },
      });

      // c. Dependent relations - delete
      await tx.dailyTeacherAttendance.deleteMany({
        where: { teacherId: teacherId },
      });

      await tx.piketSchedule.deleteMany({
        where: { teacherId: teacherId },
      });

      await tx.assignmentExchange.deleteMany({
        where: {
          OR: [
            { requesterTeacherId: teacherId },
            { targetTeacherId: teacherId },
          ],
        },
      });

      // d. User and AuditLog cleanup
      if (userId) {
        await tx.auditLog.deleteMany({
          where: { userId: userId },
        });
      }

      // e. Delete Teacher
      await tx.teacher.delete({
        where: { id: teacherId },
      });

      // f. Delete User (credentials)
      if (userId) {
        await tx.user.delete({
          where: { id: userId },
        });
      }
    });

    return { success: true };
  }
}
