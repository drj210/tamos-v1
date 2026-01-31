import type {
  AlertLevel,
  IdentityTrend,
  FormationCondition,
  DistressLevel,
  IsolationLevel,
  BurnoutRisk,
} from "@prisma/client";

export type EvaluateAlertLevelInput = {
  score: number;
  band: FormationCondition | string;
  burnout: BurnoutRisk;
  distress: DistressLevel;
  isolation?: IsolationLevel;
  volatility?: number;
  trajectory?: IdentityTrend;
};

export function evaluateAlertLevel({
  score,
  band,
  burnout,
  distress,
  isolation,
  trajectory,
}: EvaluateAlertLevelInput): AlertLevel {
  // 🔴 RED — immediate concern
  if (score < 40 || distress === "SEVERE") {
    return "RED";
  }

  // 🟠 AMBER — elevated concern
  if (
    burnout === "HIGH" ||
    isolation === "YES" ||
    band === "DISTRESSED"
  ) {
    return "AMBER";
  }

  // 🟡 YELLOW — watch closely
  if (
    trajectory === "DECLINING" ||
    band === "DRIFTING"
  ) {
    return "YELLOW";
  }

  // 🟢 GREEN — stable
  return "GREEN";
}

export function getFollowUpTime(level: AlertLevel): Date | null {
  const now = new Date();

  switch (level) {
    case "RED":
      return new Date(now.getTime() + 4 * 60 * 60 * 1000); // 4 hours
    case "AMBER":
      return new Date(now.getTime() + 24 * 60 * 60 * 1000); // 24 hours
    case "YELLOW":
      return new Date(now.getTime() + 72 * 60 * 60 * 1000); // 72 hours
    default:
      return null;
  }
}