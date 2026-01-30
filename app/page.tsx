"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";

import ShepherdDashboard from "@/components/leader/ShepherdDashboard";

// ============================================================================
// TYPES (canonical)
// ============================================================================
import type {
  Profile,
  Distress,
  Isolation,
  FormationIntelligence,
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
  ShepherdSignal,
  ShepherdInboxItem,
} from "@/lib/types/types";

// ============================================================================
// DOMAIN — Routing / Flow Policy
// ============================================================================
import { routeFromFormation } from "@/lib/domain/formation/flow";

// ============================================================================
// DOMAIN — Formation Engine
// ============================================================================
import { formatDate, todayKey } from "@/lib/domain/formation/utils";
import {
  getTodaysAssignment,
  ensureTodaysAssignment,
} from "@/lib/domain/formation/assignments";
import { determineConditionV2 } from "@/lib/domain/formation/condition";
import { buildFormationIntelligence } from "@/lib/domain/formation/engine";
import {
  calculateGateMetrics,
  calculateGateStatus,
} from "@/lib/domain/formation/gates";
import {
  isHabitCompletedToday,
  toggleHabitCompletion,
} from "@/lib/domain/formation/habits";

// ============================================================================
// STORAGE
// ============================================================================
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

// ============================================================================
// SEED
// ============================================================================
import { seedHabits, seedWalkPlan, seedMilestones } from "@/lib/seed/seedData";

// ============================================================================
// SHEPHERD (alerts / inbox)
// ============================================================================
import { buildShepherdSignal } from "@/lib/shepherd/engine";
import { SHEPHERD_TEAM } from "@/lib/shepherd/team";

// ============================================================================
// UI CONSTANTS
// ============================================================================
const LOGO =
  "https://storage.googleapis.com/msgsndr/vYqgPilfNu53zkQ5AEzm/media/695323bc7946d97bc9366881.png";

// ============================================================================
// DEMO PROFILES
// ============================================================================
const DEMO_PROFILES = {
  youngParent: {
    displayName: "Young Parent",
    context: "personal",
    role: "individual",
    accessTier: "standard",
    startLevel: 1,
  },
  youthParent: {
    displayName: "Youth Parent",
    context: "personal",
    role: "individual",
    accessTier: "standard",
    startLevel: 1,
  },
  divorcedWidowed: {
    displayName: "Divorced / Widowed",
    context: "personal",
    role: "individual",
    accessTier: "family",
    startLevel: 1,
  },
  fallenLeader: {
    displayName: "Fallen Leader",
    context: "ministry",
    role: "leader",
    accessTier: "leader",
    startLevel: 2,
  },
  pastorStaff: {
    displayName: "Pastor / Staff",
    context: "ministry",
    role: "pastor",
    accessTier: "leader",
    startLevel: 2,
  },
  marketplaceLeader: {
    displayName: "Marketplace Leader",
    context: "marketplace",
    role: "marketplace",
    accessTier: "leader",
    startLevel: 2,
  },
} as const satisfies Record<string, DemoProfilePreset>;

// ============================================================================
// MINI FORMATION HEADER
// ============================================================================
function MiniFormationHeader({
  intelligence,
  nextView,
  onGo,
}: {
  intelligence: FormationIntelligence | null;
  nextView: View;
  onGo: (v: View) => void;
}) {
  const title = intelligence
    ? intelligence.stage
        .replace(/-/g, " ")
        .replace(/\b\w/g, (c) => c.toUpperCase())
    : "Awaiting First Check-in";

  const subtitle = intelligence
    ? intelligence.stageDescription
    : "Complete a check-in to begin your formation loop.";

  return (
    <div className="bg-white border-b border-gray-100 px-4 py-2">
      <div className="max-w-4xl mx-auto flex items-center justify-between text-sm text-gray-700">
        <div>
          <div className="font-semibold text-gray-900">{title}</div>
          <div className="text-xs text-gray-500">{subtitle}</div>
        </div>

        <button
          onClick={() => onGo(nextView)}
          className="px-3 py-1 rounded-md text-sm text-blue-600 hover:bg-blue-50 transition"
        >
          Go
        </button>
      </div>
    </div>
  );
}

// ============================================================================
// MILESTONE UI
// ============================================================================
function MilestoneBanner({ milestone }: { milestone?: Milestone }) {
  if (!milestone || !milestone.achieved) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 20, scale: 0.98 }}
        transition={{ duration: 0.35 }}
        className="bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-lg shadow-lg p-6 text-center"
      >
        <div className="text-sm uppercase tracking-wider opacity-90 mb-1">
          Milestone Achieved
        </div>
        <div className="text-2xl font-bold mb-1">{milestone.title}</div>
        <div className="text-sm opacity-90">{milestone.description}</div>
      </motion.div>
    </AnimatePresence>
  );
}

