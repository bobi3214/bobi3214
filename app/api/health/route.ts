import { NextResponse } from "next/server";

import { isDatabaseHealthy } from "@/lib/database/health";

export const dynamic = "force-dynamic";

export async function GET() {
  const databaseHealthy = await isDatabaseHealthy();
  const timestamp = new Date().toISOString();

  if (!databaseHealthy) {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "SERVICE_UNAVAILABLE",
          message: "The database is unavailable.",
        },
        data: {
          application: "healthy",
          database: "disconnected",
          timestamp,
        },
      },
      { status: 503 },
    );
  }

  return NextResponse.json({
    success: true,
    data: {
      application: "healthy",
      database: "connected",
      timestamp,
    },
  });
}
