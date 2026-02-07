import { prisma } from "@/lib/db/prisma";

export async function ensureUser(params: {
  clerkUserId: string;
  email: string;
  displayName?: string | null;
}) {
  const { clerkUserId, email, displayName } = params;

  return prisma.profile.upsert({
    where: { clerkUserId },
    update: {
      email,
      displayName: displayName ?? undefined,
    },
    create: {
      clerkUserId,
      email,
      displayName: displayName ?? undefined,
      status: "PROBATION_30",
      primaryContext: "MARKETPLACE",
      primaryPathway: "DISCIPLESHIP",
      roleType: "INDIVIDUAL",
    },
  });
}