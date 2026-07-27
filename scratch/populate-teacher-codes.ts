import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import pg from "pg";

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

// Helper to get initials from name
function generateCode(name: string): string {
  const cleanName = name.replace(/[^a-zA-Z\s]/g, "").trim();
  const words = cleanName.split(/\s+/);
  if (words.length >= 2) {
    return `${words[0][0]}${words[1][0]}`.toUpperCase();
  }
  return words[0] ? words[0].substring(0, 2).toUpperCase() : "T";
}

async function main() {
  console.log("Populating existing teacher codes...");
  const teachers = await prisma.teacher.findMany({
    orderBy: { name: "asc" },
  });

  const usedCodes = new Set<string>();

  // First collect existing non-null codes
  for (const t of teachers) {
    if (t.code) {
      usedCodes.add(t.code.toUpperCase());
    }
  }

  for (const t of teachers) {
    if (!t.code) {
      let baseCode = generateCode(t.name);
      let uniqueCode = baseCode;
      let counter = 1;

      // Resolve collision
      while (usedCodes.has(uniqueCode)) {
        uniqueCode = `${baseCode}${counter}`;
        counter++;
      }

      console.log(`Assigning code "${uniqueCode}" to teacher "${t.name}"`);
      await prisma.teacher.update({
        where: { id: t.id },
        data: { code: uniqueCode },
      });

      usedCodes.add(uniqueCode);
    } else {
      console.log(`Teacher "${t.name}" already has code "${t.code}"`);
    }
  }

  console.log("Teacher codes population completed successfully!");
}

main()
  .catch((e) => {
    console.error("Failed to populate teacher codes:", e);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
