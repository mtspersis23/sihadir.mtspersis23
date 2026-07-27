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
      
      const payloadData = payload as { userId: string; email: string; role: string };
      const sessionUser = {
        id: payloadData.userId,
        email: payloadData.email,
        role: payloadData.role,
      };
      
      let teacherProfile = null;
      if (sessionUser.id) {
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
