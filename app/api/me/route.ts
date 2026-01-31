export const runtime = "nodejs";

import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// Demo identity resolver.
// In production you'll replace this with Clerk/NextAuth session logic.
export async function GET() {
  const demoUserId = process.env.DEMO_USER_ID ?? "demo-shepherd-id";

  const user = await prisma.profile.findUnique({
    where: { id: demoUserId },
    select: {
      id: true,
      displayName: true,
      email: true,
      roleType: true,
      primaryContext: true,
      primaryPathway: true,
      status: true
    }
  });

  return NextResponse.json({ user });
}
