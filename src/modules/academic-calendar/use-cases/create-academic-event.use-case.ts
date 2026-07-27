import { AcademicEventRepository } from "../repositories/academic-event.repository";
import {
  CreateAcademicEventSchema,
  CreateAcademicEventInput,
} from "../schemas/academic-event.schema";
import { EventType } from "@prisma/client";

export class CreateAcademicEventUseCase {
  constructor(private repo = new AcademicEventRepository()) {}

  async execute(input: CreateAcademicEventInput) {
    // 1. Validate
    const result = CreateAcademicEventSchema.safeParse(input);
    if (!result.success) {
      throw new Error(result.error.issues[0].message);
    }

    const { title, description, startDate, endDate, eventType, isKbmActive, targetGrade } =
      result.data;

    // 2. Create
    return this.repo.create({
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
