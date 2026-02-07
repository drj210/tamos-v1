"use server";

import { auth, currentUser } from "@clerk/nextjs/server";
import { prisma } from "../db/prisma";

type EnsureProfileInput = {
  seasonOfLife?: string | null;
  familyStatus?: string | null;
  churchInvolvement?: string | null;
  marketplaceRole?: string | null;
  ministryRoles?: unknown | null; // Json
  availabilityCadence?: unknown | null; // Json
};

export async function ensureUserProfile(input: EnsureProfileInput = {}) {
  const { userId: clerkUserId } = await auth();
  if (!clerkUserId) throw new Error("Unauthorized");

  const cu = await currentUser();
  const email = cu?.emailAddresses?.[0]?.emailAddress ?? null;
  const displayName =
    cu?.fullName ??
    ([cu?.firstName, cu?.lastName].filter(Boolean).join(" ") || null);

  if (!email) throw new Error("No email on Clerk user");

  // 1) Ensure User exists (User.email is required + unique in your schema)
  const user = await (prisma as any).user.upsert({
    where: { clerkUserId },
    update: {
      email,
      displayName: displayName ?? undefined,
    },
    create: {
      clerkUserId,
      email,
      displayName: displayName ?? undefined,
    },
  });

  // 2) Ensure Profile exists (no email/fullName here)
  const profile = await (prisma as any).profile.upsert({
    where: { userId: user.id },
    update: {
      seasonOfLife: input.seasonOfLife ?? undefined,
      familyStatus: input.familyStatus ?? undefined,
      churchInvolvement: input.churchInvolvement ?? undefined,
      marketplaceRole: input.marketplaceRole ?? undefined,
      ministryRoles: input.ministryRoles ?? undefined,
      availabilityCadence: input.availabilityCadence ?? undefined,
    },
    create: {
      userId: user.id,
      seasonOfLife: input.seasonOfLife ?? undefined,
      familyStatus: input.familyStatus ?? undefined,
      churchInvolvement: input.churchInvolvement ?? undefined,
      marketplaceRole: input.marketplaceRole ?? undefined,
      ministryRoles: input.ministryRoles ?? undefined,
      availabilityCadence: input.availabilityCadence ?? undefined,
    },
  });

  return { user, profile };
}