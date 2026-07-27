import bcrypt from "bcrypt";
import { Gender, Status } from "@prisma/client";
import { TeacherRepository } from "../repositories/teacher.repository";
import { prisma } from "@/src/common/lib/prisma";

export interface ImportTeacherItem {
  code: string;
  nip?: string | null;
  name: string;
  gender: string; // 'L' or 'P' or 'MALE' or 'FEMALE'
  phone: string;
  email?: string | null;
  password?: string | null;
}

export class ImportTeachersUseCase {
  constructor(private teacherRepository: TeacherRepository) {}

  async execute(items: ImportTeacherItem[]) {
    if (!items || items.length === 0) {
      throw new Error("Data guru kosong");
    }

    const teachersToCreate = [];

    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      const lineNum = i + 2; // header is line 1, data starts at line 2

      const codeVal = item.code?.trim().toUpperCase();
      const nameVal = item.name?.trim();
      const phoneVal = item.phone?.trim();

      // 1. Mandatory Validations
      if (!codeVal) {
        throw new Error(`Baris ${lineNum}: Kode Guru wajib diisi.`);
      }
      if (codeVal.length < 1 || codeVal.length > 10) {
        throw new Error(`Baris ${lineNum}: Kode Guru "${codeVal}" tidak valid. Harus antara 1-10 karakter.`);
      }

      if (!nameVal) {
        throw new Error(`Baris ${lineNum}: Nama Guru wajib diisi.`);
      }
      if (nameVal.length < 3) {
        throw new Error(`Baris ${lineNum}: Nama Guru "${nameVal}" terlalu pendek (minimal 3 karakter).`);
      }

      if (!phoneVal) {
        throw new Error(`Baris ${lineNum}: Nomor HP/WhatsApp wajib diisi.`);
      }
      if (phoneVal.length < 10) {
        throw new Error(`Baris ${lineNum}: Nomor HP/WhatsApp "${phoneVal}" tidak valid (minimal 10 digit).`);
      }

      // Map gender
      let genderVal: Gender = Gender.MALE;
      const g = item.gender?.toUpperCase().trim();
      if (g === "P" || g === "FEMALE" || g === "PEREMPUAN") {
        genderVal = Gender.FEMALE;
      } else if (g === "L" || g === "MALE" || g === "LAKI-LAKI" || g === "LAKI LAKI") {
        genderVal = Gender.MALE;
      } else {
        throw new Error(`Baris ${lineNum}: Jenis kelamin "${item.gender}" tidak valid. Gunakan 'L' atau 'P'.`);
      }

      // Prepare user data if email is present
      let userData = null;
      const emailVal = item.email?.trim().toLowerCase();
      if (emailVal && emailVal !== "") {
        const rawPassword = item.password?.trim() || "MtsPersis123";
        if (rawPassword.length < 6) {
          throw new Error(`Baris ${lineNum}: Password login minimal 6 karakter.`);
        }
        const passwordHash = await bcrypt.hash(rawPassword, 10);
        userData = {
          email: emailVal,
          passwordHash,
        };
      }

      teachersToCreate.push({
        code: codeVal,
        nip: item.nip && String(item.nip).trim() !== "" ? String(item.nip).trim() : null,
        name: nameVal,
        gender: genderVal,
        phone: phoneVal,
        status: Status.ACTIVE,
        user: userData || undefined,
      });
    }

    // 2. Check duplicates inside the file
    const codeSet = new Set<string>();
    const nipSet = new Set<string>();
    const emailSet = new Set<string>();

    for (let i = 0; i < teachersToCreate.length; i++) {
      const t = teachersToCreate[i];
      const lineNum = i + 2;

      if (codeSet.has(t.code)) {
        throw new Error(`Baris ${lineNum}: Kode Guru "${t.code}" duplikat di dalam file.`);
      }
      codeSet.add(t.code);

      if (t.nip) {
        if (nipSet.has(t.nip)) {
          throw new Error(`Baris ${lineNum}: NIP "${t.nip}" duplikat di dalam file.`);
        }
        nipSet.add(t.nip);
      }

      if (t.user?.email) {
        if (emailSet.has(t.user.email)) {
          throw new Error(`Baris ${lineNum}: Email login "${t.user.email}" duplikat di dalam file.`);
        }
        emailSet.add(t.user.email);
      }
    }

    // 3. Check database uniqueness and handle restore / validation
    for (const t of teachersToCreate) {
      let isRestoring = false;

      if (t.user?.email) {
        const user = await prisma.user.findUnique({
          where: { email: t.user.email },
          include: { teacher: true },
        });

        if (user) {
          if (user.teacher && user.teacher.deletedAt !== null) {
            isRestoring = true;
          } else {
            throw new Error(`Gagal Import: Email login "${t.user.email}" (${t.name}) sudah terdaftar di database.`);
          }
        }
      }

      if (isRestoring) {
        continue;
      }

      // Check code
      const existingCode = await prisma.teacher.findUnique({ where: { code: t.code } });
      if (existingCode && existingCode.deletedAt === null) {
        throw new Error(`Gagal Import: Kode Guru "${t.code}" (${t.name}) sudah terdaftar di database.`);
      }

      // Check NIP
      if (t.nip) {
        const existingNip = await prisma.teacher.findUnique({ where: { nip: t.nip } });
        if (existingNip && existingNip.deletedAt === null) {
          throw new Error(`Gagal Import: NIP "${t.nip}" (${t.name}) sudah terdaftar di database.`);
        }
      }
    }

    // 4. Save using repository
    return this.teacherRepository.createMany(teachersToCreate);
  }
}
