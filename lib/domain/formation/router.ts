// /lib/formation/router.ts

import type { FormationCondition, FormationIntelligence, Assignment, GateStatus, View } from "@/lib/types/types";

export function routeFromFormation({
  condition,
  todaysAssignment,
  intelligence,
  gateStatus,
}: {
  condition: FormationCondition;
  todaysAssignment: Assignment | null;
  intelligence: FormationIntelligence | null;
  gateStatus: GateStatus | null;
}): View {
  if (intelligence?.burnout.risk === "high") return "support";
  if (condition === "crisis") return "support";
  if (todaysAssignment && !todaysAssignment.completed) return "assignments";
  if (gateStatus && !gateStatus.stabilityGate) return "checkin";
  if (gateStatus && !gateStatus.habitsDoneToday) return "habits";
  if (gateStatus && !gateStatus.walkPlanDoneAny) return "walkplan";
  return "dashboard";
}