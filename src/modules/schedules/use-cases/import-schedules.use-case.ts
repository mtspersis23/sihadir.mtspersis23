import { DayOfWeek } from "@prisma/client";
import { ScheduleRepository } from "../repositories/schedule.repository";
import { TeacherRepository } from "../repositories/teacher.repository";
import { SubjectRepository } from "../repositories/subject.repository";
import { PeriodRepository } from "../repositories/period.repository";
import { AcademicCycleRepository } from "@/src/common/repositories/academic-cycle.repository";
import { ImportScheduleRowSchema, ImportScheduleRowInput } from "../schemas/import-schedule.schema";

export interface ImportScheduleResult {
  success: boolean;
  errors: Array<{ row: number; error: string }>;
}

const dayMapping: Record<string, DayOfWeek> = {
  "SENIN": DayOfWeek.MONDAY,
  "SELASA": DayOfWeek.TUESDAY,
  "RABU": DayOfWeek.WEDNESDAY,
  "KAMIS": DayOfWeek.THURSDAY,
  "JUMAT": DayOfWeek.FRIDAY,
  "SABTU": DayOfWeek.SATURDAY,
  "MONDAY": DayOfWeek.MONDAY,
  "TUESDAY": DayOfWeek.TUESDAY,
  "WEDNESDAY": DayOfWeek.WEDNESDAY,
  "THURSDAY": DayOfWeek.THURSDAY,
  "FRIDAY": DayOfWeek.FRIDAY,
  "SATURDAY": DayOfWeek.SATURDAY,
};

const dayLabelMap: Record<DayOfWeek, string> = {
  [DayOfWeek.MONDAY]: "Senin",
  [DayOfWeek.TUESDAY]: "Selasa",
  [DayOfWeek.WEDNESDAY]: "Rabu",
  [DayOfWeek.THURSDAY]: "Kamis",
  [DayOfWeek.FRIDAY]: "Jumat",
  [DayOfWeek.SATURDAY]: "Sabtu",
};

export class ImportSchedulesUseCase {
  constructor(
    private scheduleRepo = new ScheduleRepository(),
    private teacherRepo = new TeacherRepository(),
    private subjectRepo = new SubjectRepository(),
    private periodRepo = new PeriodRepository(),
    private academicCycleRepo = new AcademicCycleRepository()
  ) {}

  async execute(input: {
    classId: string;
    scheduleSetId: string;
    items: ImportScheduleRowInput[];
    replaceExisting: boolean;
    dryRun?: boolean;
  }): Promise<ImportScheduleResult> {
    const { classId, scheduleSetId, items, replaceExisting, dryRun } = input;
    const errors: Array<{ row: number; error: string }> = [];

    // 1. Get active semester
    const activeSemester = await this.academicCycleRepo.getActiveSemester();
    if (!activeSemester) {
      throw new Error("Tidak ada semester aktif. Harap hubungi administrator.");
    }

    if (!items || items.length === 0) {
      throw new Error("Data jadwal kosong");
    }

    const schedulesToCreate: Array<{
      dayOfWeek: DayOfWeek;
      periodId: string;
      classId: string;
      subjectId: string;
      teacherId: string;
      semesterId: string;
      scheduleSetId: string;
    }> = [];

    // Pre-parse using Zod and validate days
    const parsedItems: Array<{
      index: number;
      rowNum: number;
      zodError?: string;
      data?: {
        hari: string;
        dayOfWeek: DayOfWeek;
        jamKe: { start: number; end: number };
        kodeMapel: string;
        kodeGuru: string;
      };
    }> = [];

    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      const rowNum = i + 2;

      const parseResult = ImportScheduleRowSchema.safeParse(item);
      if (!parseResult.success) {
        parsedItems.push({
          index: i,
          rowNum,
          zodError: parseResult.error.issues[0].message,
        });
        continue;
      }

      const { hari, jamKe, kodeMapel, kodeGuru } = parseResult.data;

      const dayOfWeek = dayMapping[hari];
      if (!dayOfWeek) {
        parsedItems.push({
          index: i,
          rowNum,
          zodError: `Hari "${hari}" tidak valid. Gunakan nama hari (SENIN, SELASA, dsb.)`,
        });
        continue;
      }

      parsedItems.push({
        index: i,
        rowNum,
        data: {
          hari,
          dayOfWeek,
          jamKe,
          kodeMapel,
          kodeGuru,
        },
      });
    }

