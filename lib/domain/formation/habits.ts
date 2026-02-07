// /lib/formation/habits.ts

import type { Habit, HabitCompletion } from "@/lib/types/types";
import { todayKey } from "./utils";

export function isHabitCompletedToday(habit: Habit): boolean {
  const today = todayKey();
  return habit.completions.some((c) => c.date === today);
}

export function calculateStreak(completions: HabitCompletion[]): number {
  if (completions.length === 0) return 0;

  const sorted = completions.map((c) => c.date).sort().reverse();

  let streak = 0;
  const currentDate = new Date();

  for (const dateStr of sorted) {
    const completionDate = new Date(dateStr);
    const expected = new Date(currentDate);
    expected.setDate(expected.getDate() - streak);

    const completionStr = completionDate.toISOString().split("T")[0];
    const expectedStr = expected.toISOString().split("T")[0];

    if (completionStr === expectedStr) streak += 1;
    else break;
  }

  return streak;
}

export function toggleHabitCompletion(habit: Habit, note?: string): Habit {
  const today = todayKey();
  const already = isHabitCompletedToday(habit);

  const newCompletions = already
    ? habit.completions.filter((c) => c.date !== today)
    : [...habit.completions, { date: today, note }];

  const newStreak = calculateStreak(newCompletions);
  return { ...habit, completions: newCompletions, streak: newStreak };
}