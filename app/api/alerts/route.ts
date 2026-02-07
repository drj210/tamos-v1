import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  // TODO: replace with auth-derived leaderId (Clerk)
  const leaderId = "demo-leader-id";

  const alerts = await prisma.shepherdInboxItem.findMany({
    where: { leaderId, status: { not: "DISMISSED" } },
    orderBy: { createdAt: "desc" },
    take: 50,
    select: {
      id: true,
      subjectId: true,
      subjectName: true,
      level: true,
      reasons: true,
      createdAt: true
    }
  });

  return NextResponse.json(alerts);
}
