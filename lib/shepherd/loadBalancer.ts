export type LeaderLoad = {
  leader: string
  active: number
}

export function assignLeader(
  leaders: LeaderLoad[]
): string {
  if (leaders.length === 0) return "unassigned"

  return leaders.sort((a, b) => a.active - b.active)[0].leader
}