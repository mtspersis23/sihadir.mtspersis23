import { AcademicEventRepository } from "../repositories/academic-event.repository";
import {
  UpdateAcademicEventSchema,
  UpdateAcademicEventInput,
} from "../schemas/academic-event.schema";
import { EventType } from "@prisma/client";

export class UpdateAcademicEventUseCase {
  constructor(private repo = new AcademicEventRepository()) {}

  async execute(id: string, input: UpdateAcademicEventInput) {
    // 1. Check event exists
    const existing = await this.repo.findById(id);
    if (!existing) {
      throw new Error("Agenda akademik tidak ditemukan");
    }

    // 2. Validate
    const result = UpdateAcademicEventSchema.safeParse(input);
    if (!result.success) {
      throw new Error(result.error.issues[0].message);
    }

    const { title, description, startDate, endDate, eventType, isKbmActive, targetGrade } =
      result.data;

    // 3. Update
    return this.repo.update(id, {
      title,
      description,
      startDate: new Date(startDate),
      endDate: new Date(endDate),
      eventType: eventType as EventType,
      isKbmActive,
      targetGrade: targetGrade ?? null,
    });
  }
}
