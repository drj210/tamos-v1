export function buildCommunitySignals(params: { checkIns: any[]; windowDays: number }) {
  const { checkIns, windowDays } = params;
  const slice = checkIns.slice(0, windowDays);
  if (!slice.length) return { level: "green", reasons: ["No data yet."], stats: {} };

  const avgStability =
    slice.reduce((s, c) => s + (c.identityStability ?? 0), 0) / slice.length;

  const isolationRate =
    slice.filter((c) => String(c.isolation).toLowerCase() === "yes").length / slice.length;

  const distressRate =
    slice.filter((c) => String(c.distress).toLowerCase() !== "none").length / slice.length;

  let level: "green" | "yellow" | "amber" | "red" = "green";
  const reasons: string[] = [];

  if (avgStability < 5.5) { level = "amber"; reasons.push("Community stability average is low."); }
  if (isolationRate > 0.45) { level = level === "amber" ? "red" : "amber"; reasons.push("Isolation rate is elevated."); }
  if (distressRate > 0.55) { level = "red"; reasons.push("Distress signals are elevated."); }

  return {
    level,
    reasons,
    stats: { avgStability, isolationRate, distressRate, n: slice.length },
  };
}