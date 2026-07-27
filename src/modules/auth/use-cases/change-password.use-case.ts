import bcrypt from "bcrypt";
import { prisma } from "@/src/common/lib/prisma";
import { ChangePasswordInput, ChangePasswordSchema } from "../schemas/profile.schema";

export class ChangePasswordUseCase {
  async execute(userId: string, input: ChangePasswordInput) {
    const validated = ChangePasswordSchema.parse(input);

    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new Error("Pengguna tidak ditemukan.");
    }

    // Check current password
    const isPasswordValid = await bcrypt.compare(validated.currentPassword, user.password);
    if (!isPasswordValid) {
      throw new Error("Password lama yang Anda masukkan salah.");
    }

    // Hash new password
    const passwordHash = await bcrypt.hash(validated.newPassword, 10);

    // Update user password
    return prisma.user.update({
      where: { id: userId },
      data: {
        password: passwordHash,
      },
    });
  }
}
