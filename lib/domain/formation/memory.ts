import type { CheckIn, FormationIntelligence } from "@/lib/types/types";

export type FormationMemory = {
  id: string
  createdAt: string
  windowDays: 7 | 14 | 30
  summary: {
    identity: "anchored" | "wavering" | "fractured" | "insufficient-data"
    connection: "connected" | "drifting" | "isolated"
    trend: "improving" | "stable" | "declining" | "insufficient-data"
  }
  notableSignals: string[]
  scriptureAnchors: { ref: string; theme: string }[]
}

function identityBand(avg: number) {
  if (!avg) return "insufficient-data"
  if (avg >= 7) return "anchored"
  if (avg >= 5) return "wavering"
  return "fractured"
}

export function buildFormationMemory({
  checkIns,
  intelligence,
  windowDays,
}: {
  checkIns: CheckIn[]
  intelligence: FormationIntelligence | null
  windowDays: 7 | 14 | 30
}): FormationMemory {
  const slice = checkIns.slice(0, windowDays)

  const avg = slice.length
    ? slice.reduce((s, c) => s + c.identityStability, 0) / slice.length
    : 0

  const isoYes = slice.filter((c) => c.isolation === "yes").length
  const connection =
    isoYes === 0 ? "connected" :
    isoYes >= Math.ceil(slice.length / 2) ? "isolated" :
    "drifting"

  const identity = identityBand(avg)
  const trend = intelligence?.trajectory.trend ?? "insufficient-data"

  const notableSignals: string[] = []
  if (intelligence?.burnout.risk === "high") notableSignals.push("High burnout risk detected")
  if (trend === "declining") notableSignals.push("Trajectory trending downward")
  if (connection === "isolated") notableSignals.push("Isolation pattern present")

  const scriptureAnchors =
    identity === "fractured" || trend === "declining"
      ? [
          { ref: "Psalm 34:18", theme: "God near the brokenhearted" },
          { ref: "Isaiah 41:10", theme: "Fear not, I am with you" },
          { ref: "Romans 12:2", theme: "Renew the mind" },
        ]
      : [
          { ref: "John 15:5", theme: "Abide and bear fruit" },
          { ref: "Philippians 1:6", theme: "He will finish the work" },
          { ref: "Galatians 6:9", theme: "Do not grow weary" },
        ]

  return {
    id: `memory-${Date.now()}`,
    createdAt: new Date().toISOString(),
    windowDays,
    summary: { identity, connection, trend },
    notableSignals,
    scriptureAnchors,
  }
}