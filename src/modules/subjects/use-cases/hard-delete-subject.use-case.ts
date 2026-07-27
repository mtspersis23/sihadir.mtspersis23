import { prisma } from "@/src/common/lib/prisma";

export class HardDeleteSubjectUseCase {
  async execute(subjectId: string) {
    if (!subjectId) {
      throw new Error("ID mata pelajaran wajib ditentukan");
    }

    // 1. Dapatkan data mapel yang akan dihapus
    const subject = await prisma.subject.findUnique({
      where: { id: subjectId },
    });

    if (!subject) {
      throw new Error("Mata pelajaran tidak ditemukan");
    }

    // Hindari menghapus placeholder mapel itu sendiri
    if (subject.code === "DELETED_SUBJECT_PLACEHOLDER") {
      throw new Error("Tidak dapat menghapus data mata pelajaran placeholder sistem");
    }

    // 2. Dapatkan atau buat placeholder mapel terhapus
    let placeholder = await prisma.subject.findUnique({
      where: { code: "DELETED_SUBJECT_PLACEHOLDER" },
    });

    if (!placeholder) {
      placeholder = await prisma.subject.create({
        data: {
          code: "DELETED_SUBJECT_PLACEHOLDER",
          name: "[Mata Pelajaran] telah di hapus",
          description: "Placeholder untuk mata pelajaran yang telah dihapus permanen",
        },
      });
    }

    const placeholderId = placeholder.id;

    // 3. Jalankan migrasi relasi dan hapus mapel dalam transaksi
    await prisma.$transaction(async (tx) => {
      // a. Alihkan relasi non-nullable ke placeholder
      await tx.dailyAssignment.updateMany({
        where: { subjectId: subjectId },
        data: { subjectId: placeholderId },
      });

      await tx.masterSchedule.updateMany({
        where: { subjectId: subjectId },
        data: { subjectId: placeholderId },
      });

      // b. Hapus Mapel
      await tx.subject.delete({
        where: { id: subjectId },
      });
    });

    return { success: true };
  }
}
