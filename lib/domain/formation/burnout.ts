// /lib/formation/burnout.ts

import type { BurnoutAnalysis, Distress, Isolation } from "@/lib/types/types";

export function calculateBurnout(identityStability: number, distress: Distress, isolation: Isolation): BurnoutAnalysis {
  let distressWeight = 0;
  if (distress === "mild") distressWeight = 15;
  if (distress === "moderate") distressWeight = 30;
  if (distress === "severe") distressWeight = 45;

  let isolationWeight = 0;
  if (isolation === "maybe") isolationWeight = 10;
  if (isolation === "yes") isolationWeight = 20;

  const stabilityWeight = (10 - identityStability) * 5;
  const riskScore = distressWeight + isolationWeight + stabilityWeight;
  const displayRiskScore = Math.min(riskScore, 100);

  let risk: BurnoutAnalysis["risk"] = "low";
  if (riskScore >= 65) risk = "high";
  else if (riskScore >= 40) risk = "medium";

  return { risk, riskScore, displayRiskScore, distressWeight, isolationWeight, stabilityWeight };
}