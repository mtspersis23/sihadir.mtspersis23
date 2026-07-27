import { SubjectRepository } from "../repositories/subject.repository";
import { prisma } from "@/src/common/lib/prisma";

export interface ImportSubjectItem {
  code: string;
  name: string;
}

export class ImportSubjectsUseCase {
  constructor(private subjectRepository: SubjectRepository) {}

  async execute(items: ImportSubjectItem[]) {
    if (!items || items.length === 0) {
      throw new Error("Data mata pelajaran kosong");
    }

    const subjectsToCreate = [];

    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      const lineNum = i + 2; // header is line 1, data starts at line 2

      const codeVal = item.code?.trim().toUpperCase();
      const nameVal = item.name?.trim();

      // 1. Validations
      if (!codeVal) {
        throw new Error(`Baris ${lineNum}: Kode Mapel wajib diisi.`);
      }
      if (codeVal.length < 1 || codeVal.length > 10) {
        throw new Error(`Baris ${lineNum}: Kode Mapel "${codeVal}" tidak valid. Harus antara 1-10 karakter.`);
      }

      if (!nameVal) {
        throw new Error(`Baris ${lineNum}: Nama Mapel wajib diisi.`);
      }
      if (nameVal.length < 3 || nameVal.length > 100) {
        throw new Error(`Baris ${lineNum}: Nama Mapel "${nameVal}" tidak valid. Harus antara 3-100 karakter.`);
      }

      subjectsToCreate.push({
        code: codeVal,
        name: nameVal,
      });
    }

    // 2. Check duplicates inside the file
    const codeSet = new Set<string>();
    for (let i = 0; i < subjectsToCreate.length; i++) {
      const s = subjectsToCreate[i];
      const lineNum = i + 2;

      if (codeSet.has(s.code)) {
        throw new Error(`Baris ${lineNum}: Kode Mapel "${s.code}" duplikat di dalam file.`);
      }
      codeSet.add(s.code);
    }

    // 3. Check database uniqueness
    for (const s of subjectsToCreate) {
      const existing = await prisma.subject.findUnique({ where: { code: s.code } });
      if (existing && existing.deletedAt === null) {
        throw new Error(`Gagal Import: Kode Mapel "${s.code}" (${s.name}) sudah terdaftar di database.`);
      }
    }

    // 4. Save in database
    return this.subjectRepository.createMany(subjectsToCreate);
  }
}
