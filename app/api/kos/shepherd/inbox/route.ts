import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";

export const runtime = "nodejs";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const leaderId = searchParams.get("leaderId") || "demo";

    const rows = await prisma.kosShepherdInboxItem.findMany({
      where: { leaderId },
      orderBy: { updatedAt: "desc" },
      take: 200,
    });

    return NextResponse.json(rows);
  } catch (e: any) {
    console.error("GET /api/kos/shepherd/inbox error:", e);
    return NextResponse.json(
      { error: "Internal Server Error", detail: String(e?.message ?? e) },
      { status: 500 }
    );
  }
}