import { NextRequest, NextResponse } from "next/server";
import { GenerateDailyAssignmentsUseCase } from "@/src/modules/schedules/use-cases/generate-daily-assignments.use-case";

const generateDailyAssignmentsUseCase = new GenerateDailyAssignmentsUseCase();

export async function GET(request: NextRequest) {
  return handleGenerate(request);
}

export async function POST(request: NextRequest) {
  return handleGenerate(request);
}

async function handleGenerate(request: NextRequest) {
  try {
    // Basic API Key / Cron authorization check (optional)
    const authHeader = request.headers.get("authorization");
    const cronSecret = process.env.CRON_SECRET;
    
    if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const dateParam = searchParams.get("date");

    let targetDate: Date;

    if (dateParam) {
      targetDate = new Date(dateParam);
      if (isNaN(targetDate.getTime())) {
        return NextResponse.json(
          { success: false, error: "Format tanggal tidak valid. Gunakan format YYYY-MM-DD." },
          { status: 400 }
        );
      }
    } else {
      // Default to tomorrow (H-1 run at 20:00)
      targetDate = new Date();
      targetDate.setDate(targetDate.getDate() + 1);
    }

    const result = await generateDailyAssignmentsUseCase.execute(targetDate);

    return NextResponse.json({
      success: true,
      message: `Daily Assignment berhasil dibuat/diperbarui untuk tanggal ${targetDate.toLocaleDateString("id-ID")}`,
      data: result,
    });
  } catch (error: unknown) {
    console.error("Error in generate-daily API route:", error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Terjadi kesalahan server internal",
      },
      { status: 500 }
    );
  }
}
