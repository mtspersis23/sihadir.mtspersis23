import { prisma } from "@/src/common/lib/prisma";

export interface DateAvailabilityResult {
  isSchoolDay: boolean;
  event: {
    id: string;
    title: string;
    description: string | null;
    eventType: string;
    isKbmActive: boolean;
  } | null;
  reason: string;
}

export class CheckDateAvailabilityUseCase {
  async execute(date: Date, grade?: number): Promise<DateAvailabilityResult> {
    const targetStart = new Date(date);
    targetStart.setHours(0, 0, 0, 0);
    const targetEnd = new Date(date);
    targetEnd.setHours(23, 59, 59, 999);

    // 1. Check for overlapping academic events first (optionally scoped to a grade level)
    const events = await prisma.academicEvent.findMany({
      where: {
        startDate: { lte: targetEnd },
        endDate: { gte: targetStart },
        OR: [
          { targetGrade: null }, // Global event
          ...(grade !== undefined ? [{ targetGrade: grade }] : []), // Grade-specific event
        ],
      },
    });

    if (events.length > 0) {
      // Find if there is a KBM-blocking event (isKbmActive = false)
      const blocker = events.find((e) => !e.isKbmActive);
      if (blocker) {
        return {
          isSchoolDay: false,
          event: {
            id: blocker.id,
            title: blocker.title,
            description: blocker.description,
            eventType: blocker.eventType,
            isKbmActive: blocker.isKbmActive,
          },
          reason: blocker.title,
        };
      }

      // If all events on this date have isKbmActive = true, it means KBM is explicitly active!
      // This overrides Sunday or other regular weekly rules.
      const activeEvent = events[0];
      return {
        isSchoolDay: true,
        event: {
          id: activeEvent.id,
          title: activeEvent.title,
          description: activeEvent.description,
          eventType: activeEvent.eventType,
          isKbmActive: activeEvent.isKbmActive,
        },
        reason: activeEvent.title,
      };
    }

    // 2. If no event exists, check if it's Sunday (standard weekly holiday)
    const dayNumber = new Date(date).getDay();
    if (dayNumber === 0) {
      return {
        isSchoolDay: false,
        event: null,
        reason: "Hari Ahad (Minggu) adalah hari libur mingguan",
      };
    }

    // 3. Normal school day
    return {
      isSchoolDay: true,
      event: null,
      reason: "Hari KBM efektif",
    };
  }
}
