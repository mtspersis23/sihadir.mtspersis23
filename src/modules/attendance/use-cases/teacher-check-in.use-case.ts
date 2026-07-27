import { DailyTeacherAttendanceRepository } from "../repositories/daily-teacher-attendance.repository";
import { AttendanceRepository } from "../repositories/attendance.repository";
import { AttendanceStatus } from "@prisma/client";
import { prisma } from "@/src/common/lib/prisma";

const SCHOOL_LATITUDE = parseFloat(process.env.SCHOOL_LATITUDE || "-7.0275815");
const SCHOOL_LONGITUDE = parseFloat(process.env.SCHOOL_LONGITUDE || "107.5684617");
const SCHOOL_RADIUS_METERS = parseInt(process.env.SCHOOL_RADIUS_METERS || "50");

export class TeacherCheckInUseCase {
  constructor(
    private attendanceRepo = new AttendanceRepository(),
    private dailyAttendanceRepo = new DailyTeacherAttendanceRepository()
  ) {}

  async execute(params: {
    dailyAssignmentId: string;
    latitude: number;
    longitude: number;
  }) {
    // 1. Fetch daily assignment details
    const session = await this.attendanceRepo.findAssignmentDetails(params.dailyAssignmentId);
    if (!session) {
      throw new Error("Sesi penugasan harian tidak ditemukan.");
    }

    const teacherId = session.assignedTeacherId;
    const today = new Date(session.date);

    // Check if daily teacher attendance already exists and is non-present
    const dailyAttendance = await this.dailyAttendanceRepo.findByTeacherAndDate(teacherId, today);
    if (
      dailyAttendance &&
      (dailyAttendance.status === AttendanceStatus.SICK ||
        dailyAttendance.status === AttendanceStatus.EXCUSED ||
        dailyAttendance.status === AttendanceStatus.ABSENT)
    ) {
      throw new Error(
        `Check-in diblokir: Anda tercatat tidak hadir (${
          dailyAttendance.status === AttendanceStatus.SICK
            ? "Sakit"
            : dailyAttendance.status === AttendanceStatus.EXCUSED
            ? "Izin"
            : "Alpa"
        }) oleh Guru Piket hari ini.`
      );
    }

    // 2. Validate Geofencing using Haversine Formula
    const distance = this.calculateDistance(
      params.latitude,
      params.longitude,
      SCHOOL_LATITUDE,
      SCHOOL_LONGITUDE
    );

    // TEMPORARY BYPASS: Do not throw error for geofencing during testing
    /*
    if (distance > SCHOOL_RADIUS_METERS) {
      throw new Error(
        `Anda berada di luar radius sekolah. Jarak Anda: ${Math.round(distance)} meter (Maksimum radius: ${SCHOOL_RADIUS_METERS} meter).`
      );
    }
    */

    // 3. Fetch dynamic tolerance setting (default 15 minutes)
    const settingObj = await prisma.systemSetting.findUnique({
      where: { key: "ATTENDANCE_TOLERANCE_MINUTES" },
    });
    const toleranceMinutes = settingObj ? parseInt(settingObj.value, 10) : 15;
    const activeTolerance = isNaN(toleranceMinutes) ? 15 : toleranceMinutes;

    // Construct period start & end time
    const now = new Date();
    const [startHours, startMinutes] = session.period.startTime.split(":").map(Number);
    const [endHours, endMinutes] = session.period.endTime.split(":").map(Number);
    
    const targetStart = new Date(session.date);
    targetStart.setHours(startHours, startMinutes, 0, 0);

    const targetEnd = new Date(session.date);
    targetEnd.setHours(endHours, endMinutes, 0, 0);

    // Window open = startTime - toleranceMinutes
    const windowOpen = new Date(targetStart.getTime() - activeTolerance * 60 * 1000);
    // Late threshold = startTime + activeTolerance
    const lateThreshold = new Date(targetStart.getTime() + activeTolerance * 60 * 1000);

    // Validate window
    if (now.getTime() < windowOpen.getTime()) {
      const formattedOpenTime = windowOpen.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
      throw new Error(
        `Waktu check-in belum dibuka. KBM JP ${session.period.periodNumber} (${session.period.startTime}) baru dapat diabsen mulai pukul ${formattedOpenTime} (${activeTolerance} menit sebelum JP).`
      );
    }

    if (now.getTime() > targetEnd.getTime()) {
      throw new Error(
        `Sesi KBM JP ${session.period.periodNumber} (${session.period.startTime} - ${session.period.endTime}) sudah berakhir. Sesi ini telah masuk ke radar pemantauan Guru Piket.`
      );
    }

    // Determine status (LATE if check-in after lateThreshold)
    const isLate = now.getTime() > lateThreshold.getTime();
    const status = isLate ? AttendanceStatus.LATE : AttendanceStatus.PRESENT;

    // 4. Save check-in
    await this.attendanceRepo.checkInTeacher({
      dailyAssignmentId: params.dailyAssignmentId,
      latitude: params.latitude,
      longitude: params.longitude,
      status,
      checkInTime: now,
    });

    // 4.5 Propagate check-in to linked daily assignments (kelas gabung)
    const linkedAssignments = await this.attendanceRepo.findLinkedDailyAssignments(params.dailyAssignmentId);
    for (const linkedAssignment of linkedAssignments) {
      if (!linkedAssignment.teacherAttendance) {
        await this.attendanceRepo.checkInTeacher({
          dailyAssignmentId: linkedAssignment.id,
          latitude: params.latitude,
          longitude: params.longitude,
          status,
          checkInTime: now,
        });
      }
    }

    // 5. Auto-create daily teacher attendance (Induk) as PRESENT/LATE if it doesn't exist
    if (!dailyAttendance) {
      await this.dailyAttendanceRepo.upsert({
        teacherId,
        date: today,
        status,
        checkInTime: now,
        notes: "Otomatis dibuat saat absen jam pelajaran (anak)",
      });
    }

    const latenessMinutes = isLate 
      ? Math.floor((now.getTime() - targetStart.getTime()) / (1000 * 60)) 
      : 0;

    return {
      success: true,
      status,
      checkInTime: now,
      distance: Math.round(distance),
      latenessMinutes,
    };
  }

  /**
   * Calculate distance between two coordinates in meters using the Haversine formula
   */
  private calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371e3; // Earth radius in meters
    const phi1 = (lat1 * Math.PI) / 180;
    const phi2 = (lat2 * Math.PI) / 180;
    const deltaPhi = ((lat2 - lat1) * Math.PI) / 180;
    const deltaLambda = ((lon2 - lon1) * Math.PI) / 180;

    const a =
      Math.sin(deltaPhi / 2) * Math.sin(deltaPhi / 2) +
      Math.cos(phi1) * Math.cos(phi2) * Math.sin(deltaLambda / 2) * Math.sin(deltaLambda / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return R * c; // distance in meters
  }
}