    const validParsed = parsedItems.filter((p) => p.data !== undefined) as Array<{
      index: number;
      rowNum: number;
      data: {
        hari: string;
        dayOfWeek: DayOfWeek;
        jamKe: { start: number; end: number };
        kodeMapel: string;
        kodeGuru: string;
      };
    }>;

    const uniqueSubjectCodes = Array.from(new Set(validParsed.map((p) => p.data.kodeMapel.toUpperCase())));
    const uniqueTeacherCodes = Array.from(new Set(validParsed.map((p) => p.data.kodeGuru.toUpperCase())));

    // Fetch data in bulk
    const [subjects, teachers, allPeriods] = await Promise.all([
      this.subjectRepo.findByCodes(uniqueSubjectCodes),
      this.teacherRepo.findByCodes(uniqueTeacherCodes),
      this.periodRepo.findAll(scheduleSetId),
    ]);

    const subjectMap = new Map<string, typeof subjects[0]>();
    for (const s of subjects) {
      subjectMap.set(s.code.toUpperCase(), s);
    }

    const teacherMap = new Map<string, typeof teachers[0]>();
    for (const t of teachers) {
      if (t.code) {
        teacherMap.set(t.code.toUpperCase(), t);
      }
    }

    const periodMap = new Map<number, typeof allPeriods[0]>();
    for (const p of allPeriods) {
      if (p.periodNumber !== null) {
        periodMap.set(p.periodNumber, p);
      }
    }

    // Get list of valid teacher database IDs
    const teacherIds = Array.from(
      new Set(
        validParsed
          .map((p) => {
            const t = teacherMap.get(p.data.kodeGuru.toUpperCase());
            return t ? t.id : null;
          })
          .filter((id): id is string => id !== null)
      )
    );

    // Fetch database schedules for conflict checks in bulk
    const [dbTeacherSchedules, dbClassSchedules] = await Promise.all([
      teacherIds.length > 0
        ? this.scheduleRepo.findExistingTeacherSchedules(teacherIds, activeSemester.id, scheduleSetId)
        : [],
      !replaceExisting
        ? this.scheduleRepo.findExistingClassSchedules(classId, activeSemester.id, scheduleSetId)
        : [],
    ]);

    // Map teacher schedules: key = teacherId_dayOfWeek_periodId
    const teacherScheduleMap = new Map<string, { classId: string; className: string; subjectId: string; subjectName: string }>();
    for (const s of dbTeacherSchedules) {
      const key = `${s.teacherId}_${s.dayOfWeek}_${s.periodId}`;
      teacherScheduleMap.set(key, { classId: s.classId, className: s.class.name, subjectId: s.subjectId, subjectName: s.subject.name });
    }

    // Map class schedules: key = dayOfWeek_periodId
    const classScheduleMap = new Map<string, string>(); // value = subjectName
    for (const s of dbClassSchedules) {
      const key = `${s.dayOfWeek}_${s.periodId}`;
      classScheduleMap.set(key, s.subject.name);
    }

    // Tracks teacher assignments inside this file to detect CSV-internal conflicts:
    // Key: "teacherId_dayOfWeek_periodId", Value: line number
    const localTeacherAssignments = new Map<string, number>();

    // Tracks class time slot duplicate entries inside this file
    // Key: "dayOfWeek_periodId", Value: line number
    const localClassSlots = new Map<string, number>();

