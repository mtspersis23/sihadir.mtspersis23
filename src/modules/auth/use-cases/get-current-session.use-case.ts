import { jwtVerify } from "jose";
import { UserRepository } from "../repositories/user.repository";
import { TeacherRepository } from "@/src/modules/teachers/repositories/teacher.repository";

const JWT_SECRET = process.env.JWT_SECRET || "sihadir-super-secret-key-123!";

export class GetCurrentSessionUseCase {
  constructor(
    private userRepo = new UserRepository(),
    private teacherRepo = new TeacherRepository()
  ) {}

  async execute(token: string | undefined) {
    if (!token) return null;

    try {
      const secretKey = new TextEncoder().encode(JWT_SECRET);
      const { payload } = await jwtVerify(token, secretKey);
      
      const sessionUser = payload as { id: string; email: string; role: string };
      
      let teacherProfile = null;
      if (sessionUser.role === "TEACHER") {
        teacherProfile = await this.teacherRepo.findByUserId(sessionUser.id);
      }

      return {
        user: sessionUser,
        teacher: teacherProfile
          ? {
              id: teacherProfile.id,
              name: teacherProfile.name,
            }
          : null,
      };
    } catch (err) {
      return null;
    }
  }
}
