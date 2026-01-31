// /lib/formation/assignments.ts

import type { Assignment, CheckIn, Profile } from "@/lib/types/types";
import { todayKey } from "@/lib/domain/formation/utils";

// ------------------------------------------------------------
// Assignment generation engine
// ------------------------------------------------------------
export function generateAssignment(
  profile: Profile,
  latestCheckIn: CheckIn | null
): Assignment {
  const condition = latestCheckIn?.condition ?? "stable";
  const today = todayKey();

  let title = "";
  let description = "";
  let scriptureRef = "";
  let gate: Assignment["gate"] = "stability";

  switch (condition) {
    case "crisis":
      title = "Stabilize and Reach Support";
      description =
        "Tell one safe person about your state. Use 988 if needed. Do not isolate. Focus on immediate safety and connection.";
      scriptureRef = "Psalm 34:18";
      gate = "stability";
      break;

    case "distressed":
      title = "Stabilize Your Mind Today";
      description =
        "Write three truth statements about your identity in Christ. Spend ten minutes in prayer. Contact one safe person to share how you're doing.";
      scriptureRef = "Romans 12:2";
      gate = "stability";
      break;

    case "drifting":
      title = "Re-Anchor Your Identity";
      description =
        "Complete one identity anchor exercise from your walk plan. Complete one additional walk plan task. Reconnect with your core practices.";
      scriptureRef = "John 15:5";
      gate = "walkplan";
      break;

    case "stable":
    default:
      title = "Build Momentum";
      description =
        "Complete two daily habits. Send one encouragement message. Continue strengthening your spiritual disciplines.";
      scriptureRef = "Galatians 6:9";
      gate = "habit";
      break;
  }

  return {
    id: `assignment-${Date.now()}`,
    dateKey: today,
    createdAt: new Date().toISOString(),
    title,
    description,
    scriptureRef,
    gate,
    condition,
    completed: false,
  };
}

// ------------------------------------------------------------
// Ensure today's assignment exists
// ------------------------------------------------------------
export function ensureTodaysAssignment(
  profile: Profile,
  latestCheckIn: CheckIn | null,
  assignments: Assignment[]
): Assignment[] {
  const existing = getTodaysAssignment(assignments);
  if (existing) return assignments;

  return [...assignments, generateAssignment(profile, latestCheckIn)];
}

// ------------------------------------------------------------
// Get today's assignment
// ------------------------------------------------------------
export function getTodaysAssignment(
  assignments: Assignment[]
): Assignment | undefined {
  const today = todayKey();
  return assignments.find((a) => a.dateKey === today);
}