    for (const item of parsedItems) {
      const rowNum = item.rowNum;

      if (item.zodError) {
        errors.push({
          row: rowNum,
          error: item.zodError,
        });
        continue;
      }

      const { dayOfWeek, jamKe, kodeMapel, kodeGuru } = item.data!;
      const isRange = jamKe.start !== jamKe.end;
      // For display in error messages
      const jamKeLabel = isRange ? `${jamKe.start}-${jamKe.end}` : `${jamKe.start}`;

      // Collect all period numbers for this entry (could be 1 or 2)
      const periodNumbers = isRange
        ? [jamKe.start, jamKe.end]
        : [jamKe.start];

      // Lookup Subject
      const subject = subjectMap.get(kodeMapel.toUpperCase());
      if (!subject) {
        errors.push({
          row: rowNum,
          error: `Kode Mapel "${kodeMapel}" tidak terdaftar di sistem.`,
        });
        continue;
      }

      // Lookup Teacher
      const teacher = teacherMap.get(kodeGuru.toUpperCase());
      if (!teacher) {
        errors.push({
          row: rowNum,
          error: `Kode Guru "${kodeGuru}" tidak terdaftar / tidak aktif di sistem.`,
        });
        continue;
      }

      // Lookup all periods
      let hasError = false;
      const resolvedPeriods: Array<typeof allPeriods[0]> = [];
      for (const periodNum of periodNumbers) {
        const period = periodMap.get(periodNum);
        if (!period) {
          errors.push({
            row: rowNum,
            error: `Jam Ke ${periodNum} tidak terdaftar pada Set Jadwal ini.`,
          });
          hasError = true;
          break;
        }
        if (period.isBreak) {
          errors.push({
            row: rowNum,
            error: `Jam Ke ${periodNum} merupakan waktu istirahat (tidak bisa diisi pelajaran).`,
          });
          hasError = true;
          break;
        }
        resolvedPeriods.push(period);
      }
      if (hasError) continue;

      // Check conflicts for each period
      for (const period of resolvedPeriods) {
        // Check CSV-internal Class/Time Slot conflict
        const slotKey = `${dayOfWeek}_${period.id}`;
        const duplicateSlotRow = localClassSlots.get(slotKey);
        if (duplicateSlotRow !== undefined) {
          errors.push({
            row: rowNum,
            error: `Slot jam pelajaran bentrok dengan baris ${duplicateSlotRow} (jam pelajaran sama untuk kelas ini).`,
          });
          hasError = true;
          break;
        }
        localClassSlots.set(slotKey, rowNum);

        // Check CSV-internal Teacher conflict
        const teacherKey = `${teacher.id}_${dayOfWeek}_${period.id}`;
        const duplicateTeacherRow = localTeacherAssignments.get(teacherKey);
        if (duplicateTeacherRow !== undefined) {
          errors.push({
            row: rowNum,
            error: `Guru [${kodeGuru}] sudah dijadwalkan di baris ${duplicateTeacherRow} pada hari dan jam pelajaran yang sama.`,
          });
          hasError = true;
          break;
        }
        localTeacherAssignments.set(teacherKey, rowNum);

        // Check global database Teacher conflict
        const teacherKeyInDb = `${teacher.id}_${dayOfWeek}_${period.id}`;
        const dbTeacherConflict = teacherScheduleMap.get(teacherKeyInDb);

        if (dbTeacherConflict) {
          // Allow merging if the existing schedule is for the same subject (combined class)
          if (dbTeacherConflict.subjectId !== subject.id) {
            // Different subject, real conflict
            errors.push({
              row: rowNum,
              error: `Guru [${kodeGuru}] sudah memiliki jadwal mengajar di Kelas ${dbTeacherConflict.className} pada hari ${dayLabelMap[dayOfWeek]} jam ke-${jamKeLabel}.`,
            });
            hasError = true;
            break;
          }
          // Same subject, treat as combined class; skip conflict error
          // Will be linked later via linkCombinedSchedules
          if (!replaceExisting) {
            errors.push({
              row: rowNum,
              error: `Kelas sudah terisi jadwal mengajar Guru [${kodeGuru}] pada hari ${dayLabelMap[dayOfWeek]} jam ke-${jamKeLabel} (Nonaktifkan opsi Replace untuk menambah).`,
            });
            hasError = true;
            break;
          }
        }

        // Check global database Class conflict
        if (!replaceExisting) {
          const classKeyInDb = `${dayOfWeek}_${period.id}`;
          const dbClassConflictSubjectName = classScheduleMap.get(classKeyInDb);
          if (dbClassConflictSubjectName) {
            errors.push({
              row: rowNum,
              error: `Kelas sudah memiliki jadwal pelajaran "${dbClassConflictSubjectName}" pada hari ${dayLabelMap[dayOfWeek]} jam ke-${jamKeLabel}.`,
            });
            hasError = true;
            break;
          }
        }
      }

      if (hasError) continue;

      // Add schedule(s) to create list (one per period)
      for (const period of resolvedPeriods) {
        schedulesToCreate.push({
          dayOfWeek,
          periodId: period.id,
          classId,
          subjectId: subject.id,
          teacherId: teacher.id,
          semesterId: activeSemester.id,
          scheduleSetId,
        });
      }
    }

    if (errors.length > 0 || dryRun) {
      return { success: errors.length === 0, errors };
    }

    // 5. Save in database
    if (replaceExisting) {
      // Clear current schedules for this class in this set
      await this.scheduleRepo.deleteByClass(classId, scheduleSetId, activeSemester.id);
    }

    await this.scheduleRepo.createMany(schedulesToCreate);
    // After creating schedules, link combined (double period) schedules based on teacher, day, period, subject
    await this.scheduleRepo.linkCombinedSchedules(activeSemester.id, scheduleSetId);

    return { success: true, errors: [] };
  }
}
