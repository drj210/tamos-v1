// /app/lib/formation/pathways.ts

import type { FormationMemory } from "./memory"

export type PathwayKey = "identity-anchor" | "reconnection" | "renewal" | "strengthening"

export type Pathway = {
  key: PathwayKey
  title: string
  description: string
  weeks: number
  scriptureArc: string[]
  steps: string[]
}

export function recommendPathway(memory7: FormationMemory): Pathway {
  const { identity, connection, trend } = memory7.summary

  if (identity === "fractured" || trend === "declining") {
    return {
      key: "renewal",
      title: "Mind Renewal Pathway",
      description: "Rebuild identity stability through truth, prayer, and guided steps.",
      weeks: 4,
      scriptureArc: ["Romans 12:2", "Psalm 139:14", "2 Corinthians 10:5", "John 15:5"],
      steps: [
        "Daily identity declaration (2 minutes).",
        "One scripture meditation daily (10 minutes).",
        "One safe connection touchpoint daily.",
        "Weekly reflection + shepherd check-in.",
      ],
    }
  }

  if (connection === "isolated" || connection === "drifting") {
    return {
      key: "reconnection",
      title: "Reconnection Pathway",
      description: "Restore support systems and relational health through small faithful steps.",
      weeks: 3,
      scriptureArc: ["Galatians 6:2", "Hebrews 10:24-25", "Proverbs 27:17", "James 5:16"],
      steps: [
        "Identify one safe person.",
        "Schedule one conversation this week.",
        "Complete one reconciliation/boundary step.",
        "Join one community rhythm (service/group).",
      ],
    }
  }

  return {
    key: "strengthening",
    title: "Strengthening Pathway",
    description: "Build momentum and fruit through steady rhythms and wise service.",
    weeks: 6,
    scriptureArc: ["Galatians 6:9", "Philippians 1:6", "Matthew 7:16", "Colossians 1:10"],
    steps: [
      "Maintain habits daily.",
      "Add one growth discipline weekly.",
      "Encourage one person daily.",
      "Serve in one consistent, bounded lane.",
    ],
  }
}