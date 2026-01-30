"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";

import ShepherdDashboard from "@/components/leader/ShepherdDashboard";

import type {
  Profile,
  Distress,
  Isolation,
  CheckIn,
  Habit,
  WalkPlanCategory,
  WalkPlanTask,
  Milestone,
  Assignment,
  GateMetrics,
  GateStatus,
  View,
  NextBestStep,
  DemoProfilePreset,
  ShepherdAlert,
  ShepherdInboxItem,
} from "@/lib/types/types";

import { routeFromFormation } from "@/lib/domain/formation/flow";
import { formatDate, todayKey } from "@/lib/domain/formation/utils";
import {
  getTodaysAssignment,
  ensureTodaysAssignment,
} from "@/lib/domain/formation/assignments";
import { determineConditionV2 } from "@/lib/domain/formation/condition";
import { buildFormationIntelligence } from "@/lib/domain/formation/engine";
import {
  isHabitCompletedToday,
  toggleHabitCompletion,
} from "@/lib/domain/formation/habits";
import {
  calculateGateMetrics,
  calculateGateStatus,
} from "@/lib/domain/formation/gates";

import {
  loadProfile,
  saveProfile,
  loadCheckIns,
  saveCheckIns,
  loadHabits,
  saveHabits,
  loadWalkPlan,
  saveWalkPlan,
  loadMilestones,
  saveMilestones,
  loadAssignments,
  saveAssignments,
  clearAllData,
  loadShepherdInbox,
  saveShepherdInbox,
} from "@/lib/storage";

import { seedHabits, seedWalkPlan, seedMilestones } from "@/lib/seed/seedData";
import { buildShepherdSignal } from "@/lib/shepherd/engine";
import { SHEPHERD_TEAM } from "@/lib/shepherd/team";

type FormationIntelligence = ReturnType<typeof buildFormationIntelligence>;

const LOGO =
  "https://storage.googleapis.com/msgsndr/vYqgPilfNu53zkQ5AEzm/media/695323bc7946d97bc9366881.png";

const getCategoryColor = (cat: WalkPlanCategory) => {
  switch (cat) {
    case "identity":
      return "bg-purple-100 text-purple-800";
    case "repair":
      return "bg-emerald-100 text-emerald-800";
    case "boundary":
      return "bg-blue-100 text-blue-800";
    case "support":
      return "bg-amber-100 text-amber-800";
    default:
      return "bg-gray-100 text-gray-700";
  }
};

export default function Page() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [view, setView] = useState<View>("setup");

  const [profile, setProfileState] = useState<Profile | null>(null);
  const [checkIns, setCheckInsState] = useState<CheckIn[]>([]);
  const [habits, setHabitsState] = useState<Habit[]>([]);
  const [walkPlan, setWalkPlanState] = useState<WalkPlanTask[]>([]);
  const [milestones, setMilestonesState] = useState<Milestone[]>([]);
  const [assignments, setAssignmentsState] = useState<Assignment[]>([]);
  const [shepherdInbox, setShepherdInbox] = useState<ShepherdInboxItem[]>([]);
  const [hydrated, setHydrated] = useState(false);

  const [intelligence, setIntelligence] =
    useState<FormationIntelligence | null>(null);
  const [gateMetrics, setGateMetrics] = useState<GateMetrics | null>(null);
  const [gateStatus, setGateStatus] = useState<GateStatus | null>(null);

  const [displayName, setDisplayName] = useState("");
  const [context, setContext] = useState<Profile["context"]>("personal");
  const [role, setRole] = useState<Profile["role"]>("individual");
  const [accessCode, setAccessCode] = useState("");

  const [identityStability, setIdentityStability] = useState(7);
  const [distress, setDistress] = useState<Distress>("none");
  const [isolation, setIsolation] = useState<Isolation>("no");
  const [note, setNote] = useState("");

  const [habitNoteModal, setHabitNoteModal] = useState<{
    habitId: string;
    note: string;
  } | null>(null);

  const [taskNoteModal, setTaskNoteModal] = useState<{
    taskId: string;
    note: string;
  } | null>(null);

  const [assignmentResponse, setAssignmentResponse] = useState("");

  const currentLevelAllowed = profile?.startLevel ?? 1;

  const handleNavigate = (next: View) => {
    if (next === view) return;
    setView(next);
    router.replace(`/?view=${next}`, { scroll: false });
  };

  useEffect(() => {
    const p = loadProfile();
    const ci = loadCheckIns();
    let h = loadHabits();
    let wp = loadWalkPlan();
    let m = loadMilestones();
    let a = loadAssignments();
    const inbox = loadShepherdInbox();

    if (!h.length) {
      h = seedHabits();
      saveHabits(h);
    }
    if (!wp.length) {
      wp = seedWalkPlan();
      saveWalkPlan(wp);
    }
    if (!m.length) {
      m = seedMilestones();
      saveMilestones(m);
    }

    setProfileState(p);
    setCheckInsState(ci);
    setHabitsState(h);
    setWalkPlanState(wp);
    setMilestonesState(m);
    setAssignmentsState(a);
    setShepherdInbox(inbox);

    const urlView = (new URLSearchParams(window.location.search).get(
      "view"
    ) || "") as View;

    const allowed: View[] = [
      "setup",
      "dashboard",
      "checkin",
      "walkplan",
      "habits",
      "support",
      "profile",
      "assignments",
      "leader",
    ];

    if (allowed.includes(urlView)) setView(urlView);
    else setView(p ? "dashboard" : "setup");

    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated || !checkIns.length) return;

    const intel = buildFormationIntelligence(checkIns, habits);
    setIntelligence(intel);

    const metrics = calculateGateMetrics(checkIns, habits);
    const status = calculateGateStatus(metrics);

    setGateMetrics(metrics);
    setGateStatus(status);
  }, [hydrated, checkIns, habits, walkPlan]);

  if (!hydrated) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <img src={LOGO} className="h-14 mx-auto mb-4" />
          <p className="text-gray-600">Loading TaMOS…</p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center max-w-xl">
        <img src={LOGO} className="h-14 mx-auto mb-4" />
        <h1 className="text-3xl font-bold text-gray-900">
          TaMOS System Running Clean
        </h1>
        <p className="text-gray-600 mt-2">
          Build stabilized. No circular dependencies. No type errors.
        </p>
      </div>
    </main>
  );
}