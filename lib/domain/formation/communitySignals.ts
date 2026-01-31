// /lib/community/signals.ts

import type { CheckIn, CommunitySignals, CommunityLevel } from "@/lib/types/types";

// ------------------------------------------------------------
// Community signal computation engine
// ------------------------------------------------------------
export function computeCommunitySignals(
  checkInsByUser: Record<string, CheckIn[]>
): CommunitySignals {
  const users = Object.keys(checkInsByUser);
  const memberCount = users.length;

  if (!memberCount) {
    return {
      memberCount: 0,
      avgStability7: 0,
      crisisRate7: 0,
      distressedRate7: 0,
      isolationRate7: 0,
      level: "green",
    };
  }

  let stabilitySum = 0;
  let stabilityN = 0;
  let crisis = 0;
  let distressed = 0;
  let isolationYes = 0;
  let totalCheckins = 0;

  for (const uid of users) {
    const last7 = (checkInsByUser[uid] || []).slice(0, 7);
    totalCheckins += last7.length;

    for (const c of last7) {
      if (typeof c.identityStability === "number") {
        stabilitySum += c.identityStability;
        stabilityN += 1;
      }

      if (c.condition === "crisis") crisis += 1;
      if (c.condition === "distressed") distressed += 1;
      if (c.isolation === "yes") isolationYes += 1;
    }
  }

  const pct = (x: number) =>
    totalCheckins ? Math.round((x / totalCheckins) * 100) : 0;

  const crisisRate7 = pct(crisis);
  const distressedRate7 = pct(distressed);
  const isolationRate7 = pct(isolationYes);

  const level: CommunityLevel =
    crisisRate7 >= 15
      ? "red"
      : crisisRate7 >= 5 || distressedRate7 >= 15
      ? "amber"
      : "green";

  return {
    memberCount,
    avgStability7: stabilityN
      ? Math.round((stabilitySum / stabilityN) * 10) / 10
      : 0,
    crisisRate7,
    distressedRate7,
    isolationRate7,
    level,
  };
}

// ------------------------------------------------------------
// Re-exports for teaching + dashboards
// ------------------------------------------------------------
export type { CommunityLevel };
export const calculateCommunitySignals = computeCommunitySignals;
