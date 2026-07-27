const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  // 1. Get active semester and schedule set
  const activeSemester = await prisma.semester.findFirst({ where: { isActive: true } });
  const activeSet = await prisma.scheduleSet.findFirst({ where: { semesterId: activeSemester?.id, isActive: true } });
  console.log("Active Semester:", activeSemester?.id);
  console.log("Active Schedule Set:", activeSet?.id);

  // 2. Get all Master Schedules
  const masterSchedules = await prisma.masterSchedule.findMany({
    include: { teacher: true, subject: true, class: true }
  });
  console.log("\n--- ALL MASTER SCHEDULES ---");
  console.log(`Total Master Schedules: ${masterSchedules.length}`);
  masterSchedules.forEach(s => {
    console.log(`[${s.dayOfWeek}] Class: ${s.class?.name}, Subject: ${s.subject?.name}, Teacher: ${s.teacher?.name}, TeacherId: ${s.teacherId}, SetId: ${s.scheduleSetId}`);
  });

  // 3. Get all Daily Assignments for today (Saturday)
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const daily = await prisma.dailyAssignment.findMany({
    where: { date: today },
    include: { originalTeacher: true }
  });
  console.log("\n--- DAILY ASSIGNMENTS TODAY ---");
  console.log(`Total Daily Assignments: ${daily.length}`);
  daily.forEach(d => {
    console.log(`Teacher: ${d.originalTeacher?.name}`);
  });
}

main().finally(() => prisma.$disconnect());
