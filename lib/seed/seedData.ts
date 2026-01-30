// /lib/seed/seedData.ts

import type { Habit, WalkPlanTask, Milestone, DemoProfilePreset, Profile } from "@/lib/types/types";

export const DEMO_PROFILES: Record<string, DemoProfilePreset> = {
  youngParent: { displayName: "Young Parent", context: "personal", role: "individual", accessTier: "standard", startLevel: 1 },
  youthParent: { displayName: "Youth Parent", context: "personal", role: "individual", accessTier: "standard", startLevel: 1 },
  divorcedWidowed: { displayName: "Divorced / Widowed", context: "personal", role: "individual", accessTier: "family", startLevel: 1 },
  fallenLeader: { displayName: "Fallen Leader", context: "ministry", role: "leader", accessTier: "leader", startLevel: 2 },
  pastorStaff: { displayName: "Pastor / Staff", context: "ministry", role: "pastor", accessTier: "leader", startLevel: 2 },
  marketplaceLeader: { displayName: "Marketplace Leader", context: "marketplace", role: "marketplace", accessTier: "leader", startLevel: 2 },
};

export function buildDemoProfile(preset: DemoProfilePreset): Profile {
  return {
    id: `profile-${Date.now()}`,
    displayName: preset.displayName,
    context: preset.context,
    role: preset.role,
    accessTier: preset.accessTier,
    startLevel: preset.startLevel,
    createdAt: new Date().toISOString(),
  };
}

export function seedHabits(): Habit[] {
  return [
    { id: "habit-1", title: "Prayer + Scripture", duration: "10 min", completions: [], streak: 0 },
    { id: "habit-2", title: "Body Stewardship Walk", duration: "10 min", completions: [], streak: 0 },
    { id: "habit-3", title: "Contact One Safe Person", duration: "2 min", completions: [], streak: 0 },
  ];
}

export function seedWalkPlan(): WalkPlanTask[] {
  return [
    { id: "task-1", title: "Declare your identity in Christ daily", category: "identity", completed: false },
    { id: "task-2", title: "Write down three identity anchors", category: "identity", completed: false },
    { id: "task-3", title: "Identify one relationship needing repair", category: "repair", completed: false },
    { id: "task-4", title: "Take one step toward reconciliation", category: "repair", completed: false },
    { id: "task-5", title: "Set one healthy boundary this week", category: "boundary", completed: false },
    { id: "task-6", title: "Connect with your support person", category: "support", completed: false },
  ];
}

export function seedMilestones(): Milestone[] {
  return [
    {
      id: "milestone-1",
      title: "7-Day Stability Streak",
      description: "Achieve 7 consecutive check-ins with stability ≥7 and stable condition",
      achieved: false,
    },
  ];
}