function MilestoneCelebration({ milestone }: { milestone?: Milestone }) {
  if (!milestone || !milestone.achieved) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, scale: 0.92 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.92 }}
        transition={{ duration: 0.5 }}
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm"
      >
        <motion.div
          initial={{ y: 40, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.15 }}
          className="bg-white rounded-xl shadow-2xl p-8 max-w-md text-center space-y-4"
        >
          <div className="text-sm uppercase tracking-wider text-green-600 font-semibold">
            Milestone Unlocked
          </div>

          <div className="text-3xl font-extrabold text-gray-900">
            {milestone.title}
          </div>

          <div className="text-sm text-gray-600">{milestone.description}</div>

          <motion.div
            initial={{ scale: 0.8 }}
            animate={{ scale: 1 }}
            transition={{
              repeat: Infinity,
              repeatType: "reverse",
              duration: 0.6,
            }}
            className="text-4xl"
          >
            🎉
          </motion.div>

          <button
            onClick={() => window.location.reload()}
            className="mt-4 px-6 py-2 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 transition"
          >
            Continue
          </button>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

export default function Page() {
  const router = useRouter();
  const searchParams = useSearchParams();

  // =========================================================
  // CORE STATE
  // =========================================================
  const [view, setView] = useState<View>("setup");

  const [profile, setProfileState] = useState<Profile | null>(null);
  const [checkIns, setCheckInsState] = useState<CheckIn[]>([]);
  const [habits, setHabitsState] = useState<Habit[]>([]);
  const [walkPlan, setWalkPlanState] = useState<WalkPlanTask[]>([]);
  const [milestones, setMilestonesState] = useState<Milestone[]>([]);
  const [assignments, setAssignmentsState] = useState<Assignment[]>([]);
  const [shepherdInbox, setShepherdInbox] = useState<ShepherdInboxItem[]>([]);

  const [hydrated, setHydrated] = useState(false);

  // Formation computed state
  const [intelligence, setIntelligence] = useState<FormationIntelligence | null>(null);
  const [gateMetrics, setGateMetrics] = useState<GateMetrics | null>(null);
  const [gateStatus, setGateStatus] = useState<GateStatus | null>(null);

  // Setup form
  const [displayName, setDisplayName] = useState("");
  const [context, setContext] = useState<Profile["context"]>("personal");
  const [role, setRole] = useState<Profile["role"]>("individual");
  const [accessCode, setAccessCode] = useState("");

  // Check-in form
  const [identityStability, setIdentityStability] = useState(7);
  const [distress, setDistress] = useState<Distress>("none");
  const [isolation, setIsolation] = useState<Isolation>("no");
  const [note, setNote] = useState("");

  // Modals / notes
  const [habitNoteModal, setHabitNoteModal] = useState<{ habitId: string; note: string } | null>(null);
  const [taskNoteModal, setTaskNoteModal] = useState<{ taskId: string; note: string } | null>(null);

  // Assignment response
  const [assignmentResponse, setAssignmentResponse] = useState("");
  
// ================================
// NAV
// ================================
const handleNavigate = (nextView: View) => {
  if (nextView === view) return;
  setView(nextView);
  router.replace(`/?view=${nextView}`, { scroll: false });
};

const ACTION_TO_VIEW: Record<NextBestStep["action"], View> = {
  support: "support",
  checkin: "checkin",
  walkplan: "walkplan",
  habits: "habits",
  assignments: "assignments",
} as const;

const handleResetApp = () => {
  clearAllData();
  router.replace("/?view=setup");
};

const handleLoadDemoProfile = (key: keyof typeof DEMO_PROFILES) => {
  const preset = DEMO_PROFILES[key];
  if (!preset) return;

  clearAllData();

  const newProfile: Profile = {
    id: `profile-${Date.now()}`,
    displayName: preset.displayName,
    context: preset.context,
    role: preset.role,
    accessTier: preset.accessTier,
    startLevel: preset.startLevel,
    createdAt: new Date().toISOString(),
  };

  saveProfile(newProfile);
  window.location.href = "/?view=dashboard";
};

// ================================
// HYDRATE
// ================================
useEffect(() => {
  const loadedProfile = loadProfile();
  const loadedCheckIns = loadCheckIns();

  let loadedHabits = loadHabits();
  let loadedWalkPlan = loadWalkPlan();
  let loadedMilestones = loadMilestones();
  let loadedAssignments = loadAssignments();

  const loadedInbox = loadShepherdInbox();

  if (!loadedHabits.length) {
    loadedHabits = seedHabits();
    saveHabits(loadedHabits);
  }

  if (!loadedWalkPlan.length) {
    loadedWalkPlan = seedWalkPlan();
    saveWalkPlan(loadedWalkPlan);
  }

  if (!loadedMilestones.length) {
    loadedMilestones = seedMilestones();
    saveMilestones(loadedMilestones);
  }

  // Ensure today's assignment exists once we have a profile + at least one check-in
  if (loadedProfile && loadedCheckIns.length) {
    const updated = ensureTodaysAssignment(
      loadedProfile,
      loadedCheckIns[0],
      loadedAssignments
    );

    if (updated.length !== loadedAssignments.length) {
      loadedAssignments = updated;
      saveAssignments(updated);
    }
  }

  setProfileState(loadedProfile);
  setCheckInsState(loadedCheckIns);
  setHabitsState(loadedHabits);
  setWalkPlanState(loadedWalkPlan);
  setMilestonesState(loadedMilestones);
  setAssignmentsState(loadedAssignments);
  setShepherdInbox(loadedInbox);

  // Respect URL view if present, otherwise default based on profile
  const urlView = (new URLSearchParams(window.location.search).get("view") ||
    "") as View;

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
  else setView(loadedProfile ? "dashboard" : "setup");

  setHydrated(true);
}, []);

// URL -> view sync
useEffect(() => {
  if (!hydrated) return;

  const v = searchParams.get("view") as View | null;
  if (!v || v === view) return;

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

  if (allowed.includes(v)) setView(v);
}, [hydrated, searchParams, view]);

// Derived recompute
useEffect(() => {
  if (!hydrated) return;

  if (!checkIns.length) {
    setIntelligence(null);
    setGateMetrics(null);
    setGateStatus(null);
    return;
  }

  const intel = buildFormationIntelligence(checkIns, habits);
  setIntelligence(intel);

  const metrics = calculateGateMetrics(checkIns);
  setGateMetrics(metrics);

  const status = calculateGateStatus(assignments, habits, walkPlan, metrics);
  setGateStatus(status);
}, [hydrated, checkIns, habits, assignments, walkPlan]);

// Shepherd alert upsert
useEffect(() => {
  if (!profile || !intelligence || !checkIns.length) return;

  const latest = checkIns[0];

  const alert: ShepherdAlert | null = buildShepherdSignal({
    burnout: "low",
    trend: "stable",
    volatility: "stable",
    condition: latest.condition,
    subjectId: profile.id,
    subjectName: profile.displayName,
  });

  if (!alert) return;

  if (alert.level === "amber" || alert.level === "red") {
    pushLeaderAlert(alert);
  }

  setShepherdInbox((prev) => {
    const next = applyAutoFollowUp(upsertInboxFromAlert(prev, alert));
    saveShepherdInbox(next);
    return next;
  });
}, [profile?.id, intelligence?.stage, checkIns?.[0]?.id]);

// Assign shepherd demo (keeps inbox assigned)
useEffect(() => {
  if (!hydrated) return;
  setShepherdInbox((prev) => {
    const updated = assignShepherd(prev, SHEPHERD_TEAM);
    saveShepherdInbox(updated);
    return updated;
  });
}, [hydrated]);

// Ensure assignment exists when profile + check-ins exist
useEffect(() => {
  if (!profile || !checkIns.length) return;

  setAssignmentsState((prev) => {
    const updated = ensureTodaysAssignment(profile, checkIns[0], prev);
    if (updated.length !== prev.length) saveAssignments(updated);
    return updated;
  });
}, [profile?.id, checkIns.length]);

// ================================
  // ACTIONS
  // ================================
  const handleSetupSubmit = () => {
    if (!displayName.trim()) return;

    const code = accessCode.trim().toUpperCase();
    let accessTier: Profile["accessTier"] = "standard";
    if (code === "FAMILY") accessTier = "family";
    else if (code === "LEADER") accessTier = "leader";
    else if (code === "90DAYS") accessTier = "verified90";

    const newProfile: Profile = {
      id: `profile-${Date.now()}`,
      displayName: displayName.trim(),
      context,
      role,
      accessTier,
      startLevel: accessTier === "verified90" ? 2 : 1,
      createdAt: new Date().toISOString(),
    };

    saveProfile(newProfile);
    setProfileState(newProfile);
    handleNavigate("dashboard");
  };

  const handleCheckInSubmit = () => {
    if (!profile) return;

    const createdAt = new Date().toISOString();
    const id = `checkin-${Date.now()}`;

    const todays = getTodaysAssignment(assignments);
    const condition = determineConditionV2(identityStability, distress, isolation);
    const troikaScores = calculateTroikaScores(identityStability, distress, isolation);

    // Minimal nextBestStep label (your domain can replace later)
    const nextBestStep: NextBestStep = {
      label: "Continue",
      action: "dashboard",
      priority: "low",
      reason: "Proceed to dashboard.",
    } as any;

    const ci: CheckIn = {
      id,
      createdAt,
      identityStability,
      distress,
      isolation,
      note: note?.trim() || undefined,
      condition,
      troikaScores,
      nextBestStep: nextBestStep as any,
    };

    const nextCheckIns = [ci, ...checkIns];
    setCheckInsState(nextCheckIns);
    saveCheckIns(nextCheckIns);

    // ensure assignment exists
    const updatedAssignments = ensureTodaysAssignment(profile, ci, assignments);
    if (updatedAssignments.length !== assignments.length) {
      setAssignmentsState(updatedAssignments);
      saveAssignments(updatedAssignments);
    }

    setNote("");
    handleNavigate("dashboard");
  };

  const handleToggleHabit = (habitId: string) => {
    const habit = habits.find((h) => h.id === habitId);
    if (!habit) return;

    const already = isHabitCompletedToday(habit);
    if (already) {
      const updated = habits.map((h) => (h.id === habitId ? toggleHabitCompletion(h) : h));
      setHabitsState(updated);
      saveHabits(updated);
      return;
    }

    setHabitNoteModal({ habitId, note: "" });
  };

  const handleConfirmHabitToggle = () => {
    if (!habitNoteModal) return;
    const { habitId, note } = habitNoteModal;

    const updated = habits.map((h) => (h.id === habitId ? toggleHabitCompletion(h, note?.trim() || undefined) : h));
    setHabitsState(updated);
    saveHabits(updated);
    setHabitNoteModal(null);
  };

  const handleToggleTask = (taskId: string) => {
    const task = walkPlan.find((t) => t.id === taskId);
    if (!task) return;

    if (task.completed) {
      const updated = walkPlan.map((t) =>
        t.id === taskId ? { ...t, completed: false, completedDate: undefined, note: undefined } : t
      );
      setWalkPlanState(updated);
      saveWalkPlan(updated);
      return;
    }

    setTaskNoteModal({ taskId, note: "" });
  };

  const handleConfirmTaskToggle = () => {
    if (!taskNoteModal) return;

    const { taskId, note } = taskNoteModal;
    const now = new Date().toISOString();

    const updated = walkPlan.map((t) =>
      t.id === taskId ? { ...t, completed: true, completedDate: now, note: note?.trim() || undefined } : t
    );

    setWalkPlanState(updated);
    saveWalkPlan(updated);
    setTaskNoteModal(null);
  };

  const handleCompleteAssignment = () => {
    const todays = getTodaysAssignment(assignments);
    if (!todays) return;

    const now = new Date().toISOString();

    const updated = assignments.map((a) =>
      a.id === todays.id
        ? {
            ...a,
            completed: true,
            completedAt: now,
            userResponse: assignmentResponse?.trim() || undefined,
          }
        : a
    );

    setAssignmentsState(updated);
    saveAssignments(updated);
    setAssignmentResponse("");
    handleNavigate("dashboard");
  };

  // ================================
  // DERIVED
  // ================================
  const latestCheckIn = checkIns[0] || null;
  const todaysAssignment = getTodaysAssignment(assignments);

  const nextView = latestCheckIn
    ? routeFromFormation({
        condition: latestCheckIn.condition,
        todaysAssignment,
        intelligence,
        gateStatus,
      })
    : null;

  const habitsCompletedToday = habits.filter((h) => isHabitCompletedToday(h)).length;
  const walkPlanCompleted = walkPlan.filter((t) => t.completed).length;
  const achievedMilestone = milestones.find((m) => m.achieved);

  const currentLevelAllowed =
    profile && gateStatus ? getCurrentLevelAllowed(profile, gateStatus) : 1;

  // ================================
  // LOADING (optional, but safe)
  // ================================
  if (!hydrated) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="flex justify-center mb-4">
            <img
              src={LOGO}
              alt="Troika Ministries Logo"
              className="h-14 w-auto object-contain"
            />
          </div>
          <p className="mt-4 text-gray-600">Loading TaMOS...</p>
        </div>
      </main>
    );
  }

  // ========================================================================
  // SETUP VIEW
  // ========================================================================
  if (view === "setup") {
    return (
      <main className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
        <div className="max-w-2xl mx-auto px-4 py-12">
          <div className="text-center mb-8">
            <div className="flex justify-center mb-6">
              <img
                src={LOGO}
                alt="Troika Ministries Logo"
                className="h-14 w-auto object-contain"
              />
            </div>
            <h1 className="text-4xl font-bold text-gray-900 mb-2">
              Welcome to TaMOS
            </h1>
            <p className="text-lg text-gray-600">
              Your identity-first discipleship companion
            </p>
            <p className="text-sm text-gray-500 mt-2">
              Powered by Formation Intelligence v2.2
            </p>
          </div>

          <div className="bg-white rounded-lg shadow-lg p-8 space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Display Name *
              </label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Enter your name"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Context
              </label>
              <select
                value={context}
                onChange={(e) =>
                  setContext(e.target.value as Profile["context"])
                }
                className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="personal">Personal</option>
                <option value="ministry">Ministry</option>
                <option value="marketplace">Marketplace</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Role
              </label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as Profile["role"])}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="individual">Individual</option>
                <option value="coach">Coach</option>
                <option value="leader">Leader</option>
                <option value="pastor">Pastor</option>
                <option value="staff">Staff</option>
                <option value="marketplace">Marketplace</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Access Code (Optional)
              </label>
              <input
                type="text"
                value={accessCode}
                onChange={(e) => setAccessCode(e.target.value)}
                placeholder="FAMILY, LEADER, or 90DAYS"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <p className="mt-1 text-xs text-gray-500">
                Enter FAMILY, LEADER, or 90DAYS for elevated access
              </p>
            </div>

            <button
              onClick={handleSetupSubmit}
              disabled={!displayName.trim()}
              className="w-full bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
            >
              Begin Journey
            </button>

            <div className="pt-4 border-t border-gray-200">
              <div className="text-sm font-semibold text-gray-700 mb-2">
                Load Demo Profile
              </div>
              <div className="grid grid-cols-2 gap-2">
                {Object.keys(DEMO_PROFILES).map((k) => (
                  <button
                    key={k}
                    onClick={() => handleLoadDemoProfile(k)}
                    className="border border-gray-300 rounded-lg px-3 py-2 text-sm hover:bg-gray-50"
                  >
                    {DEMO_PROFILES[k].displayName}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>
    );
  }

  // ========================================================================
  // DASHBOARD VIEW
  // ========================================================================
  if (view === "dashboard") {
    return (
      <main className="min-h-screen bg-gray-50">
        <AppHeader profile={profile} />
        {latestCheckIn && (
          <MiniFormationHeader
            intelligence={intelligence}
            onGo={handleNavigate}
            nextView={nextView ?? "dashboard"}
          />
        )}
        <TopNav currentView={view} onNavigate={handleNavigate} />

        <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
          <MilestoneBanner milestone={achievedMilestone} />
          <MilestoneCelebration milestone={achievedMilestone} />

          {!latestCheckIn ? (
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-2">
                Start your formation loop
              </h2>
              <p className="text-gray-600 mb-4">
                Complete your first check-in to unlock your next steps.
              </p>
              <button
                onClick={() => handleNavigate("checkin")}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-700"
              >
                Go to Check-in
              </button>
            </div>
          ) : (
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="text-sm text-gray-500">Latest Check-in</div>
                  <div className="text-2xl font-bold text-gray-900">
                    Stability: {latestCheckIn.identityStability}/10
                  </div>
                  <div className="text-sm text-gray-600 mt-1">
                    {formatDate(latestCheckIn.createdAt)} • Condition:{" "}
                    <span className="font-semibold">{latestCheckIn.condition}</span>
                  </div>
                </div>

                <button
                  onClick={() => handleNavigate(nextView ?? "dashboard")}
                  className="px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 transition"
                >
                  Go Next
                </button>
              </div>

              {todaysAssignment && !todaysAssignment.completed && (
                <div className="mt-4 border-t border-gray-200 pt-4">
                  <div className="text-sm font-semibold text-gray-900">
                    Today’s Assignment
                  </div>
                  <div className="text-sm text-gray-700 mt-1">
                    {todaysAssignment.title}
                  </div>
                  <button
                    onClick={() => handleNavigate("assignments")}
                    className="mt-3 border border-gray-300 rounded-lg px-4 py-2 text-sm hover:bg-gray-50"
                  >
                    Open Assignment
                  </button>
                </div>
              )}
            </div>
          )}

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-white p-4 rounded-lg shadow">
              <div className="text-sm text-gray-600">Habits Today</div>
              <div className="text-3xl font-bold text-blue-600">
                {habitsCompletedToday}
              </div>
            </div>

            <div className="bg-white p-4 rounded-lg shadow">
              <div className="text-sm text-gray-600">Walk Plan</div>
              <div className="text-3xl font-bold text-green-600">
                {walkPlanCompleted}
              </div>
            </div>

            <div className="bg-white p-4 rounded-lg shadow">
              <div className="text-sm text-gray-600">Current Level</div>
              <div className="text-3xl font-bold text-purple-600">
                {currentLevelAllowed}
              </div>
            </div>

            <div className="bg-white p-4 rounded-lg shadow">
              <div className="text-sm text-gray-600">Milestone</div>
              <div className="text-xl font-bold text-orange-600">
                {achievedMilestone ? "✓ Achieved" : "In Progress"}
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-4 flex items-center justify-between">
            <div className="text-sm text-gray-700">
              Need a fresh start?{" "}
              <span className="text-gray-500">This resets local demo data.</span>
            </div>
            <button
              onClick={handleResetApp}
              className="px-4 py-2 rounded-lg border border-gray-300 hover:bg-gray-50 text-sm"
            >
              Reset
            </button>
          </div>
        </div>
      </main>
    );
  }

// ========================================================================
// CHECK-IN VIEW
// ========================================================================
if (view === "checkin") {
  const isCrisis =
    determineConditionV2(identityStability, distress, isolation) === "crisis";

  return (
    <main className="min-h-screen bg-gray-50">
      <AppHeader profile={profile} />
      <TopNav currentView={view} onNavigate={handleNavigate} />

      <div className="max-w-2xl mx-auto px-4 py-8 space-y-4">
        <div className="bg-white rounded-lg shadow p-6 space-y-4">
          <h2 className="text-xl font-bold text-gray-900">Check-in</h2>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Identity Stability (0–10)
            </label>

            <input
              type="range"
              min={0}
              max={10}
              value={identityStability}
              onChange={(e) => setIdentityStability(Number(e.target.value))}
              className="w-full"
            />

            <div className="text-sm text-gray-700 mt-1">
              Current: <strong>{identityStability}</strong>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Distress
              </label>

              <select
                value={distress}
                onChange={(e) => setDistress(e.target.value as Distress)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-white"
              >
                <option value="none">None</option>
                <option value="mild">Mild</option>
                <option value="moderate">Moderate</option>
                <option value="severe">Severe</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Isolation
              </label>

              <select
                value={isolation}
                onChange={(e) => setIsolation(e.target.value as Isolation)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-white"
              >
                <option value="no">No</option>
                <option value="maybe">Maybe</option>
                <option value="yes">Yes</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Note (optional)
            </label>

            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={4}
              placeholder="What’s happening right now?"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg"
            />
          </div>

          {isCrisis && (
            <div className="bg-red-50 border-2 border-red-200 rounded-lg p-4">
              <div className="font-semibold text-red-900 mb-1">
                You marked high-risk signals.
              </div>

              <div className="text-sm text-red-800">
                If you are in immediate danger, call 988 (U.S.) or your local
                emergency services.
              </div>

              <button
                onClick={() => handleNavigate("support")}
                className="mt-3 bg-red-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-red-700"
              >
                Go to Support
              </button>
            </div>
          )}

          <button
            onClick={handleCheckInSubmit}
            className="w-full bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 transition"
          >
            Submit Check-in
          </button>
        </div>

        <button
          onClick={() => handleNavigate("dashboard")}
          className="w-full border border-gray-300 rounded-lg py-3 text-sm hover:bg-gray-50"
        >
          Back to Dashboard
        </button>
      </div>
    </main>
  );
}
  // ========================================================================
  // ASSIGNMENTS VIEW
  // ========================================================================
  if (view === "assignments") {
    const todays = getTodaysAssignment(assignments);

    return (
      <main className="min-h-screen bg-gray-50">
        <AppHeader profile={profile} />
        <MiniFormationHeader
          intelligence={intelligence}
          onGo={handleNavigate}
          nextView={nextView ?? "dashboard"}
        />
        <TopNav currentView={view} onNavigate={handleNavigate} />

        <div className="max-w-2xl mx-auto px-4 py-8 space-y-4">
          <div className="bg-white rounded-lg shadow p-6 space-y-4">
            <h2 className="text-xl font-bold text-gray-900">
              Today’s Assignment
            </h2>

            {!todays ? (
              <div className="text-gray-600">
                No assignment found for today yet.
              </div>
            ) : (
              <>
                <div className="text-sm text-gray-500">
                  Date: {todayKey()} • Gate:{" "}
                  <span className="font-semibold">{todays.gate}</span>
                </div>

                <div>
                  <div className="text-lg font-semibold text-gray-900">
                    {todays.title}
                  </div>
                  <div className="text-sm text-gray-700 mt-1">
                    {todays.description}
                  </div>
                </div>

                <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                  <div className="text-xs text-gray-500 mb-1">
                    Scripture Anchor
                  </div>
                  <div className="text-sm font-semibold text-gray-900">
                    {todays.scriptureRef}
                  </div>
                </div>

                {todays.completed ? (
                  <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                    <div className="font-semibold text-green-900">
                      Completed
                    </div>
                    <div className="text-sm text-green-800">
                      {todays.completedAt ? formatDate(todays.completedAt) : ""}
                    </div>
                    {todays.userResponse && (
                      <div className="text-sm text-green-800 mt-2">
                        <span className="font-semibold">Your note:</span>{" "}
                        {todays.userResponse}
                      </div>
                    )}
                  </div>
                ) : (
                  <>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Response (optional)
                      </label>
                      <textarea
                        value={assignmentResponse}
                        onChange={(e) => setAssignmentResponse(e.target.value)}
                        rows={4}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                        placeholder="What did you do? What did you notice?"
                      />
                    </div>

                    <button
                      onClick={handleCompleteAssignment}
                      className="w-full bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 transition"
                    >
                      Mark Assignment Complete
                    </button>
                  </>
                )}
              </>
            )}
          </div>
        </div>
      </main>
    );
  }

  // ========================================================================
  // HABITS VIEW
  // ========================================================================
  if (view === "habits") {
    const completedToday = habits.filter((h) => isHabitCompletedToday(h)).length;

    return (
      <main className="min-h-screen bg-gray-50">
        <AppHeader profile={profile} />
        <MiniFormationHeader
          intelligence={intelligence}
          onGo={handleNavigate}
          nextView={nextView ?? "dashboard"}
        />
        <TopNav currentView={view} onNavigate={handleNavigate} />

        <div className="max-w-3xl mx-auto px-4 py-8 space-y-4">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-gray-900">Habits</h2>
                <p className="text-sm text-gray-600">
                  Consistent micro-obedience compounds into stability.
                </p>
              </div>

              <div className="text-sm text-gray-700">
                <span className="font-semibold">{completedToday}</span>/
                {habits.length} completed today
              </div>
            </div>

            <div className="mt-6 space-y-3">
              {habits.map((h) => {
                const done = isHabitCompletedToday(h);
                return (
                  <div
                    key={h.id}
                    className="border border-gray-200 rounded-lg p-4 flex items-start justify-between gap-3"
                  >
                    <div>
                      <div className="font-semibold text-gray-900">
                        {h.title}
                      </div>
                      <div className="text-xs text-gray-500 mt-1">
                        {h.duration} • Streak: {h.streak}
                      </div>

                      {done && h.completions?.[0]?.note && (
                        <div className="text-xs text-gray-600 mt-2">
                          Today: {h.completions[0].note}
                        </div>
                      )}
                    </div>

                    <button
                      onClick={() => handleToggleHabit(h.id)}
                      className={`px-4 py-2 rounded-lg text-sm font-medium border ${
                        done
                          ? "bg-green-600 text-white border-green-700"
                          : "bg-white text-gray-700 border-gray-300 hover:bg-gray-50"
                      }`}
                    >
                      {done ? "Done" : "Mark Done"}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {habitNoteModal && (
            <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4">
              <div className="bg-white rounded-lg shadow-xl w-full max-w-md p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-2">
                  Add a quick note (optional)
                </h3>

                <textarea
                  value={habitNoteModal.note}
                  onChange={(e) =>
                    setHabitNoteModal({
                      ...habitNoteModal,
                      note: e.target.value,
                    })
                  }
                  rows={4}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  placeholder="What did you do for this habit?"
                />

                <div className="mt-4 flex gap-2">
                  <button
                    onClick={() => setHabitNoteModal(null)}
                    className="flex-1 border border-gray-300 rounded-lg py-2 text-sm hover:bg-gray-50"
                  >
                    Cancel
                  </button>

                  <button
                    onClick={handleConfirmHabitToggle}
                    className="flex-1 bg-blue-600 text-white rounded-lg py-2 text-sm hover:bg-blue-700"
                  >
                    Save
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    );
  }

  // ========================================================================
  // WALK PLAN VIEW
  // ========================================================================
  if (view === "walkplan") {
    const grouped: Record<WalkPlanCategory, WalkPlanTask[]> = {
      identity: [],
      repair: [],
      boundary: [],
      support: [],
    };

    walkPlan.forEach((t) => grouped[t.category].push(t));

    const categoryLabel: Record<WalkPlanCategory, string> = {
      identity: "Identity",
      repair: "Repair",
      boundary: "Boundaries",
      support: "Support",
    };

    return (
      <main className="min-h-screen bg-gray-50">
        <AppHeader profile={profile} />
        <MiniFormationHeader
          intelligence={intelligence}
          onGo={handleNavigate}
          nextView={nextView ?? "dashboard"}
        />
        <TopNav currentView={view} onNavigate={handleNavigate} />

        <div className="max-w-3xl mx-auto px-4 py-8 space-y-4">
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-2">Walk Plan</h2>
            <p className="text-gray-600 text-sm mb-4">
              Small steps that keep your formation aligned.
            </p>

            <div className="space-y-6">
              {(Object.keys(grouped) as WalkPlanCategory[]).map((cat) => {
                const completed = grouped[cat].filter((t) => t.completed).length;

                return (
                  <div key={cat}>
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-semibold text-gray-900">
                        {categoryLabel[cat]}
                      </h3>

                      <span
                        className={`text-xs px-2 py-1 rounded ${getCategoryColor(
                          cat
                        )}`}
                      >
                        {completed}/{grouped[cat].length} complete
                      </span>
                    </div>

                    <div className="space-y-2">
                      {grouped[cat].map((t) => (
                        <div
                          key={t.id}
                          className="border border-gray-200 rounded-lg p-4 flex items-start justify-between gap-3"
                        >
                          <div>
                            <div className="font-medium text-gray-900">
                              {t.title}
                            </div>

                            {t.completed && (
                              <div className="text-xs text-gray-600 mt-1">
                                Completed{" "}
                                {t.completedDate
                                  ? formatDate(t.completedDate)
                                  : ""}
                                {t.note ? ` • ${t.note}` : ""}
                              </div>
                            )}
                          </div>

                          <button
                            onClick={() => handleToggleTask(t.id)}
                            className={`px-4 py-2 rounded-lg text-sm font-medium border ${
                              t.completed
                                ? "bg-green-600 text-white border-green-700"
                                : "bg-white text-gray-700 border-gray-300 hover:bg-gray-50"
                            }`}
                          >
                            {t.completed ? "Done" : "Mark Done"}
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {taskNoteModal && (
            <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4">
              <div className="bg-white rounded-lg shadow-xl w-full max-w-md p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-2">
                  Add a quick note (optional)
                </h3>

                <textarea
                  value={taskNoteModal.note}
                  onChange={(e) =>
                    setTaskNoteModal({
                      ...taskNoteModal,
                      note: e.target.value,
                    })
                  }
                  rows={4}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  placeholder="What did you do for this step?"
                />

                <div className="mt-4 flex gap-2">
                  <button
                    onClick={() => setTaskNoteModal(null)}
                    className="flex-1 border border-gray-300 rounded-lg py-2 text-sm hover:bg-gray-50"
                  >
                    Cancel
                  </button>

                  <button
                    onClick={handleConfirmTaskToggle}
                    className="flex-1 bg-blue-600 text-white rounded-lg py-2 text-sm hover:bg-blue-700"
                  >
                    Save
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    );
  }

  // ========================================================================
  // LEADER VIEW
  // ========================================================================
  if (view === "leader") {
    return (
      <main className="min-h-screen bg-gray-50">
        <AppHeader profile={profile} />
        <MiniFormationHeader
          intelligence={intelligence}
          onGo={handleNavigate}
          nextView={nextView ?? "dashboard"}
        />
        <TopNav currentView={view} onNavigate={handleNavigate} />

        <div className="max-w-6xl mx-auto px-4 py-8">
          <ShepherdDashboard
            profile={profile}
            inbox={shepherdInbox}
            onNavigate={handleNavigate}
          />
        </div>
      </main>
    );
  }

  // ========================================================================
  // SUPPORT VIEW
  // ========================================================================
  if (view === "support") {
    return (
      <main className="min-h-screen bg-gray-50">
        <AppHeader profile={profile} />
        <MiniFormationHeader
          intelligence={intelligence}
          onGo={handleNavigate}
          nextView={nextView ?? "dashboard"}
        />
        <TopNav currentView={view} onNavigate={handleNavigate} />

        <div className="max-w-2xl mx-auto px-4 py-8 space-y-4">
          <div className="bg-red-50 border-2 border-red-200 rounded-lg p-6">
            <h2 className="text-2xl font-bold text-red-900 mb-2">
              Immediate Support
            </h2>

            <p className="text-red-800 mb-4">
              If you are in immediate danger, call 988 (U.S. Suicide & Crisis
              Lifeline) or your local emergency services.
            </p>

            <p className="text-red-800">Do not isolate. Reach out now.</p>
          </div>

          <div className="bg-white rounded-lg shadow p-6 space-y-3">
            <h3 className="text-lg font-bold text-gray-900">Quick Actions</h3>

            <a
              href="tel:988"
              className="block w-full text-center bg-red-600 text-white py-3 rounded-lg font-medium hover:bg-red-700 transition-colors"
            >
              Call 988
            </a>

            <button
              onClick={() => handleNavigate("checkin")}
              className="w-full border-2 border-gray-300 text-gray-700 py-3 rounded-lg font-medium hover:bg-gray-50 transition-colors"
            >
              Go to Check-in
            </button>

            <button
              onClick={() => handleNavigate("dashboard")}
              className="w-full border-2 border-gray-300 text-gray-700 py-3 rounded-lg font-medium hover:bg-gray-50 transition-colors"
            >
              Back to Dashboard
            </button>
          </div>
        </div>
      </main>
    );
  }

  // ========================================================================
  // PROFILE VIEW
  // ========================================================================
  if (view === "profile") {
    return (
      <main className="min-h-screen bg-gray-50">
        <AppHeader profile={profile} />
        <MiniFormationHeader
          intelligence={intelligence}
          onGo={handleNavigate}
          nextView={nextView ?? "dashboard"}
        />
        <TopNav currentView={view} onNavigate={handleNavigate} />

        <div className="max-w-2xl mx-auto px-4 py-8 space-y-4">
          <div className="bg-white rounded-lg shadow p-6 space-y-3">
            <h2 className="text-xl font-bold text-gray-900">Profile</h2>

            {profile ? (
              <>
                <div className="text-sm text-gray-700">
                  <strong>Name:</strong> {profile.displayName}
                </div>

                <div className="text-sm text-gray-700">
                  <strong>Context:</strong> {profile.context}
                </div>

                <div className="text-sm text-gray-700">
                  <strong>Role:</strong> {profile.role}
                </div>

                <div className="text-sm text-gray-700">
                  <strong>Access:</strong> {profile.accessTier}
                </div>

                <div className="text-sm text-gray-700">
                  <strong>Created:</strong> {formatDate(profile.createdAt)}
                </div>

                <div className="pt-4 border-t border-gray-200 flex gap-2">
                  <button
                    onClick={handleResetApp}
                    className="flex-1 border border-gray-300 rounded-lg py-2 text-sm hover:bg-gray-50"
                  >
                    Reset App Data
                  </button>

                  <button
                    onClick={() => handleNavigate("dashboard")}
                    className="flex-1 bg-blue-600 text-white rounded-lg py-2 text-sm hover:bg-blue-700"
                  >
                    Back
                  </button>
                </div>
              </>
            ) : (
              <div className="text-gray-600">No profile found.</div>
            )}
          </div>
        </div>
      </main>
    );
  }

  // ========================================================================
  // FALLBACK
  // ========================================================================
  return (
    <main className="min-h-screen bg-gray-50">
      <AppHeader profile={profile} />
      <MiniFormationHeader
        intelligence={intelligence}
        onGo={handleNavigate}
        nextView={nextView ?? "dashboard"}
      />
      <TopNav currentView={view} onNavigate={handleNavigate} />

      <div className="max-w-2xl mx-auto px-4 py-10">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="font-semibold text-gray-900">Unknown view</div>

          <button
            onClick={() => handleNavigate("dashboard")}
            className="mt-4 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-700"
          >
            Go to Dashboard
          </button>
        </div>
      </div>
    </main>
  );
}