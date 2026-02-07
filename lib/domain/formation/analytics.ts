import type { FormationMemory } from "./memory"

export function buildFormationAnalytics(memories: FormationMemory[]) {
  const recent = memories.slice(0, 30)

  const identityCounts = recent.reduce(
    (acc, m) => {
      acc[m.summary.identity]++
      return acc
    },
    { anchored: 0, wavering: 0, fractured: 0, "insufficient-data": 0 }
  )

  const trendCounts = recent.reduce(
    (acc, m) => {
      acc[m.summary.trend]++
      return acc
    },
    { improving: 0, stable: 0, declining: 0, "insufficient-data": 0 }
  )

  return {
    totalMemories: recent.length,
    identityCounts,
    trendCounts,
  }
}