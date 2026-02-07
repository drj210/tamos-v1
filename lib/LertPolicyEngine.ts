// AlertPolicyEngine.ts
// Formation-safe, pastorally framed alerting for TaMOS
// Defaults are conservative: protect life, reduce isolation, restore stability.

export type Distress = "none" | "mild" | "moderate" | "severe";
export type Isolation = "no" | "maybe" | "yes";
export type FormationCondition = "crisis" | "distressed" | "drifting" | "stable";
export type BurnoutRisk = "low" | "medium" | "high";
export type FormationStage =
  | "crisis-stabilization"
  | "acute-stabilization"
  | "re-alignment"
  | "strengthening";

export type IdentityTrajectory = {
  sevenDayAverage: number;
  fourteenDayAverage: number;
  sevenDaySlope: number | string;
  fourteenDaySlope: number | string;
  trend: "improving" | "stable" | "declining" | "insufficient-data";
};

export type EmotionalVolatility = {
  variance: number;
  isVolatile: boolean;
  pattern: "stable" | "fluctuating" | "erratic";
};

export type BurnoutAnalysis = {
  risk: BurnoutRisk;
  displayRiskScore: number; // 0..100
};

export type FormationIntelligence = {
  trajectory: IdentityTrajectory;
  volatility: EmotionalVolatility;
  burnout: BurnoutAnalysis;
  stage: FormationStage;
  stageDescription: string;
  readyForLevel2: boolean;
  progressionGate: {
    stableDays: number;
    decliningDistress: boolean;
    habitConsistency: number;
    gateOpen: boolean;
  };
};

export type CheckIn = {
  id: string;
  createdAt: string;
  identityStability: number; // 0..10
  distress: Distress;
  isolation: Isolation;
  condition: FormationCondition;
};

export type Habit = {
  id: string;
  completions: { date: string }[];
  streak: number;
};

export type Assignment = {
  id: string;
  dateKey: string; // YYYY-MM-DD
  completed: boolean;
};

export type GateMetrics = {
  stableDays7: number;
  crisisDays7: number;
  distressFrequency7: number;  // %
  isolationFrequency7: number; // %
  stabilityAvg7: number;
  slope7: number;
};

export type GateStatus = {
  assignmentDoneToday: boolean;
  habitsDoneToday: boolean;
  walkPlanDoneAny: boolean;
  stabilityGate: boolean;
};

export type AlertLevel = "none" | "yellow" | "amber" | "red";

export type ShepherdAlert = {
  level: AlertLevel;
  reasons: string[];
  recommendedActions: {
    title: string;
    steps: string[];
    scriptureAnchors: { ref: string; summary: string }[];
    pastoralTone: "gentle" | "firm-safety" | "urgent";
  };
  metadata: {
    createdAtISO: string;
    confidence: "low" | "medium" | "high";
    signals: string[];
  };
};

// -----------------------------------------------------------------------------
// Biblical defaults (principles driving thresholds)
// - Protect life and safety first (Prov 24:11; Ps 34:18).
// - Do not leave someone alone in suffering (Gal 6:2; Jas 5:16).
// - Restore gently, watchfully (Gal 6:1).
// - Establish stability and daily bread rhythms (Matt 6:34; Lam 3:22–23).
// -----------------------------------------------------------------------------

export type AlertPolicyDefaults = {
  // RED thresholds (immediate shepherd response)
  crisisConditionIsRed: boolean;
  severeDistressIsRed: boolean;

  highBurnoutIsRed: boolean;
  highBurnoutRequiresDecliningTrend: boolean;

  isolationYesConsecutiveDaysForRed: number;

  // AMBER thresholds (same-day response)
  moderateDistressConsecutiveDaysForAmber: number;
  isolationYesConsecutiveDaysForAmber: number;
  erraticVolatilityAndModerateDistressIsAmber: boolean;
  missingCheckInsDaysForAmber: number;

  // YELLOW thresholds (follow-up needed)
  driftingConsecutiveDaysForYellow: number;
  missingCheckInsDaysForYellow: number;
  lowHabitConsistencyForYellow: number; // %
  lowHabitConsistencyWindowDays: number;

  // Confidence shaping
  minDataDaysForHighConfidence: number;
};

