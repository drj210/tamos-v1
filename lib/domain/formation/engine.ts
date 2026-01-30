// /lib/formation/engine.ts

import type { CheckIn, Habit, FormationIntelligence, BurnoutAnalysis } from "@/lib/types/types";
import { calculateTrajectory } from "./trajectory";
import { calculateVolatility } from "./volatility";
import { calculateBurnout } from "./burnout";
import { determineStage } from "./stages";
import { checkProgressionGate } from "./gates";

export function buildFormationIntelligence(checkIns: CheckIn[], habits: Habit[]): FormationIntelligence {
  const trajectory = calculateTrajectory(checkIns);
  const volatility = calculateVolatility(checkIns);

  const latest = checkIns[0] || null;

  const burnout: BurnoutAnalysis = latest
    ? calculateBurnout(latest.identityStability, latest.distress, latest.isolation)
    : { risk: "low", riskScore: 0, displayRiskScore: 0, distressWeight: 0, isolationWeight: 0, stabilityWeight: 0 };

  const { stage, description } = determineStage(latest?.condition ?? "stable", trajectory);
  const progressionGate = checkProgressionGate(checkIns, habits, trajectory);

  return {
    trajectory,
    volatility,
    burnout,
    stage,
    stageDescription: description,
    readyForLevel2: progressionGate.gateOpen,
    progressionGate,
  };
}