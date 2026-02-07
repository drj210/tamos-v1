import type { ShepherdInboxItem, AlertLevel } from "@/lib/types/types";

export type CommunitySignal = {
  level: AlertLevel;
  count: number;
  trend: "stable" | "rising" | "falling";
  summary: string;
};

export function calculateCommunitySignals(
  inbox: ShepherdInboxItem[]
): CommunitySignal {
  const active = inbox.filter((i) =>
    ["new", "acknowledged", "in_progress"].includes(i.status)
  );

  const red = active.filter((i) => i.alert.level === "red").length;
  const amber = active.filter((i) => i.alert.level === "amber").length;

  let level: CommunitySignal["level"] = "green";

  if (red >= 3) level = "red";
  else if (amber + red >= 5) level = "amber";
  else if (amber + red >= 2) level = "yellow";

  return {
    level,
    count: amber + red,
    trend: "stable",
    summary:
      level === "red"
        ? "High congregational distress signals"
        : level === "amber"
        ? "Moderate community formation strain"
        : level === "yellow"
        ? "Early warning indicators rising"
        : "Community formation stable",
  };
}
