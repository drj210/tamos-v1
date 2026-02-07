import type { CommunitySignals } from "@/lib/types/types";
import type { Trend } from "@/lib/community/collective";

export type TeachingRecommendation = {
  title: string;
  focus: string;
  actions: string[];
};

export function recommendTeaching(params: {
  communityLevel: CommunitySignals["level"];
  stabilityTrend: Trend;
  connectionTrend: Trend;
}): TeachingRecommendation {
  const { communityLevel, stabilityTrend, connectionTrend } = params;

  // RED → crisis stabilization
  if (communityLevel === "red") {
    return {
      title: "Crisis Stabilization Week",
      focus: "Safety, connection, and daily anchoring",
      actions: [
        "Leader check-ins",
        "Small group activation",
        "Daily scripture anchors",
      ],
    };
  }

  // AMBER → recovery & reinforcement
  if (
    communityLevel === "amber" ||
    stabilityTrend === "declining" ||
    connectionTrend === "declining"
  ) {
    return {
      title: "Recovery & Reinforcement Track",
      focus: "Rebuild identity and restore rhythms",
      actions: [
        "Short daily practices",
        "Buddy system",
        "Weekly review",
      ],
    };
  }

  // GREEN → growth & formation
  return {
    title: "Growth & Formation Track",
    focus: "Skill-building and deeper obedience rhythms",
    actions: [
      "Longer practices",
      "Scripture meditation",
      "Service assignment",
    ],
  };
}