export const DEFAULT_ALERT_POLICY: AlertPolicyDefaults = {
  crisisConditionIsRed: true,
  severeDistressIsRed: true,

  highBurnoutIsRed: true,
  highBurnoutRequiresDecliningTrend: true,

  isolationYesConsecutiveDaysForRed: 3,

  moderateDistressConsecutiveDaysForAmber: 2,
  isolationYesConsecutiveDaysForAmber: 2,
  erraticVolatilityAndModerateDistressIsAmber: true,
  missingCheckInsDaysForAmber: 3,

  driftingConsecutiveDaysForYellow: 3,
  missingCheckInsDaysForYellow: 2,
  lowHabitConsistencyForYellow: 30,
  lowHabitConsistencyWindowDays: 7,

  minDataDaysForHighConfidence: 7,
};

// -----------------------------------------------------------------------------
// Helpers
// -----------------------------------------------------------------------------

function todayKeyUTC(): string {
  return new Date().toISOString().split("T")[0];
}

function daysBetweenUTC(aISO: string, bISO: string): number {
  // returns whole days between a and b (a <= b)
  const a = new Date(aISO);
  const b = new Date(bISO);
  const ms = b.getTime() - a.getTime();
  return Math.floor(ms / (1000 * 60 * 60 * 24));
}

function isDecliningTrend(traj?: IdentityTrajectory | null): boolean {
  if (!traj) return false;
  return traj.trend === "declining";
}

function isModerateOrWorse(distress: Distress): boolean {
  return distress === "moderate" || distress === "severe";
}

function lastN<T>(arr: T[], n: number): T[] {
  return arr.slice(0, Math.min(n, arr.length));
}

function countConsecutive<T>(
  items: T[],
  predicate: (t: T) => boolean
): number {
  let count = 0;
  for (const it of items) {
    if (predicate(it)) count++;
    else break;
  }
  return count;
}

function computeHabitConsistencyPercent(habits: Habit[], windowDays: number): number {
  if (habits.length === 0) return 0;
  const today = todayKeyUTC();
  const start = new Date(today);
  start.setDate(start.getDate() - (windowDays - 1));
  const startKey = start.toISOString().split("T")[0];

  const totalPossible = habits.length * windowDays;
  let totalDone = 0;

  // naive: count unique completion dates within window across habits
  for (const h of habits) {
    for (const c of h.completions) {
      if (c.date >= startKey && c.date <= today) totalDone++;
    }
  }

  // Cap: a habit can be done max once per day, but we aren't enforcing that here.
  // Still, it's ok for a "signal". Clamp later.
  const pct = Math.round((totalDone / Math.max(1, totalPossible)) * 100);
  return Math.max(0, Math.min(100, pct));
}

function buildRecommendedActions(level: AlertLevel): ShepherdAlert["recommendedActions"] {
  // Keep scripture anchors short. Avoid proof-texting. Use as pastoral support.
  if (level === "red") {
    return {
      title: "Immediate shepherd response (safety-first)",
      steps: [
        "Contact the person now. Stay calm and present.",
        "Assess safety. If there is immediate danger, escalate to emergency help.",
        "Encourage connection: involve a trusted support person today.",
        "Pray briefly with them if appropriate; keep it simple and stabilizing.",
        "Document the follow-up action in the leader note (date/time).",
      ],
      scriptureAnchors: [
        { ref: "Psalm 34:18", summary: "God is near to the brokenhearted." },
        { ref: "Proverbs 24:11", summary: "Do not withhold help from those in danger." },
        { ref: "Galatians 6:2", summary: "Bear one another’s burdens." },
      ],
      pastoralTone: "urgent",
    };
  }

  if (level === "amber") {
    return {
      title: "Same-day follow-up (restore connection + stabilize)",
      steps: [
        "Reach out today with warmth and clarity.",
        "Invite them to name what’s hardest right now (listen first).",
        "Encourage one concrete stabilizing step: sleep, food, prayer, a safe call.",
        "Reduce isolation: help them choose one safe person to contact today.",
        "Schedule a short check-in within 24–48 hours.",
      ],
      scriptureAnchors: [
        { ref: "James 5:16", summary: "Confession and prayer are part of healing." },
        { ref: "Galatians 6:1", summary: "Restore gently, watch yourself." },
        { ref: "Matthew 6:34", summary: "Focus on today; God supplies grace for today." },
      ],
      pastoralTone: "firm-safety",
    };
  }

  if (level === "yellow") {
    return {
      title: "Follow-up (re-engage rhythms + identity anchors)",
      steps: [
        "Send a short encouragement and a simple next step.",
        "Invite a check-in today or tomorrow.",
        "Nudge habits: one small win (10 minutes max).",
        "Confirm they have at least one safe connection.",
      ],
      scriptureAnchors: [
        { ref: "John 15:5", summary: "Abide in Christ for life and fruit." },
        { ref: "Lamentations 3:22–23", summary: "Mercies are new each morning." },
        { ref: "Galatians 6:9", summary: "Do not grow weary in doing good." },
      ],
      pastoralTone: "gentle",
    };
  }

  return {
    title: "No alert",
    steps: ["Continue steady discipleship and normal encouragement."],
    scriptureAnchors: [{ ref: "Philippians 1:6", summary: "God finishes what He starts." }],
    pastoralTone: "gentle",
  };
}

