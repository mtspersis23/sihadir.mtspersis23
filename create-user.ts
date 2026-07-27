import { prisma } from "./src/common/lib/prisma";
import bcrypt from "bcrypt";
import { Role } from "@prisma/client";

async function main() {
  const args = process.argv.slice(2);
  if (args.length < 3) {
    console.log("Usage: npx tsx create-user.ts <email> <password> <role>");
    console.log("Roles available: ADMIN, CURRICULUM, TEACHER, STAFF");
    process.exit(1);
  }

  const email = args[0];
  const password = args[1];
  const roleInput = args[2].toUpperCase();

  if (!Object.values(Role).includes(roleInput as any)) {
    console.error(`Error: Role "${roleInput}" tidak valid. Pilihan role: ${Object.values(Role).join(", ")}`);
    process.exit(1);
  }

  const role = roleInput as Role;

  try {
    const existing = await prisma.user.findUnique({
      where: { email },
    });

    if (existing) {
      console.error(`Error: User dengan email ${email} sudah terdaftar.`);
      process.exit(1);
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        email,
        password: passwordHash,
        role,
      },
    });

    console.log(`\n🎉 BERHASIL MEMBUAT USER BARU!`);
    console.log(`ID      : ${user.id}`);
    console.log(`Email   : ${user.email}`);
    console.log(`Peran   : ${user.role}`);
    console.log(`Silakan gunakan akun ini untuk masuk ke aplikasi.`);
  } catch (err: any) {
    console.error("Terjadi kesalahan saat membuat user:", err.message || err);
  } finally {
    await prisma.$disconnect();
  }
}

main();
