// app/lib/formation/flow.ts

export type FormationCondition = "crisis" | "distressed" | "drifting" | "stable"
export type FormationStage =
  | "crisis-stabilization"
  | "acute-stabilization"
  | "re-alignment"
  | "strengthening"

export type BurnoutRisk = "low" | "medium" | "high"

export type View =
  | "setup"
  | "dashboard"
  | "checkin"
  | "walkplan"
  | "habits"
  | "support"
  | "profile"
  | "assignments"
  | "leader"

export type GateStatus = {
  assignmentDoneToday: boolean
  habitsDoneToday: boolean
  walkPlanDoneAny: boolean
  stabilityGate: boolean
}

export type FormationIntelligence = {
  stage: FormationStage
  burnout: { risk: BurnoutRisk }
}

export type RouteParams = {
  condition: FormationCondition
  todaysAssignment: { completed: boolean } | null
  intelligence: FormationIntelligence | null
  gateStatus: GateStatus | null
}

/**
 * One source of truth:
 * given current condition + gates + intel, return the next best view.
 */
export function routeFromFormation(params: RouteParams): View {
  const { condition, todaysAssignment, intelligence, gateStatus } = params

  // 1) Burnout override
  if (intelligence?.burnout.risk === "high") return "support"

  // 2) Crisis always routes to support
  if (condition === "crisis") return "support"

  // 3) Incomplete assignment always comes first
  if (todaysAssignment && !todaysAssignment.completed) return "assignments"

  // 4) Gate protection — stability first
  if (gateStatus && !gateStatus.stabilityGate) return "checkin"

  // 5) Habit reinforcement
  if (gateStatus && !gateStatus.habitsDoneToday) return "habits"

  // 6) Walk plan engagement
  if (gateStatus && !gateStatus.walkPlanDoneAny) return "walkplan"

  // 7) Default home
  return "dashboard"
}