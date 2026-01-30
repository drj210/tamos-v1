// /lib/formation/milestones.ts

import type { CheckIn, Milestone } from "@/lib/types/types";

function checkSevenDayStability(checkIns: CheckIn[]): boolean {
  if (checkIns.length < 7) return false;
  const last7 = checkIns.slice(0, 7);
  return last7.every((ci) => ci.identityStability >= 7 && ci.condition === "stable");
}

export function updateMilestones(milestones: Milestone[], checkIns: CheckIn[]): Milestone[] {
  return milestones.map((m) => {
    if (m.id === "milestone-1" && !m.achieved) {
      if (checkSevenDayStability(checkIns)) {
        return { ...m, achieved: true, achievedDate: new Date().toISOString() };
      }
    }
    return m;
  });
}