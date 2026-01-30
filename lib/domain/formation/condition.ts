// /lib/formation/condition.ts

import type { Distress, Isolation, FormationCondition } from "@/lib/types/types";

export function determineConditionV2(
  identityStability: number,
  distress: Distress,
  isolation: Isolation
): FormationCondition {
  if (identityStability <= 2 || distress === "severe") return "crisis";
  if (identityStability <= 4 || distress === "moderate" || isolation === "yes") return "distressed";
  if (identityStability <= 6 || distress === "mild" || isolation === "maybe") return "drifting";
  return "stable";
}