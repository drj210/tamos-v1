// /app/lib/formation/communitySignals.ts

import type { CheckIn } from "@/app/page"

export type CommunitySignals = {
  memberCount: number
  avgStability7: number
  crisisRate7: number
  distressedRate7: number
  isolationRate7: number
}

export function computeCommunitySignals(checkInsByUser: Record<string, CheckIn[]>): CommunitySignals {
  const users = Object.keys(checkInsByUser)
  const memberCount = users.length
  if (!memberCount) {
    return { memberCount: 0, avgStability7: 0, crisisRate7: 0, distressedRate7: 0, isolationRate7: 0 }
  }

  let stabilitySum = 0
  let stabilityN = 0
  let crisis = 0
  let distressed = 0
  let isolationYes = 0
  let totalCheckins = 0

  for (const uid of users) {
    const last7 = (checkInsByUser[uid] || []).slice(0, 7)
    totalCheckins += last7.length

    for (const c of last7) {
      stabilitySum += c.identityStability
      stabilityN += 1
      if (c.condition === "crisis") crisis += 1
      if (c.condition === "distressed") distressed += 1
      if (c.isolation === "yes") isolationYes += 1
    }
  }

  const pct = (x: number) => (totalCheckins ? Math.round((x / totalCheckins) * 100) : 0)

  return {
    memberCount,
    avgStability7: stabilityN ? Math.round((stabilitySum / stabilityN) * 10) / 10 : 0,
    crisisRate7: pct(crisis),
    distressedRate7: pct(distressed),
    isolationRate7: pct(isolationYes),
  }
}