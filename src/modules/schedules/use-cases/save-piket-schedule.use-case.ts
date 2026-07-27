import { DayOfWeek } from "@prisma/client";
import { prisma } from "@/src/common/lib/prisma";

export class SavePiketScheduleUseCase {
  async execute(params: {
    scheduleSetId: string;
    dayOfWeek: DayOfWeek;
    teacherId: string;
  }) {
    if (!params.scheduleSetId) {
      throw new Error("ID set jadwal harus diisi.");
    }

    if (!params.dayOfWeek) {
      throw new Error("Hari harus diisi.");
    }

    // If teacherId is empty, delete the piket record for this day if it exists
    if (!params.teacherId) {
      const existing = await prisma.piketSchedule.findUnique({
        where: {
          dayOfWeek_scheduleSetId: {
            dayOfWeek: params.dayOfWeek,
            scheduleSetId: params.scheduleSetId,
          },
        },
      });

      if (existing) {
        await prisma.piketSchedule.delete({
          where: { id: existing.id },
        });
      }

      return { success: true, deleted: true };
    }

    // Otherwise, perform upsert
    const updated = await prisma.piketSchedule.upsert({
      where: {
        dayOfWeek_scheduleSetId: {
          dayOfWeek: params.dayOfWeek,
          scheduleSetId: params.scheduleSetId,
        },
      },
      update: {
        teacherId: params.teacherId,
      },
      create: {
        dayOfWeek: params.dayOfWeek,
        scheduleSetId: params.scheduleSetId,
        teacherId: params.teacherId,
      },
    });

    return { success: true, data: updated };
  }
}
