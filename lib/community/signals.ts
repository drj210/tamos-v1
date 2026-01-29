// lib/community/signals.ts

export type CommunityLevel = "green" | "yellow" | "amber" | "red";

export type CommunitySignals = {
  level: CommunityLevel;
  count: number;
  summary: string;
  breakdown: {
    red: number;
    amber: number;
    yellow: number;
    green: number;
    active: number;
  };
};

type InboxItem = {
  status?: string;
  alert?: { level?: string };
  level?: string; // fallback (if stored flat)
};

function normalizeLevel(i: InboxItem): CommunityLevel {
  const raw = (i.alert?.level ?? i.level ?? "green").toLowerCase();
  if (raw === "red") return "red";
  if (raw === "amber") return "amber";
  if (raw === "yellow") return "yellow";
  return "green";
}

function isActive(i: InboxItem) {
  const s = (i.status ?? "new").toLowerCase();
  return s !== "resolved" && s !== "dismissed";
}

export function calculateCommunitySignals(inbox: InboxItem[]): CommunitySignals {
  const active = inbox.filter(isActive);

  const breakdown = {
    red: 0,
    amber: 0,
    yellow: 0,
    green: 0,
    active: active.length,
  };

  for (const item of active) {
    const lvl = normalizeLevel(item);
    breakdown[lvl] += 1;
  }

  // Highest-severity wins
  let level: CommunityLevel = "green";
  if (breakdown.red > 0) level = "red";
  else if (breakdown.amber > 0) level = "amber";
  else if (breakdown.yellow > 0) level = "yellow";

  const count = active.length;

  const summary =
    level === "red"
      ? "High-risk signals present. Shepherd attention required."
      : level === "amber"
      ? "Elevated strain in the community. Shepherd follow-up recommended."
      : level === "yellow"
      ? "Mild drift detected. Reinforce rhythms and connection."
      : "Community appears stable. Maintain formation cadence.";

  return { level, count, summary, breakdown };
}