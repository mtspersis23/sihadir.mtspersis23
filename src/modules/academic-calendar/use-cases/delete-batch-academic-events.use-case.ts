import { prisma } from "@/src/common/lib/prisma";

export class DeleteBatchAcademicEventsUseCase {
  async execute(dates: string[]) {
    if (!dates || dates.length === 0) {
      throw new Error("Pilih setidaknya satu tanggal untuk dihapus agendanya.");
    }

    await prisma.$transaction(async (tx) => {
      for (const d of dates) {
        const targetDate = new Date(d);
        const startOfDay = new Date(targetDate);
        startOfDay.setHours(0, 0, 0, 0);
        
        const endOfDay = new Date(targetDate);
        endOfDay.setHours(23, 59, 59, 999);

        // Delete events overlapping this date
        await tx.academicEvent.deleteMany({
          where: {
            startDate: { lte: endOfDay },
            endDate: { gte: startOfDay },
          },
        });
      }
    });

    return { success: true };
  }
}
