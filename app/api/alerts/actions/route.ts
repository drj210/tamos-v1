export const runtime = "nodejs";

import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const body = await req.json();

    // Expected payload: { leaderId?: string, alertId: string, action: string }
    const leaderId = String(body?.leaderId ?? "demo-shepherd-id");
    const alertId = String(body?.alertId ?? "");
    const action = String(body?.action ?? "");

    if (!alertId || !action) {
      return NextResponse.json(
        { error: "Missing alertId or action" },
        { status: 400 }
      );
    }

    // Track schema requires: slug + name. (NOT title)
    const slug = `alert-action-${alertId}-${Date.now()}`;

    const created = await prisma.track.create({
      data: {
        userId: leaderId,
        slug,
        name: "Shepherd Action",
        meta: {
          alertId,
          action,
          at: new Date().toISOString()
        }
      },
      select: {
        id: true,
        slug: true,
        name: true,
        userId: true,
        createdAt: true
      }
    });

    return NextResponse.json({ ok: true, track: created }, { status: 200 });
  } catch {
    return NextResponse.json(
      { error: "Failed to record alert action." },
      { status: 500 }
    );
  }
}
