// /lib/formation/stages.ts

import type { FormationCondition, FormationStage, IdentityTrajectory } from "@/lib/types/types";

export function determineStage(
  condition: FormationCondition,
  _trajectory: IdentityTrajectory
): { stage: FormationStage; description: string } {
  switch (condition) {
    case "crisis":
      return {
        stage: "crisis-stabilization",
        description: "Immediate support and crisis containment. Focus on safety and connection.",
      };
    case "distressed":
      return { stage: "acute-stabilization", description: "Safety, reconnection, and establishing basic rhythms." };
    case "drifting":
      return { stage: "re-alignment", description: "Identity anchors and walk plan engagement. Reconnecting with core practices." };
    case "stable":
      return { stage: "strengthening", description: "Habits and growth. Building momentum and influence." };
  }
}