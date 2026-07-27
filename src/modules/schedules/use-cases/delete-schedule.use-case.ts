import { ScheduleRepository } from "../repositories/schedule.repository";
import { prisma } from "@/src/common/lib/prisma";

export class DeleteScheduleUseCase {
  constructor(private scheduleRepo = new ScheduleRepository()) {}

  async execute(id: string) {
    const existing = await this.scheduleRepo.findById(id);
    if (!existing) {
      throw new Error("Jadwal pelajaran tidak ditemukan.");
    }

    // Find all schedules in the same combined class group:
    // - The parent schedule (if existing has a linkedScheduleId)
    // - Any children schedules pointing to this schedule
    // - Any sibling schedules pointing to the same parent
    const parentId = existing.linkedScheduleId || existing.id;

    const groupSchedules = await prisma.masterSchedule.findMany({
      where: {
        OR: [
          { id: parentId },
          { linkedScheduleId: parentId }
        ]
      }
    });

    if (groupSchedules.length > 1) {
      const ids = groupSchedules.map(s => s.id);
      
      // Delete all in a transaction. Set linkedScheduleId to null first to avoid NoAction FK constraint errors
      await prisma.$transaction([
        prisma.masterSchedule.updateMany({
          where: { id: { in: ids } },
          data: { linkedScheduleId: null }
        }),
        prisma.masterSchedule.deleteMany({
          where: { id: { in: ids } }
        })
      ]);
      return { count: ids.length };
    }

    await this.scheduleRepo.delete(id);
    return { count: 1 };
  }
}