function confidenceFromData(checkIns: CheckIn[], defaults: AlertPolicyDefaults): "low" | "medium" | "high" {
  if (checkIns.length >= defaults.minDataDaysForHighConfidence) return "high";
  if (checkIns.length >= 3) return "medium";
  return "low";
}

// -----------------------------------------------------------------------------
// Main Policy Evaluator
// -----------------------------------------------------------------------------

export function evaluateShepherdAlert(input: {
  checkIns: CheckIn[]; // most recent first
  intelligence: FormationIntelligence | null;
  gateMetrics: GateMetrics | null;
  gateStatus: GateStatus | null;
  habits: Habit[];
  defaults?: AlertPolicyDefaults;
}): ShepherdAlert {
  const defaults = input.defaults ?? DEFAULT_ALERT_POLICY;
  const { checkIns, intelligence, gateMetrics, habits } = input;

  const nowISO = new Date().toISOString();
  const reasons: string[] = [];
  const signals: string[] = [];

  const latest = checkIns[0] || null;

  // Missing data: no check-ins means no shepherd alert (but you can choose amber).
  if (!latest) {
    return {
      level: "none",
      reasons: ["No check-ins available yet."],
      recommendedActions: buildRecommendedActions("none"),
      metadata: { createdAtISO: nowISO, confidence: "low", signals: ["no-data"] },
    };
  }

  // --- compute consecutive patterns ---
  const consecutiveIsolationYes = countConsecutive(checkIns, (c) => c.isolation === "yes");
  const consecutiveModerateDistress = countConsecutive(checkIns, (c) => c.distress === "moderate");
  const consecutiveDrifting = countConsecutive(checkIns, (c) => c.condition === "drifting");

  // --- compute missing check-in days ---
  // If latest is older than today, treat as missing days
  const daysSinceLatest = daysBetweenUTC(latest.createdAt, nowISO); // approx; OK for signal
  // NOTE: this is ISO-based; could drift with timezone. Good enough for alerts.
  const missingDays = Math.max(0, daysSinceLatest);

  // --- compute habit consistency ---
  const habitConsistency = computeHabitConsistencyPercent(habits, defaults.lowHabitConsistencyWindowDays);

  // ---------------------------------------------------------------------------
  // RED rules (immediate)
  // ---------------------------------------------------------------------------

  const trendDeclining = isDecliningTrend(intelligence?.trajectory);

  if (defaults.crisisConditionIsRed && latest.condition === "crisis") {
    reasons.push("Crisis condition reported in latest check-in.");
    signals.push("condition=crisis");
  }

  if (defaults.severeDistressIsRed && latest.distress === "severe") {
    reasons.push("Severe distress reported.");
    signals.push("distress=severe");
  }

  if (defaults.highBurnoutIsRed && intelligence?.burnout?.risk === "high") {
    if (!defaults.highBurnoutRequiresDecliningTrend || trendDeclining) {
      reasons.push("High burnout risk detected with concerning trajectory.");
      signals.push("burnout=high");
      if (trendDeclining) signals.push("trend=declining");
    }
  }

  if (consecutiveIsolationYes >= defaults.isolationYesConsecutiveDaysForRed) {
    reasons.push(`Isolation reported 'yes' for ${consecutiveIsolationYes} consecutive check-ins.`);
    signals.push("isolation=yes-consecutive");
  }

  if (reasons.length > 0) {
    return {
      level: "red",
      reasons,
      recommendedActions: buildRecommendedActions("red"),
      metadata: {
        createdAtISO: nowISO,
        confidence: confidenceFromData(checkIns, defaults),
        signals,
      },
    };
  }

  // ---------------------------------------------------------------------------
  // AMBER rules (same-day)
  // ---------------------------------------------------------------------------

  if (consecutiveModerateDistress >= defaults.moderateDistressConsecutiveDaysForAmber) {
    reasons.push(`Moderate distress reported for ${consecutiveModerateDistress} consecutive check-ins.`);
    signals.push("distress=moderate-consecutive");
  }

  if (consecutiveIsolationYes >= defaults.isolationYesConsecutiveDaysForAmber) {
    reasons.push(`Isolation reported 'yes' for ${consecutiveIsolationYes} consecutive check-ins.`);
    signals.push("isolation=yes-consecutive");
  }

  if (
    defaults.erraticVolatilityAndModerateDistressIsAmber &&
    intelligence?.volatility?.pattern === "erratic" &&
    isModerateOrWorse(latest.distress)
  ) {
    reasons.push("Erratic volatility with elevated distress.");
    signals.push("volatility=erratic");
  }

  if (missingDays >= defaults.missingCheckInsDaysForAmber) {
    reasons.push(`No check-in for ${missingDays} day(s).`);
    signals.push("missing-checkins>=3");
  }

  if (reasons.length > 0) {
    return {
      level: "amber",
      reasons,
      recommendedActions: buildRecommendedActions("amber"),
      metadata: {
        createdAtISO: nowISO,
        confidence: confidenceFromData(checkIns, defaults),
        signals,
      },
    };
  }

  // ---------------------------------------------------------------------------
  // YELLOW rules (follow-up)
  // ---------------------------------------------------------------------------

  const yellowReasons: string[] = [];
  const yellowSignals: string[] = [];

  if (consecutiveDrifting >= defaults.driftingConsecutiveDaysForYellow) {
    yellowReasons.push(`Drifting condition for ${consecutiveDrifting} consecutive check-ins.`);
    yellowSignals.push("condition=drifting-consecutive");
  }

  if (missingDays >= defaults.missingCheckInsDaysForYellow) {
    yellowReasons.push(`No check-in for ${missingDays} day(s).`);
    yellowSignals.push("missing-checkins>=2");
  }

  if (habitConsistency <= defaults.lowHabitConsistencyForYellow) {
    yellowReasons.push(`Low habit consistency (${habitConsistency}%) over last ${defaults.lowHabitConsistencyWindowDays} days.`);
    yellowSignals.push("habits=low-consistency");
  }

  // GateMetrics optional supportive signal (not required)
  if (gateMetrics && gateMetrics.crisisDays7 > 0) {
    yellowReasons.push("Crisis day(s) occurred within the last 7 check-ins.");
    yellowSignals.push("crisisDays7>0");
  }

  if (yellowReasons.length > 0) {
    return {
      level: "yellow",
      reasons: yellowReasons,
      recommendedActions: buildRecommendedActions("yellow"),
      metadata: {
        createdAtISO: nowISO,
        confidence: confidenceFromData(checkIns, defaults),
        signals: yellowSignals,
      },
    };
  }

  // ---------------------------------------------------------------------------
  // NONE
  // ---------------------------------------------------------------------------
  return {
    level: "none",
    reasons: ["No shepherd alert triggers detected."],
    recommendedActions: buildRecommendedActions("none"),
    metadata: {
      createdAtISO: nowISO,
      confidence: confidenceFromData(checkIns, defaults),
      signals: ["steady"],
    },
  };
}