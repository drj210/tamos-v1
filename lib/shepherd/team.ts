import type { ShepherdProfile } from "./deployment"

export const SHEPHERD_TEAM: ShepherdProfile[] = [
  { id: "p1", name: "Pastor Team", role: "pastor", maxLoad: 12, activeLoad: 0 },
  { id: "e1", name: "Elder Team", role: "elder", maxLoad: 8, activeLoad: 0 },
  { id: "l1", name: "Care Leaders", role: "leader", maxLoad: 16, activeLoad: 0 },
]