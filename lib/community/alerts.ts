// /lib/community/alerts.ts
// Shepherd alert builder (risk signals => actionable alerts)

import type {
  Profile,
  CheckIn,
  FormationIntelligence,
  ShepherdAlert,
  AlertLevel,
  ScriptureAnchor,
} from "@/lib/types/types";

export function buildShepherdAlert({
  profile,
  latestCheckIn,
  intelligence,
}: {
  profile: Profile | null;
  latestCheckIn: CheckIn | null;
  intelligence: FormationIntelligence | null;
}): ShepherdAlert | null {
  if (!profile || !latestCheckIn || !intelligence) return null;

  const reasons: string[] = [];
  let level: AlertLevel = "green";

  if (latestCheckIn.condition === "crisis") {
    level = "red";
    reasons.push("Crisis condition detected in latest check-in.");
  }

  if (intelligence.burnout.risk === "high") {
    level = level === "red" ? "red" : "amber";
    reasons.push("High burnout risk detected.");
  }

  if (intelligence.trajectory.trend === "declining") {
    level = ["red", "amber"].includes(level) ? level : "yellow";
    reasons.push("Identity stability trajectory is declining.");
  }

  if (intelligence.volatility.pattern === "erratic") {
    level = ["red", "amber"].includes(level) ? level : "yellow";
    reasons.push("High emotional volatility pattern detected.");
  }

  if (reasons.length === 0) return null;

  const scripture: ScriptureAnchor[] =
    level === "red"
      ? [
          { ref: "Psalm 34:18", theme: "God near the brokenhearted" },
          { ref: "Galatians 6:2", theme: "Bear one another’s burdens" },
          { ref: "James 5:16", theme: "Prayer and confession for healing" },
        ]
      : level === "amber"
      ? [
          { ref: "Isaiah 41:10", theme: "Fear not, God upholds" },
          { ref: "Matthew 11:28", theme: "Come for rest" },
          { ref: "Hebrews 10:24–25", theme: "Do not neglect gathering" },
        ]
      : [
          { ref: "John 15:5", theme: "Abide and bear fruit" },
          { ref: "Romans 12:2", theme: "Renew the mind" },
          { ref: "Proverbs 11:14", theme: "Safety in counsel" },
        ];

  return {
    id: `alert-${profile.id}-${Date.now()}`,
    createdAt: new Date().toISOString(),
    level,
    reasons,
    scripture,
    subjectProfileId: profile.id,
    subjectName: profile.displayName,
    subjectRole: profile.role,
    subjectContext: profile.context,
    latestCheckInId: latestCheckIn.id,
    latestCheckInAt: latestCheckIn.createdAt,
    trajectoryTrend: intelligence.trajectory.trend,
    burnoutRisk: intelligence.burnout.risk,
  };
}