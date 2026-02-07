import { NextResponse } from "next/server";
import { auth, currentUser } from "@clerk/nextjs/server";
import { prisma } from "../../../../lib/db/prisma";

export async function GET() {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const userRecord = await (prisma as any).user.findUnique({ where: { clerkUserId: userId } });
  return NextResponse.json(userRecord);
}

export async function POST(req: Request) {
const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const user = await currentUser();
  const body = await req.json();

  const userRecord = await (prisma as any).user.upsert({
    where: { clerkUserId: userId },
    update: {
      ...body,
      email: body.email ?? user?.emailAddresses?.[0]?.emailAddress ?? undefined,
      fullName: body.fullName ?? user?.fullName ?? undefined,
    },
    create: {
      clerkUserId: userId,
      ...body,
      email: body.email ?? user?.emailAddresses?.[0]?.emailAddress ?? undefined,
      fullName: body.fullName ?? user?.fullName ?? undefined,
    },
  });

  return NextResponse.json(userRecord);
}
