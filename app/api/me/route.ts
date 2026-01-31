import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const c = await cookies();
    const userId = c.get("tamos_user_id")?.value ?? null;

    if (!userId) {
      return NextResponse.json(
        { user: null },
        { headers: { "Cache-Control": "no-store" } }
      );
    }

    const profile =
      (await prisma.profile.findUnique({ where: { id: userId } })) ??
      (await prisma.profile.findUnique({ where: { clerkUserId: userId } }));

    return NextResponse.json(
      {
        user: profile
          ? {
              id: profile.id,
              displayName: profile.displayName ?? "User",
              roleType: profile.roleType,
            }
          : null,
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch {
    return NextResponse.json(
      { user: null },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  }
}
