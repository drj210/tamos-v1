// /lib/formation/nextBestStep.ts

import type { Assignment, FormationCondition, FormationIntelligence, NextBestStep } from "@/lib/types/types";

function bumpPriority(priority: NextBestStep["priority"]): NextBestStep["priority"] {
  switch (priority) {
    case "low":
      return "medium";
    case "medium":
      return "high";
    case "high":
      return "critical";
    case "critical":
      return "critical";
  }
}

export function computeNextBestStep(
  condition: FormationCondition,
  todaysAssignment: Assignment | null,
  intelligence?: FormationIntelligence
): NextBestStep {
  if (todaysAssignment && !todaysAssignment.completed) {
    let base: NextBestStep["priority"] = "medium";
    if (condition === "crisis") base = "critical";
    else if (condition === "distressed") base = "high";
    else if (condition === "drifting") base = "medium";
    else base = "low";

    return {
      label: "Complete Today's Assignment",
      action: "assignments",
      priority: bumpPriority(base),
      reason:
        "Today's assignment is required for progression and stability tracking. Complete it to unlock your next formation steps.",
    };
  }

  if (intelligence?.burnout.risk === "high") {
    return {
      label: "Immediate Support",
      action: "support",
      priority: "critical",
      reason:
        "High burnout risk detected. Your identity trajectory shows concerning decline with elevated distress. Please reach out to your support network immediately.",
    };
  }

  switch (condition) {
    case "crisis":
      return {
        label: "Immediate Support",
        action: "support",
        priority: "critical",
        reason:
          "Your current state indicates a crisis condition requiring immediate pastoral care and support. Please reach out now. You are not alone.",
      };
    case "distressed":
      return {
        label: "Stabilize Today",
        action: "checkin",
        priority: "high",
        reason: "You're experiencing significant distress. Focus on daily check-ins and stabilizing practices.",
      };
    case "drifting":
      return {
        label: "Re-Align Your Walk",
        action: "walkplan",
        priority: "medium",
        reason: "This is a good time to re-engage identity anchors and your walk plan.",
      };
    case "stable":
      return {
        label: "Build Momentum",
        action: "habits",
        priority: "low",
        reason: "You’re in a stable place. Build momentum through consistent daily habits.",
      };
  }
}