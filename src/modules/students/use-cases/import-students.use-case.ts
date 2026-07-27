import { StudentRepository } from "../repositories/student.repository";
import { prisma } from "@/src/common/lib/prisma";
import { Gender, Status } from "@prisma/client";

export interface ImportStudentItem {
  nis: string;
  name: string;
  gender: string; // 'L' or 'P' or 'MALE' or 'FEMALE'
  nisn?: string | null;
  nik?: string | null;
  birthPlace?: string | null;
  birthDate?: string | null; // YYYY-MM-DD
  phone?: string | null;
  fatherName?: string | null;
  motherName?: string | null;
  parentPhone?: string | null;
  className?: string | null;
}

export class ImportStudentsUseCase {
  constructor(private studentRepository: StudentRepository) {}

  async execute(items: ImportStudentItem[]) {
    if (!items || items.length === 0) {
      throw new Error("Data siswa kosong");
    }

    // 1. Load all classes to match class names
    const classes = await prisma.class.findMany({
      select: { id: true, name: true }
    });

    const classMap = new Map<string, string>();
    classes.forEach(c => {
      classMap.set(c.name.toLowerCase().trim(), c.id);
    });

    // Prepare list of parsed students
    const studentsToCreate = [];

    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      const lineNum = i + 2; // header is line 1, data starts at line 2

      if (!item.name) {
        throw new Error(`Baris ${lineNum}: Nama wajib diisi.`);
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

      // Check class
      let classId: string | null = null;
      if (item.className && String(item.className).trim() !== "") {
        const rawClassName = String(item.className).toLowerCase().replace("kelas", "").trim();
        classId = classMap.get(rawClassName) || classMap.get(String(item.className).toLowerCase().trim()) || null;
        if (!classId) {
          throw new Error(`Baris ${lineNum}: Kelas "${item.className}" tidak ditemukan di database.`);
        }
      }

      const parsedBirthDate = item.birthDate ? parseMMDDYY(String(item.birthDate)) : null;
      if (item.birthDate && String(item.birthDate).trim() !== "" && !parsedBirthDate) {
        throw new Error(`Baris ${lineNum}: Format Tanggal Lahir "${item.birthDate}" tidak valid. Gunakan format MM/DD/YY (contoh: 04/12/11).`);
      }

      studentsToCreate.push({
        nis: item.nis && String(item.nis).trim() !== "" ? String(item.nis).trim() : null,
        name: item.name.trim(),
        gender: genderVal,
        status: Status.ACTIVE,
        nisn: item.nisn && String(item.nisn).trim() !== "" ? String(item.nisn).trim() : null,
        nik: item.nik && String(item.nik).trim() !== "" ? String(item.nik).trim() : null,
        birthPlace: item.birthPlace && String(item.birthPlace).trim() !== "" ? String(item.birthPlace).trim() : null,
        birthDate: parsedBirthDate,
        phone: item.phone && String(item.phone).trim() !== "" ? String(item.phone).trim() : null,
        fatherName: item.fatherName && String(item.fatherName).trim() !== "" ? String(item.fatherName).trim() : null,
        motherName: item.motherName && String(item.motherName).trim() !== "" ? String(item.motherName).trim() : null,
        parentPhone: item.parentPhone && String(item.parentPhone).trim() !== "" ? String(item.parentPhone).trim() : null,
        classId,
      });
    }

    // Check duplicate NIS / NISN / NIK in the upload list
    const nisSet = new Set<string>();
    const nisnSet = new Set<string>();
    const nikSet = new Set<string>();

    for (let i = 0; i < studentsToCreate.length; i++) {
      const s = studentsToCreate[i];
      const lineNum = i + 2;
      
      if (s.nis) {
        if (nisSet.has(s.nis)) {
          throw new Error(`Baris ${lineNum}: NIS Lokal "${s.nis}" duplikat di dalam file.`);
        }
        nisSet.add(s.nis);
      }

      if (s.nisn) {
        if (nisnSet.has(s.nisn)) {
          throw new Error(`Baris ${lineNum}: NISN "${s.nisn}" duplikat di dalam file.`);
        }
        nisnSet.add(s.nisn);
      }

      if (s.nik) {
        if (nikSet.has(s.nik)) {
          throw new Error(`Baris ${lineNum}: NIK "${s.nik}" duplikat di dalam file.`);
        }
        nikSet.add(s.nik);
      }
    }

    // Now run db checks to prevent duplicate database constraints in bulk
    const uniqueNis = Array.from(new Set(studentsToCreate.map(s => s.nis).filter((nis): nis is string => nis !== null)));
    const uniqueNisn = Array.from(new Set(studentsToCreate.map(s => s.nisn).filter((nisn): nisn is string => nisn !== null)));
    const uniqueNik = Array.from(new Set(studentsToCreate.map(s => s.nik).filter((nik): nik is string => nik !== null)));

    const [existingNisList, existingNisnList, existingNikList] = await Promise.all([
      uniqueNis.length > 0 ? prisma.student.findMany({ where: { nis: { in: uniqueNis } }, select: { nis: true, name: true } }) : [],
      uniqueNisn.length > 0 ? prisma.student.findMany({ where: { nisn: { in: uniqueNisn } }, select: { nisn: true, name: true } }) : [],
      uniqueNik.length > 0 ? prisma.student.findMany({ where: { nik: { in: uniqueNik } }, select: { nik: true, name: true } }) : [],
    ]);

    const existingNisMap = new Map(existingNisList.map(s => [s.nis, s.name]));
    const existingNisnMap = new Map(existingNisnList.map(s => [s.nisn, s.name]));
    const existingNikMap = new Map(existingNikList.map(s => [s.nik, s.name]));

    for (const s of studentsToCreate) {
      if (s.nis && existingNisMap.has(s.nis)) {
        throw new Error(`Gagal Import: NIS Lokal "${s.nis}" (${s.name}) sudah terdaftar di database dengan nama "${existingNisMap.get(s.nis)}".`);
      }
      if (s.nisn && existingNisnMap.has(s.nisn)) {
        throw new Error(`Gagal Import: NISN "${s.nisn}" (${s.name}) sudah terdaftar di database dengan nama "${existingNisnMap.get(s.nisn)}".`);
      }
      if (s.nik && existingNikMap.has(s.nik)) {
        throw new Error(`Gagal Import: NIK "${s.nik}" (${s.name}) sudah terdaftar di database dengan nama "${existingNikMap.get(s.nik)}".`);
      }
    }

    // Call repository to save all
    return this.studentRepository.createManyWithEnrollments(studentsToCreate);
  }
}

function parseMMDDYY(dateStr: string): Date | null {
  const clean = dateStr.trim();
  if (!clean) return null;
  
  // Handle Excel Serial Numbers directly
  if (!isNaN(Number(clean))) {
    const serial = Number(clean);
    const utc_days  = Math.floor(serial - 25569);
    const utc_value = utc_days * 86400;
    const date_info = new Date(utc_value * 1000);
    return date_info;
  }
  
  // Try splitting by slash or dash
  const parts = clean.split(/[-/]/);
  if (parts.length === 3) {
    let month = parseInt(parts[0], 10);
    let day = parseInt(parts[1], 10);
    let year = parseInt(parts[2], 10);
    
    if (isNaN(month) || isNaN(day) || isNaN(year)) return null;

    // Handle 2 digit year
    if (year < 100) {
      year += year < 40 ? 2000 : 1900;
    }
    
    const date = new Date(year, month - 1, day);
    if (!isNaN(date.getTime()) && date.getMonth() === month - 1 && date.getDate() === day) {
      return date;
    }
  }
  
  // Fallback to standard JS parse
  const fallback = new Date(clean);
  if (!isNaN(fallback.getTime())) {
    return fallback;
  }
  
  return null;
}
