// /lib/formation/gates.ts

import type { CheckIn, Habit, IdentityTrajectory, GateMetrics, GateStatus, Assignment, WalkPlanTask } from "@/lib/types/types";
import { todayKey } from "./utils";

export function calculateGateMetrics(checkIns: CheckIn[]): GateMetrics {
  const last7 = checkIns.slice(0, Math.min(7, checkIns.length));

  if (last7.length === 0) {
    return { stableDays7: 0, crisisDays7: 0, distressFrequency7: 0, isolationFrequency7: 0, stabilityAvg7: 0, slope7: 0 };
  }

  const stableDays7 = last7.filter((ci) => ci.condition === "stable").length;
  const crisisDays7 = last7.filter((ci) => ci.condition === "crisis").length;

  const distressCount = last7.filter((ci) => ci.distress === "moderate" || ci.distress === "severe").length;
  const distressFrequency7 = Math.round((distressCount / last7.length) * 100);

  const isolationCount = last7.filter((ci) => ci.isolation === "yes").length;
  const isolationFrequency7 = Math.round((isolationCount / last7.length) * 100);

  const stabilityAvg7 = Math.round((last7.reduce((sum, ci) => sum + ci.identityStability, 0) / last7.length) * 10) / 10;

  let slope7 = 0;
  if (last7.length >= 2) {
    const first = last7[last7.length - 1].identityStability;
    const last = last7[0].identityStability;
    slope7 = Math.round(((last - first) / (last7.length - 1)) * 100) / 100;
  }

  return { stableDays7, crisisDays7, distressFrequency7, isolationFrequency7, stabilityAvg7, slope7 };
}

export function getTodaysAssignment(assignments: Assignment[]): Assignment | null {
  const today = todayKey();
  return assignments.find((a) => a.dateKey === today) || null;
}

export function calculateGateStatus(
  assignments: Assignment[],
  habits: Habit[],
  walkPlan: WalkPlanTask[],
  gateMetrics: GateMetrics
): GateStatus {
  const todays = getTodaysAssignment(assignments);
  const assignmentDoneToday = !!todays?.completed;

  const today = todayKey();
  const habitsDoneToday = habits.some((h) => h.completions.some((c) => c.date === today));

  const walkPlanDoneAny = walkPlan.some((t) => t.completed);
  const stabilityGate = gateMetrics.stableDays7 >= 3 && gateMetrics.crisisDays7 === 0;

  return { assignmentDoneToday, habitsDoneToday, walkPlanDoneAny, stabilityGate };
}

export function checkProgressionGate(
  checkIns: CheckIn[],
  habits: Habit[],
  _trajectory: IdentityTrajectory
): { stableDays: number; decliningDistress: boolean; habitConsistency: number; gateOpen: boolean } {
  if (checkIns.length < 7) return { stableDays: 0, decliningDistress: false, habitConsistency: 0, gateOpen: false };

  const recent7 = checkIns.slice(0, 7);
  const prior7 = checkIns.slice(7, 14);

  const stableDays = recent7.filter((ci) => ci.condition === "stable").length;

  const recentDistress = recent7.filter((ci) => ci.distress === "moderate" || ci.distress === "severe").length;
  const priorDistress = prior7.filter((ci) => ci.distress === "moderate" || ci.distress === "severe").length;

  const decliningDistress = prior7.length > 0 ? recentDistress < priorDistress : true;

  const avgStreak = habits.length ? habits.reduce((sum, h) => sum + (h.streak || 0), 0) / habits.length : 0;
  const habitConsistency = Math.min(100, Math.round((avgStreak / 7) * 100));

  const gateOpen = stableDays >= 7 && decliningDistress && habitConsistency >= 50;
  return { stableDays, decliningDistress, habitConsistency, gateOpen };
}