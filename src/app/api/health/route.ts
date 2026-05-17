import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET() {
  const diagnostics: Record<string, unknown> = {
    timestamp: new Date().toISOString(),
    env: {
      hasDatabaseUrl: !!process.env.DATABASE_URL,
      databaseUrlPrefix: process.env.DATABASE_URL
        ? process.env.DATABASE_URL.substring(0, 30) + "..."
        : "NOT SET",
      nodeEnv: process.env.NODE_ENV,
    },
  };

  try {
    // Test database connection
    const count = await db.submission.count();
    diagnostics.dbConnection = "OK";
    diagnostics.submissionCount = count;

    // Try to fetch the latest submission
    const latest = await db.submission.findFirst({
      orderBy: { createdAt: "desc" },
      select: { id: true, name: true, createdAt: true },
    });
    diagnostics.latestSubmission = latest || "No submissions yet";
  } catch (error) {
    diagnostics.dbConnection = "FAILED";
    diagnostics.dbError = error instanceof Error ? error.message : String(error);
  }

  const isSuccess = diagnostics.dbConnection === "OK";
  return NextResponse.json(diagnostics, { status: isSuccess ? 200 : 500 });
}
