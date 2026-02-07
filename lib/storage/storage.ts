// /lib/storage/storage.ts
// LocalStorage persistence (single gate for all browser storage)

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

function canUseStorage(): boolean {
  return typeof window !== "undefined" && typeof localStorage !== "undefined";
}

// Profile
export function loadProfile(): Profile | null {
  if (!canUseStorage()) return null;
  return safeParse<Profile | null>(localStorage.getItem(STORAGE_KEYS.profile), null);
}
export function saveProfile(profile: Profile) {
  if (!canUseStorage()) return;
  localStorage.setItem(STORAGE_KEYS.profile, JSON.stringify(profile));
}

// CheckIns
export function loadCheckIns(): CheckIn[] {
  if (!canUseStorage()) return [];
  return safeParse<CheckIn[]>(localStorage.getItem(STORAGE_KEYS.checkins), []);
}
export function saveCheckIns(items: CheckIn[]) {
  if (!canUseStorage()) return;
  localStorage.setItem(STORAGE_KEYS.checkins, JSON.stringify(items));
}

// Habits
export function loadHabits(): Habit[] {
  if (!canUseStorage()) return [];
  return safeParse<Habit[]>(localStorage.getItem(STORAGE_KEYS.habits), []);
}
export function saveHabits(items: Habit[]) {
  if (!canUseStorage()) return;
  localStorage.setItem(STORAGE_KEYS.habits, JSON.stringify(items));
}

// WalkPlan
export function loadWalkPlan(): WalkPlanTask[] {
  if (!canUseStorage()) return [];
  return safeParse<WalkPlanTask[]>(localStorage.getItem(STORAGE_KEYS.walkplan), []);
}
export function saveWalkPlan(items: WalkPlanTask[]) {
  if (!canUseStorage()) return;
  localStorage.setItem(STORAGE_KEYS.walkplan, JSON.stringify(items));
}

// Milestones
export function loadMilestones(): Milestone[] {
  if (!canUseStorage()) return [];
  return safeParse<Milestone[]>(localStorage.getItem(STORAGE_KEYS.milestones), []);
}
export function saveMilestones(items: Milestone[]) {
  if (!canUseStorage()) return;
  localStorage.setItem(STORAGE_KEYS.milestones, JSON.stringify(items));
}

// Assignments
export function loadAssignments(): Assignment[] {
  if (!canUseStorage()) return [];
  return safeParse<Assignment[]>(localStorage.getItem(STORAGE_KEYS.assignments), []);
}
export function saveAssignments(items: Assignment[]) {
  if (!canUseStorage()) return;
  localStorage.setItem(STORAGE_KEYS.assignments, JSON.stringify(items));
}

// Shepherd Inbox
export function loadShepherdInbox(): ShepherdInboxItem[] {
  if (!canUseStorage()) return [];
  return safeParse<ShepherdInboxItem[]>(localStorage.getItem(STORAGE_KEYS.shepherdInbox), []);
}
export function saveShepherdInbox(items: ShepherdInboxItem[]) {
  if (!canUseStorage()) return;
  localStorage.setItem(STORAGE_KEYS.shepherdInbox, JSON.stringify(items));
}

// Utilities
export function clearAllData() {
  if (!canUseStorage()) return;
  Object.values(STORAGE_KEYS).forEach((k) => localStorage.removeItem(k));
}