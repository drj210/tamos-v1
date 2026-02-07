import type { ShepherdAlert, AlertLevel } from "@/lib/types/types";

export type ShepherdSignal = {
  id: string;
  createdAt: string;
  level: AlertLevel;
  reasons: string[];
  subjectId: string;
  subjectName: string;
};

export function buildShepherdSignal(input: {
  burnout: "low" | "medium" | "high";
  trend: "stable" | "improving" | "declining";
  volatility: "stable" | "fluctuating" | "erratic";
  condition: "stable" | "drifting" | "distressed" | "crisis";
  subjectId: string;
  subjectName: string;
}): ShepherdSignal | null {
  const reasons: string[] = [];
  let level: ShepherdSignal["level"] = "green";

  if (input.condition === "crisis") {
    level = "red";
    reasons.push("Crisis condition detected");
  }

  if (input.burnout === "high") {
    level = level === "red" ? "red" : "amber";
    reasons.push("High burnout risk");
  }

  if (input.trend === "declining") {
    if (level === "green") level = "yellow";
    reasons.push("Declining formation trajectory");
  }

  if (input.volatility === "erratic") {
    if (level === "green") level = "yellow";
    reasons.push("High emotional volatility");
  }

  if (!reasons.length) return null;

  return {
    id: `signal-${Date.now()}`,
    createdAt: new Date().toISOString(),
    level,
    reasons,
    subjectId: input.subjectId,
    subjectName: input.subjectName,
  };
}
