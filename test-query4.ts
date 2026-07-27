import { prisma } from './src/common/lib/prisma';
import bcrypt from 'bcrypt';

async function main() {
  const email = "najmishfwn@gmail.com";
  const newPassword = "adminnajmi123"; // temporary password

  console.log(`Mencari user dengan email: ${email}...`);
  const user = await prisma.user.findUnique({
    where: { email }
  });

  if (!user) {
    console.error(`User dengan email ${email} tidak ditemukan!`);
    process.exit(1);
  }

  console.log(`User ditemukan! ID: ${user.id}, Role: ${user.role}`);

  console.log("Meng-hash password baru...");
  const hashedPassword = await bcrypt.hash(newPassword, 10);

  console.log("Mengupdate password di database...");
  await prisma.user.update({
    where: { id: user.id },
    data: { password: hashedPassword }
  });

  console.log(`SUKSES! Password untuk ${email} berhasil di-reset menjadi: ${newPassword}`);
}

main()
  .catch((e) => {
    console.error("Terjadi error saat reset:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
