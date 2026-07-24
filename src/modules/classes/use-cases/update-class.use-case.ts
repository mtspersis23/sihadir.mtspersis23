import { ClassRepository } from "../repositories/class.repository";
import { UpdateClassSchema, UpdateClassInput } from "../schemas/class.schema";

export class UpdateClassUseCase {
  constructor(private classRepository: ClassRepository) {}

  async execute(input: UpdateClassInput) {
    // 1. Validate Schema
    const result = UpdateClassSchema.safeParse(input);
    if (!result.success) {
      throw new Error(result.error.issues[0].message);
    }

    const data = result.data;

    // 2. Find Class
    const cls = await this.classRepository.findById(data.id);
    if (!cls) {
      throw new Error("Kelas tidak ditemukan");
    }

    // 3. Check name uniqueness if modified
    if (data.name !== cls.name) {
      const existingName = await this.classRepository.findByNameAndYear(data.name, cls.academicYearId);
      if (existingName) {
        throw new Error(`Kelas dengan nama "${data.name}" sudah ada`);
      }
    }

    // 4. Check homeroom teacher duplication if modified
    if (data.homeroomTeacherId && data.homeroomTeacherId !== cls.homeroomTeacherId) {
      const existingHomeroom = await this.classRepository.findByHomeroomTeacher(
        data.homeroomTeacherId,
        cls.academicYearId
      );
      if (existingHomeroom && existingHomeroom.id !== cls.id) {
        throw new Error("Guru terpilih sudah menjadi wali kelas di kelas lain");
      }
    }

    // 5. Update Class
    return this.classRepository.update(data.id, {
      name: data.name,
      grade: data.grade,
      homeroomTeacherId: data.homeroomTeacherId,
    });
  }
}
