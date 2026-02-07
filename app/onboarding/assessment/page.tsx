"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";

// keep the same storage keys your app already uses
const STORAGE_KEYS = {
  profile: "tamos:profile",
  checkins: "tamos:checkins",
  habits: "tamos:habits",
  walkplan: "tamos:walkplan",
  milestones: "tamos:milestones",
  assignments: "tamos:assignments",
};

type Distress = "none" | "mild" | "moderate" | "severe";
type Isolation = "no" | "maybe" | "yes";
type FormationCondition = "crisis" | "distressed" | "drifting" | "stable";
type BurnoutRisk = "low" | "medium" | "high";

type TroikaScores = { attitude: number; behavior: number; character: number; overall: number };

type NextBestStep = {
  label: string;
  action: "support" | "checkin" | "walkplan" | "habits" | "assignments";
  priority: "critical" | "high" | "medium" | "low";
  reason: string;
};

type CheckIn = {
  id: string;
  createdAt: string;
  identityStability: number;
  distress: Distress;
  isolation: Isolation;
  note?: string;
  condition: FormationCondition;
  troikaScores: TroikaScores;
  nextBestStep: NextBestStep;
};

type HabitCompletion = { date: string; note?: string };
type Habit = { id: string; title: string; duration: string; completions: HabitCompletion[]; streak: number };

type WalkPlanTask = {
  id: string;
  title: string;
  category: "identity" | "repair" | "boundary" | "support";
  completed: boolean;
  completedDate?: string;
  note?: string;
};

type Assignment = {
  id: string;
  dateKey: string;
  createdAt: string;
  title: string;
  description: string;
  scriptureRef: string;
  gate: "stability" | "habit" | "walkplan" | "milestone";
  condition: FormationCondition;
  completed: boolean;
  completedAt?: string;
  userResponse?: string;
};

type GateStatus = {
  assignmentDoneToday: boolean;
  habitsDoneToday: boolean;
  walkPlanDoneAny: boolean;
  stabilityGate: boolean;
};

function todayKey(): string {
  return new Date().toISOString().split("T")[0];
}

function loadJSON<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function saveJSON<T>(key: string, value: T) {
  localStorage.setItem(key, JSON.stringify(value));
}

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

function calculateTroikaScoresV2(identityStability: number, distress: Distress, isolation: Isolation): TroikaScores {
  let attitude = identityStability;
  if (isolation === "yes") attitude -= 2;
  if (isolation === "maybe") attitude -= 1;
  attitude = clamp(attitude, 0, 10);

  let distressPenalty = 0;
  if (distress === "mild") distressPenalty = 1;
  if (distress === "moderate") distressPenalty = 3;
  if (distress === "severe") distressPenalty = 5;

  let behavior = clamp(identityStability - distressPenalty, 0, 10);
  let character = clamp(Math.round((attitude + behavior) / 2), 0, 10);
  let overall = clamp(Math.round((attitude + behavior + character) / 3), 0, 10);

  if (identityStability > 0) {
    attitude = Math.max(attitude, 1);
    behavior = Math.max(behavior, 1);
    character = Math.max(character, 1);
    overall = Math.max(overall, 1);
  }

  return { attitude, behavior, character, overall };
}

function determineConditionV2(identityStability: number, distress: Distress, isolation: Isolation): FormationCondition {
  if (identityStability <= 2 || distress === "severe") return "crisis";
  if (identityStability <= 4 || distress === "moderate" || isolation === "yes") return "distressed";
  if (identityStability <= 6 || distress === "mild" || isolation === "maybe") return "drifting";
  return "stable";
}

