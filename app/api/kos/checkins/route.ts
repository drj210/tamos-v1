import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";

export const runtime = "nodejs";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get("userId") || "demo";

    const rows = await prisma.kosCheckIn.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: 200,
    });

    return NextResponse.json(rows);
  } catch (e: any) {
    console.error("GET /api/kos/checkins error:", e);
    return NextResponse.json(
      { error: "Internal Server Error", detail: String(e?.message ?? e) },
      { status: 500 }
    );
  }
}