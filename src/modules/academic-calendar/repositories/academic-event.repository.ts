import { prisma } from "@/src/common/lib/prisma";
import { EventType } from "@prisma/client";

export interface CreateAcademicEventData {
  title: string;
  description?: string;
  startDate: Date;
  endDate: Date;
  eventType: EventType;
  isKbmActive: boolean;
  targetGrade?: number | null;
}

export class AcademicEventRepository {
  async findAll() {
    return prisma.academicEvent.findMany({
      orderBy: { startDate: "asc" },
    });
  }

  /**
   * Finds all events that overlap with the given date.
   * An event overlaps a date if: startDate <= date <= endDate
   */
  async findActiveOnDate(date: Date) {
    const targetStart = new Date(date);
    targetStart.setHours(0, 0, 0, 0);

    const targetEnd = new Date(date);
    targetEnd.setHours(23, 59, 59, 999);

    return prisma.academicEvent.findMany({
      where: {
        startDate: { lte: targetEnd },
        endDate: { gte: targetStart },
      },
    });
  }

  /**
   * Finds the first active KBM-blocking event on the given date (optionally scoped to a grade level).
   * Returns null if the day is a normal school day for that grade.
   */
  async findKbmBlockerOnDate(date: Date, grade?: number) {
    const targetStart = new Date(date);
    targetStart.setHours(0, 0, 0, 0);

    const targetEnd = new Date(date);
    targetEnd.setHours(23, 59, 59, 999);

    return prisma.academicEvent.findFirst({
      where: {
        startDate: { lte: targetEnd },
        endDate: { gte: targetStart },
        isKbmActive: false,
        OR: [
          { targetGrade: null }, // Global event
          ...(grade !== undefined ? [{ targetGrade: grade }] : []), // Grade-specific event
        ],
      },
    });
  }

  async findById(id: string) {
    return prisma.academicEvent.findUnique({ where: { id } });
  }

  async create(data: CreateAcademicEventData) {
    return prisma.academicEvent.create({ data });
  }

  async update(id: string, data: Partial<CreateAcademicEventData>) {
    return prisma.academicEvent.update({ where: { id }, data });
  }

  async delete(id: string) {
    return prisma.academicEvent.delete({ where: { id } });
  }
}