function calculateBurnoutRiskV2(identityStability: number, distress: Distress, isolation: Isolation): BurnoutRisk {
  let distressWeight = 0;
  if (distress === "mild") distressWeight = 15;
  if (distress === "moderate") distressWeight = 30;
  if (distress === "severe") distressWeight = 45;

  let isolationWeight = 0;
  if (isolation === "maybe") isolationWeight = 10;
  if (isolation === "yes") isolationWeight = 20;

  const stabilityWeight = (10 - identityStability) * 5;
  const riskScore = distressWeight + isolationWeight + stabilityWeight;

  if (riskScore >= 65) return "high";
  if (riskScore >= 40) return "medium";
  return "low";
}

function calculateSevenDaySlope(checkIns: CheckIn[]): number | "n/a" {
  if (checkIns.length < 3) return "n/a";
  const last7 = checkIns.slice(0, Math.min(7, checkIns.length));
  if (last7.length < 3) return "n/a";
  // simple slope over last 3
  const last3 = last7.slice(0, 3).reverse();
  return (last3[2].identityStability - last3[0].identityStability) / 2;
}

function getTodaysAssignment(assignments: Assignment[]) {
  const today = todayKey();
  return assignments.find(a => a.dateKey === today) || null;
}

function generateAssignment(condition: FormationCondition): Omit<Assignment, "id" | "dateKey" | "createdAt" | "completed"> {
  switch (condition) {
    case "crisis":
      return {
        title: "Stabilize and Reach Support",
        description: "Tell one safe person about your state. Use 988 if needed. Do not isolate. Focus on immediate safety and connection.",
        scriptureRef: "Psalm 34:18",
        gate: "stability",
        condition,
      };
    case "distressed":
      return {
        title: "Stabilize Your Mind Today",
        description: "Write 3 truth statements about your identity in Christ. Spend 10 minutes in prayer. Contact one safe person to share how you're doing.",
        scriptureRef: "Romans 12:2",
        gate: "stability",
        condition,
      };
    case "drifting":
      return {
        title: "Re-Anchor Your Identity",
        description: "Complete 1 identity anchor exercise from your walk plan. Complete 1 additional walk plan task. Reconnect with your core practices.",
        scriptureRef: "John 15:5",
        gate: "walkplan",
        condition,
      };
    case "stable":
      return {
        title: "Build Momentum",
        description: "Complete 2 daily habits. Send one encouragement message to someone in your life. Continue strengthening your spiritual disciplines.",
        scriptureRef: "Galatians 6:9",
        gate: "habit",
        condition,
      };
  }
}

function computeNextBestStep(
  condition: FormationCondition,
  todaysAssignment: Assignment | null,
  burnout: BurnoutRisk,
  slope7: number | "n/a"
): NextBestStep {
  // 1) burnout high overrides
  if (burnout === "high") {
    return {
      label: "Immediate Support",
      action: "support",
      priority: "critical",
      reason: "High burnout risk detected. Reach out now. You are not alone.",
    };
  }

  // 2) crisis condition overrides
  if (condition === "crisis") {
    return {
      label: "Immediate Support",
      action: "support",
      priority: "critical",
      reason: "Crisis condition detected. Prioritize safety, connection, and support now.",
    };
  }

  // 3) assignment incomplete
  if (todaysAssignment && !todaysAssignment.completed) {
    return {
      label: "Complete Today’s Assignment",
      action: "assignments",
      priority: condition === "distressed" ? "high" : condition === "drifting" ? "medium" : "low",
      reason: "Today’s assignment anchors your next formation step and progression.",
    };
  }

  // 4) trajectory declining
  if (typeof slope7 === "number" && slope7 < -0.5) {
    return {
      label: "Check-in for Re-Alignment",
      action: "checkin",
      priority: "high",
      reason: "Your recent trajectory is declining. A check-in will stabilize and recalibrate next steps.",
    };
  }

  // 5) default by condition
  if (condition === "distressed") {
    return { label: "Stabilize Today", action: "checkin", priority: "high", reason: "Focus on stabilizing practices today." };
  }
  if (condition === "drifting") {
    return { label: "Re-Align Your Walk", action: "walkplan", priority: "medium", reason: "Re-engage identity anchors and your walk plan." };
  }
  return { label: "Build Momentum", action: "habits", priority: "low", reason: "You’re stable. Build consistency through daily habits." };
}

