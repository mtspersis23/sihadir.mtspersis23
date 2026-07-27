import { prisma } from "@/src/common/lib/prisma";

export interface CreateExamRoomData {
  name: string;
  capacity?: number | null;
  description?: string | null;
}

export class ExamRoomRepository {
  async findAll() {
    return prisma.examRoom.findMany({
      orderBy: { name: "asc" },
    });
  }

  async findById(id: string) {
    return prisma.examRoom.findUnique({
      where: { id },
    });
  }

  async findByName(name: string) {
    return prisma.examRoom.findFirst({
      where: { name: { equals: name, mode: "insensitive" } },
    });
  }

  async create(data: CreateExamRoomData) {
    return prisma.examRoom.create({
      data,
    });
  }

  async update(id: string, data: Partial<CreateExamRoomData>) {
    return prisma.examRoom.update({
      where: { id },
      data,
    });
  }

  async delete(id: string) {
    return prisma.examRoom.delete({
      where: { id },
    });
  }
}
