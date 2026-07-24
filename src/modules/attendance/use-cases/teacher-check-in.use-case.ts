import { AttendanceRepository } from "../repositories/attendance.repository";
import { AttendanceStatus } from "@prisma/client";

const SCHOOL_LATITUDE = parseFloat(process.env.SCHOOL_LATITUDE || "-7.0275815");
const SCHOOL_LONGITUDE = parseFloat(process.env.SCHOOL_LONGITUDE || "107.5684617");
const SCHOOL_RADIUS_METERS = parseInt(process.env.SCHOOL_RADIUS_METERS || "50");

export class TeacherCheckInUseCase {
  constructor(private attendanceRepo = new AttendanceRepository()) {}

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

    // 2. Validate Geofencing using Haversine Formula
    const distance = this.calculateDistance(
      params.latitude,
      params.longitude,
      SCHOOL_LATITUDE,
      SCHOOL_LONGITUDE
    );

    if (distance > SCHOOL_RADIUS_METERS) {
      throw new Error(
        `Anda berada di luar radius sekolah. Jarak Anda: ${Math.round(distance)} meter (Maksimum radius: ${SCHOOL_RADIUS_METERS} meter).`
      );
    }

    // 3. Calculate check-in time and lateness status
    const now = new Date();
    const [startHours, startMinutes] = session.period.startTime.split(":").map(Number);
    
    // Construct the period start time on the assignment date
    const targetStart = new Date(session.date);
    targetStart.setHours(startHours, startMinutes, 0, 0);

    const isLate = now.getTime() > targetStart.getTime();
    const status = isLate ? AttendanceStatus.LATE : AttendanceStatus.PRESENT;

    // 4. Save check-in
    await this.attendanceRepo.checkInTeacher({
      dailyAssignmentId: params.dailyAssignmentId,
      latitude: params.latitude,
      longitude: params.longitude,
      status,
      checkInTime: now,
    });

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
