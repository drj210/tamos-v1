// /app/lib/storage/index.ts

import type {
  Profile,
  CheckIn,
  Habit,
  WalkPlanTask,
  Milestone,
  Assignment,
  ShepherdInboxItem,
} from "@/lib/types/types";

export const STORAGE_KEYS = {
  profile: "tamos:profile",
  checkins: "tamos:checkins",
  habits: "tamos:habits",
  walkplan: "tamos:walkplan",
  milestones: "tamos:milestones",
  assignments: "tamos:assignments",
  shepherdInbox: "tamos:shepherdInbox",
} as const;

function safeParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function loadProfile(): Profile | null {
  if (typeof window === "undefined") return null;
  return safeParse<Profile | null>(localStorage.getItem(STORAGE_KEYS.profile), null);
}

export function saveProfile(profile: Profile) {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEYS.profile, JSON.stringify(profile));
}

export function loadCheckIns(): CheckIn[] {
  if (typeof window === "undefined") return [];
  return safeParse<CheckIn[]>(localStorage.getItem(STORAGE_KEYS.checkins), []);
}

export function saveCheckIns(checkIns: CheckIn[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEYS.checkins, JSON.stringify(checkIns));
}

export function loadHabits(): Habit[] {
  if (typeof window === "undefined") return [];
  return safeParse<Habit[]>(localStorage.getItem(STORAGE_KEYS.habits), []);
}

export function saveHabits(habits: Habit[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEYS.habits, JSON.stringify(habits));
}

export function loadWalkPlan(): WalkPlanTask[] {
  if (typeof window === "undefined") return [];
  return safeParse<WalkPlanTask[]>(localStorage.getItem(STORAGE_KEYS.walkplan), []);
}

export function saveWalkPlan(walkPlan: WalkPlanTask[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEYS.walkplan, JSON.stringify(walkPlan));
}

export function loadMilestones(): Milestone[] {
  if (typeof window === "undefined") return [];
  return safeParse<Milestone[]>(localStorage.getItem(STORAGE_KEYS.milestones), []);
}

export function saveMilestones(milestones: Milestone[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEYS.milestones, JSON.stringify(milestones));
}

export function loadAssignments(): Assignment[] {
  if (typeof window === "undefined") return [];
  return safeParse<Assignment[]>(localStorage.getItem(STORAGE_KEYS.assignments), []);
}

export function saveAssignments(assignments: Assignment[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEYS.assignments, JSON.stringify(assignments));
}

export function loadShepherdInbox(): ShepherdInboxItem[] {
  if (typeof window === "undefined") return [];
  return safeParse<ShepherdInboxItem[]>(localStorage.getItem(STORAGE_KEYS.shepherdInbox), []);
}

export function saveShepherdInbox(items: ShepherdInboxItem[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEYS.shepherdInbox, JSON.stringify(items));
}

export function clearAllData() {
  if (typeof window === "undefined") return;
  Object.values(STORAGE_KEYS).forEach((k) => localStorage.removeItem(k));
}