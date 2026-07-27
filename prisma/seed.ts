import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import pg from "pg";
import bcrypt from "bcrypt";

// Setup pg pool and adapter for Prisma v7
const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("Starting database seeding...");

  // 1. Seed Academic Year
  const academicYear = await prisma.academicYear.upsert({
    where: { name: "2026/2027" },
    update: {},
    create: {
      name: "2026/2027",
      isActive: true,
    },
  });
  console.log(`Academic Year seeded: ${academicYear.name}`);

  // 2. Seed Semester
  const semester = await prisma.semester.create({
    data: {
      name: "Ganjil",
      isActive: true,
      academicYearId: academicYear.id,
    },
  });
  console.log(`Semester seeded: ${semester.name}`);

  // 3. Seed Schedule Set
  const scheduleSet = await prisma.scheduleSet.create({
    data: {
      name: "Jadwal KBM Reguler",
      type: "REGULAR",
      isActive: true,
      semesterId: semester.id,
    },
  });
  console.log(`Schedule Set seeded: ${scheduleSet.name}`);

  // 3.5. Seed Periods (JP 1 to 8)
  const periods = [
    { periodNumber: 1, startTime: "07:00", endTime: "07:45", scheduleSetId: scheduleSet.id },
    { periodNumber: 2, startTime: "07:45", endTime: "08:30", scheduleSetId: scheduleSet.id },
    { periodNumber: 3, startTime: "08:30", endTime: "09:15", scheduleSetId: scheduleSet.id },
    { periodNumber: 4, startTime: "09:30", endTime: "10:15", scheduleSetId: scheduleSet.id },
    { periodNumber: 5, startTime: "10:15", endTime: "11:00", scheduleSetId: scheduleSet.id },
    { periodNumber: 6, startTime: "11:00", endTime: "11:45", scheduleSetId: scheduleSet.id },
    { periodNumber: 7, startTime: "12:30", endTime: "13:15", scheduleSetId: scheduleSet.id },
    { periodNumber: 8, startTime: "13:15", endTime: "14:00", scheduleSetId: scheduleSet.id },
  ];

  for (const p of periods) {
    await prisma.period.create({
      data: p,
    });
  }
  console.log("Periods (JP 1 - 8) seeded successfully!");

  // 3.5. Seed Subjects
  const subjectsList = [
    { code: "MTK", name: "Matematika" },
    { code: "IND", name: "Bahasa Indonesia" },
    { code: "ING", name: "Bahasa Inggris" },
    { code: "IPA", name: "Ilmu Pengetahuan Alam" },
    { code: "IPS", name: "Ilmu Pengetahuan Sosial" },
    { code: "QH", name: "Al-Qur'an Hadits" },
    { code: "AA", name: "Akidah Akhlak" },
    { code: "FQH", name: "Fikih" },
    { code: "SKI", name: "Sejarah Kebudayaan Islam" },
    { code: "PKN", name: "Pendidikan Pancasila dan Kewarganegaraan" },
    { code: "SBK", name: "Seni Budaya dan Keterampilan" },
    { code: "PJOK", name: "Pendidikan Jasmani, Olahraga, dan Kesehatan" },
    { code: "ARB", name: "Bahasa Arab" },
  ];

  for (const s of subjectsList) {
    await prisma.subject.upsert({
      where: { code: s.code },
      update: {},
      create: s,
    });
  }
  console.log("Subjects seeded successfully!");

  // 4. Seed Users
  const adminPassword = await bcrypt.hash("Admin123!", 10);
  const kurikulumPassword = await bcrypt.hash("Kurikulum123!", 10);

  const admin = await prisma.user.upsert({
    where: { email: "admin@sihadir.com" },
    update: {},
    create: {
      email: "admin@sihadir.com",
      password: adminPassword,
      role: "ADMIN",
    },
  });
  console.log(`Admin user seeded: ${admin.email}`);

  const kurikulum = await prisma.user.upsert({
    where: { email: "kurikulum@sihadir.com" },
    update: {},
    create: {
      email: "kurikulum@sihadir.com",
      password: kurikulumPassword,
      role: "CURRICULUM",
    },
  });
  console.log(`Curriculum user seeded: ${kurikulum.email}`);

  console.log("Seeding completed successfully!");
}

main()
  .catch((e) => {
    console.error("Seeding failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
