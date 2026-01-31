import type { AlertLevel } from "@prisma/client";

type EvaluateAlertLevelInput = {
  score: number;
  band: string;
  burnout: string;     // BurnoutRisk enum as string
  distress: string;    // DistressLevel enum as string
  isolation?: string;  // IsolationLevel enum as string
  volatility?: number;
  trajectory?: string; // IdentityTrend enum as string
};

export function evaluateAlertLevel({
  score,
  band,
  burnout,
  distress,
  isolation = "NO",
  trajectory = "STABLE"
}: EvaluateAlertLevelInput): AlertLevel {
  if (score < 40 || distress === "SEVERE") return "RED";

  if (
    burnout === "HIGH" ||
    isolation === "YES" ||
    band === "DISTRESSED"
  ) return "AMBER";

  if (
    trajectory === "DECLINING" ||
    band === "VULNERABLE"
  ) return "YELLOW";

  return "GREEN";
}

export function getFollowUpTime(level: AlertLevel) {
  const now = new Date();

  switch (level) {
    case "RED":
      return new Date(now.getTime() + 4 * 60 * 60 * 1000);   // 4 hours
    case "AMBER":
      return new Date(now.getTime() + 24 * 60 * 60 * 1000); // 24 hours
    case "YELLOW":
      return new Date(now.getTime() + 72 * 60 * 60 * 1000); // 72 hours
    default:
      return null;
  }
}
