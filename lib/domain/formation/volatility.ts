// /lib/formation/volatility.ts

import type { CheckIn, EmotionalVolatility } from "@/lib/types/types";

export function calculateVolatility(checkIns: CheckIn[]): EmotionalVolatility {
  if (checkIns.length < 3) return { variance: 0, isVolatile: false, pattern: "stable" };

  const last7 = checkIns.slice(0, Math.min(7, checkIns.length));
  const values = last7.map((c) => c.identityStability);
  const mean = values.reduce((s, v) => s + v, 0) / values.length;
  const variance = values.reduce((s, v) => s + Math.pow(v - mean, 2), 0) / values.length;

  let pattern: EmotionalVolatility["pattern"] = "stable";
  if (variance > 4) pattern = "erratic";
  else if (variance > 2) pattern = "fluctuating";

  return { variance: Math.round(variance * 100) / 100, isVolatile: variance > 2, pattern };
}