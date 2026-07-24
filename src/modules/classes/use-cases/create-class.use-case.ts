import { ClassRepository } from "../repositories/class.repository";
import { AcademicCycleRepository } from "@/src/common/repositories/academic-cycle.repository";
import { CreateClassSchema, CreateClassInput } from "../schemas/class.schema";

export class CreateClassUseCase {
  constructor(
    private classRepository: ClassRepository,
    private academicCycleRepository: AcademicCycleRepository
  ) {}

  async execute(input: CreateClassInput) {
    // 1. Validate Schema
    const result = CreateClassSchema.safeParse(input);
    if (!result.success) {
      throw new Error(result.error.issues[0].message);
    }

    const data = result.data;

    // 2. Fetch Active Academic Year
    const activeYear = await this.academicCycleRepository.getActiveAcademicYear();
    if (!activeYear) {
      throw new Error("Tidak ada tahun ajaran aktif. Silakan hubungi admin.");
    }

    // 3. Check class name duplication in active year
    const existingName = await this.classRepository.findByNameAndYear(data.name, activeYear.id);
    if (existingName) {
      throw new Error(`Kelas dengan nama "${data.name}" sudah ada pada tahun ajaran aktif`);
    }

    // 4. Check homeroom teacher duplication in active year
    if (data.homeroomTeacherId) {
      const existingHomeroom = await this.classRepository.findByHomeroomTeacher(
        data.homeroomTeacherId,
        activeYear.id
      );
      if (existingHomeroom) {
        throw new Error("Guru terpilih sudah menjadi wali kelas di kelas lain");
      }
    }

    // 5. Create Class
    return this.classRepository.create({
      name: data.name,
      grade: data.grade,
      homeroomTeacherId: data.homeroomTeacherId,
      academicYearId: activeYear.id,
    });
  }
}
