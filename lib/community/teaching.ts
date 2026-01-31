// lib/community/teaching.ts

import type { CommunityLevel } from "@/lib/types/types";
import type { Trend } from "@/lib/community/collective";

export type TeachingRecommendation = {
  title: string;
  description: string;
  focus: "stability" | "connection" | "renewal" | "perseverance";
  scriptures: { ref: string; theme: string }[];
  actions: string[];
};

export function recommendTeaching(params: {
  communityLevel: CommunityLevel;
  stabilityTrend: Trend;
  connectionTrend: Trend;
}): TeachingRecommendation {
  const { communityLevel, stabilityTrend, connectionTrend } = params;

  // RED / AMBER → stabilization + shepherd care
  if (communityLevel === "red" || communityLevel === "amber") {
    return {
      title: "Stabilization + Shepherd Care Week",
      description:
        "Focus on grounding identity, restoring safety, and strengthening support before pushing performance.",
      focus: "stability",
      scriptures: [
        { ref: "Psalm 34:18", theme: "God near the brokenhearted" },
        { ref: "Isaiah 41:10", theme: "Fear not, I am with you" },
        { ref: "Matthew 11:28", theme: "Come to Me and rest" },
      ],
      actions: [
        "Run a short stabilizing teaching before any assignments.",
        "Have leaders contact red or amber alerts within twenty-four hours.",
        "Encourage one trusted connection today.",
        "Reduce load: fewer tasks, more rest, prayer, and Scripture.",
      ],
    };
  }

  // GREEN → strengthening + perseverance
  const focus: TeachingRecommendation["focus"] =
    stabilityTrend === "improving" ? "perseverance" : "stability";

  return {
    title: "Strengthening Week",
    description:
      "The community is stable. Reinforce habits, deepen abiding, and raise leadership capacity.",
    focus,
    scriptures: [
      { ref: "Philippians 1:6", theme: "He will complete the work" },
      { ref: "Galatians 6:9", theme: "Do not grow weary" },
      { ref: "Colossians 2:6-7", theme: "Rooted and built up" },
    ],
    actions: [
      "Teach one formation principle.",
      "Celebrate wins publicly without comparison.",
      "Encourage one act of service this week.",
      "Leaders review dashboard weekly for drift signals.",
    ],
  };
}
