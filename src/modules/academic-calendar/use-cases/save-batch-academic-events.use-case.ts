import { EventType } from "@prisma/client";
import { prisma } from "@/src/common/lib/prisma";

export interface BatchSaveInput {
  dates: string[]; // List of YYYY-MM-DD strings
  title: string;
  eventType: EventType;
  isKbmActive: boolean;
  targetGrade?: number | null;
  description?: string;
  color?: string | null;
}

export class SaveBatchAcademicEventsUseCase {
  async execute(input: BatchSaveInput) {
    const { dates, title, eventType, isKbmActive, targetGrade = null, description = "", color = null } = input;

    if (!dates || dates.length === 0) {
      throw new Error("Pilih setidaknya satu tanggal pada kalender.");
    }

    if (!title.trim()) {
      throw new Error("Judul agenda wajib diisi.");
    }

    // Convert dates to Date objects and sort them chronologically
    const sortedDates = dates
      .map((d) => new Date(d))
      .sort((a, b) => a.getTime() - b.getTime());

    // Group sorted dates into contiguous ranges
    const ranges: Array<{ start: Date; end: Date }> = [];
    let currentRange: { start: Date; end: Date } | null = null;

    for (const date of sortedDates) {
      // Set to midnight for standard comparison
      date.setHours(0, 0, 0, 0);

      if (!currentRange) {
        currentRange = { start: date, end: date };
      } else {
        const nextDay = new Date(currentRange.end);
        nextDay.setDate(nextDay.getDate() + 1);
        nextDay.setHours(0, 0, 0, 0);

        if (date.getTime() === nextDay.getTime()) {
          // Contiguous day, extend range
          currentRange.end = date;
        } else {
          // Gap found, push current range and start a new one
          ranges.push(currentRange);
          currentRange = { start: date, end: date };
        }
      }
    }

    if (currentRange) {
      ranges.push(currentRange);
    }

    // Save in transaction: delete overlaps, insert new ranges
    await prisma.$transaction(async (tx) => {
      // Clean up overlapping events first
      for (const range of ranges) {
        const startOfDay = new Date(range.start);
        startOfDay.setHours(0, 0, 0, 0);
        
        const endOfDay = new Date(range.end);
        endOfDay.setHours(23, 59, 59, 999);

        // Delete events that overlap with this range
        await tx.academicEvent.deleteMany({
          where: {
            startDate: { lte: endOfDay },
            endDate: { gte: startOfDay },
          },
        });
      }

      // Create new events for each range
      for (const range of ranges) {
        const startOfDay = new Date(range.start);
        startOfDay.setHours(0, 0, 0, 0);
        
        const endOfDay = new Date(range.end);
        endOfDay.setHours(23, 59, 59, 999);

        await tx.academicEvent.create({
          data: {
            title,
            description,
            eventType,
            isKbmActive,
            targetGrade,
            color,
            startDate: startOfDay,
            endDate: endOfDay,
          },
        });
      }
    });

    return { success: true, count: ranges.length };
  }
}
