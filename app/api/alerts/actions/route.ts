import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  const { alertId, action } = await req.json();

  // TODO: derive from Clerk session
  const leaderId = "demo-leader-id";

  await prisma.track.create({
    data: {
      userId: leaderId,
      title: "Shepherd Action",
      meta: {
        alertId,
        action,
        at: new Date().toISOString()
      }
    }
  });

  return NextResponse.json({ ok: true });
}