function calculateGateStatus(assignments: Assignment[], habits: Habit[], walkPlan: WalkPlanTask[], checkIns: CheckIn[]): GateStatus {
  const todaysAssignment = getTodaysAssignment(assignments);
  const assignmentDoneToday = todaysAssignment?.completed || false;

  const today = todayKey();
  const habitsDoneToday = habits.some(h => h.completions.some(c => c.date === today));
  const walkPlanDoneAny = walkPlan.some(t => t.completed);

  const last7 = checkIns.slice(0, Math.min(7, checkIns.length));
  const stableDays7 = last7.filter(ci => ci.condition === "stable").length;
  const crisisDays7 = last7.filter(ci => ci.condition === "crisis").length;
  const stabilityGate = stableDays7 >= 3 && crisisDays7 === 0;

  return { assignmentDoneToday, habitsDoneToday, walkPlanDoneAny, stabilityGate };
}

export default function AssessmentPage() {
  const router = useRouter();

  const [identityStability, setIdentityStability] = useState(7);
  const [distress, setDistress] = useState<Distress>("none");
  const [isolation, setIsolation] = useState<Isolation>("no");
  const [note, setNote] = useState("");

const existingCheckIns = useMemo(
  () => loadJSON<CheckIn[]>(STORAGE_KEYS.checkins, []),
  []
);

const existingHabits = useMemo(
  () => loadJSON<Habit[]>(STORAGE_KEYS.habits, []),
  []
);

const existingWalkPlan = useMemo(
  () => loadJSON<WalkPlanTask[]>(STORAGE_KEYS.walkplan, []),
  []
);

const existingAssignments = useMemo(
  () => loadJSON<Assignment[]>(STORAGE_KEYS.assignments, []),
  []
);
  const preview = useMemo(() => {
    const condition = determineConditionV2(identityStability, distress, isolation);
    const burnout = calculateBurnoutRiskV2(identityStability, distress, isolation);
    const slope7 = calculateSevenDaySlope(existingCheckIns);
    const todaysAssignment = getTodaysAssignment(existingAssignments);
    const next = computeNextBestStep(condition, todaysAssignment, burnout, slope7);
    return { condition, burnout, slope7, next };
  }, [identityStability, distress, isolation, existingCheckIns, existingAssignments]);

function ensureTodaysAssignment(
  condition: FormationCondition,
  assignments: Assignment[]
): Assignment[] {
  const existing = getTodaysAssignment(assignments);
  if (existing) return assignments;

  const base = generateAssignment(condition);

  const newA: Assignment = {
    id: `assignment-${Date.now()}`,
    dateKey: todayKey(),
    createdAt: new Date().toISOString(),
    ...base,
    completed: false,
  };

  return [...assignments, newA];
}
  function submit() {
    // 1) Create a real first check-in (so trajectory/gates have something)
    const createdAt = new Date().toISOString();
    const condition = determineConditionV2(identityStability, distress, isolation);
    const troikaScores = calculateTroikaScoresV2(identityStability, distress, isolation);

const updatedAssignments = ensureTodaysAssignment(
  condition,
  loadJSON<Assignment[]>(STORAGE_KEYS.assignments, [])
);
saveJSON(STORAGE_KEYS.assignments, updatedAssignments);

const todaysAssignment = getTodaysAssignment(updatedAssignments);
const burnout = calculateBurnoutRiskV2(identityStability, distress, isolation);

const updatedCheckIns: CheckIn[] = [
  {
    id: String(Date.now()),
    createdAt,
    identityStability,
    distress,
    isolation,
    note: note.trim() || undefined,
    condition,
    troikaScores,
    nextBestStep: computeNextBestStep(
      condition,
      todaysAssignment,
      burnout,
      calculateSevenDaySlope(existingCheckIns)
    ),
  },
  ...loadJSON<CheckIn[]>(STORAGE_KEYS.checkins, []),
];

saveJSON(STORAGE_KEYS.checkins, updatedCheckIns);

// Ensure a local profile exists (so Home doesn't bounce back to "setup")
const existingProfile = loadJSON<any>(STORAGE_KEYS.profile, null);
if (!existingProfile) {
  saveJSON(STORAGE_KEYS.profile, {
    id: `profile-${Date.now()}`,
    displayName: "User",
    context: "personal",
    role: "individual",
    accessTier: "standard",
    startLevel: 1,
    createdAt,
  });
}

// Decide routing using updated data
const slope7 = calculateSevenDaySlope(updatedCheckIns);
const gate = calculateGateStatus(
  updatedAssignments,
  loadJSON<Habit[]>(STORAGE_KEYS.habits, []),
  loadJSON<WalkPlanTask[]>(STORAGE_KEYS.walkplan, []),
  updatedCheckIns
);

    // priority order:
    // burnout high -> support
    // crisis -> support
    // assignment incomplete -> assignments
    // gate closed -> habits/checkin
    // declining slope -> checkin (or support if severe)
    // else -> dashboard
    let view: string = "dashboard";

    if (burnout === "high") view = "support";
    else if (condition === "crisis") view = "support";
    else if (todaysAssignment && !todaysAssignment.completed) view = "assignments";
    else if (!gate.stabilityGate) view = "checkin";
    else if (!gate.habitsDoneToday) view = "habits";
    else if (typeof slope7 === "number" && slope7 < -0.5) view = "checkin";
    else view = "dashboard";

    router.push(`/?view=${view}`);
  }

  function handleNextBestStepAction(action: string): void {
    throw new Error("Function not implemented.");
  }

  return (
    <main className="max-w-2xl mx-auto p-6 space-y-6">
      <h1 className="text-2xl font-semibold">TaMOS Onboarding — Assessment</h1>
      <p className="text-sm text-gray-600">
        This assessment routes you to the next best step based on stability, distress, isolation, burnout risk, and gates.
      </p>

      <div className="rounded-lg border p-4 space-y-4">
        <div>
          <label className="block text-sm font-medium mb-2">Identity Stability (0–10)</label>
          <input
            type="range"
            min={0}
            max={10}
            value={identityStability}
            onChange={(e) => setIdentityStability(Number(e.target.value))}
            className="w-full"
          />
          <div className="text-center text-2xl font-bold">{identityStability}</div>
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Distress</label>
          <select value={distress} onChange={(e) => setDistress(e.target.value as Distress)} className="w-full border rounded px-3 py-2">
            <option value="none">None</option>
            <option value="mild">Mild</option>
            <option value="moderate">Moderate</option>
            <option value="severe">Severe</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Isolation</label>
          <select value={isolation} onChange={(e) => setIsolation(e.target.value as Isolation)} className="w-full border rounded px-3 py-2">
            <option value="no">No</option>
            <option value="maybe">Maybe</option>
            <option value="yes">Yes</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Optional note</label>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            rows={3}
            className="w-full border rounded px-3 py-2"
            placeholder="What’s going on today?"
          />
        </div>
      </div>

      <div className="rounded-lg border p-4 space-y-2">
        <div className="text-sm font-medium">Preview (what TaMOS will do)</div>
        <div className="text-sm">Condition: <b>{preview.condition}</b></div>
        <div className="text-sm">Burnout risk: <b>{preview.burnout}</b></div>
        <div className="text-sm">Next best step: <b>{preview.next.action}</b> — {preview.next.label}</div>
      </div>

<button
  onClick={submit}
  className="bg-black/20 text-white border border-white/40 px-6 py-2 rounded-lg font-semibold hover:bg-black/30 transition shadow"
>
  Continue
</button>
    </main>
  );
}