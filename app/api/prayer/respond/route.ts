export const runtime = "nodejs";

import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const body = await req.json();

    // Expect: { prayerId: string, intercessorId: string, completedAt?: string | null }
    const prayerId = String(body?.prayerId ?? "");
    const intercessorId = String(body?.intercessorId ?? "");
    const completedAt = body?.completedAt ? new Date(body.completedAt) : null;

    if (!prayerId || !intercessorId) {
      return NextResponse.json(
        { error: "Missing prayerId or intercessorId" },
        { status: 400 }
      );
    }

    const created = await prisma.prayerAssignment.create({
      data: {
        prayerId,
        intercessorId,
        completedAt
      },
      select: {
        id: true,
        prayerId: true,
        intercessorId: true,
        assignedAt: true,
        completedAt: true
      }
    });

    return NextResponse.json(created, { status: 200 });
  } catch (e) {
    return NextResponse.json(
      { error: "Failed to respond to prayer." },
      { status: 500 }
    );
  }
}
