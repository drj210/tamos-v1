// /app/lib/types.ts
// Canonical domain type registry

// ============================================================
// CORE PROFILE
// ============================================================

export type Profile = {
  id: string;
  displayName: string;
  context: "personal" | "ministry" | "marketplace";
  role: "individual" | "coach" | "leader" | "pastor" | "staff" | "marketplace";
  accessTier: "standard" | "family" | "leader" | "verified90";
  startLevel: 1 | 2;
  createdAt: string;
};

// ============================================================
// CHECK-IN DOMAIN
// ============================================================

export type Distress = "none" | "mild" | "moderate" | "severe";
export type Isolation = "no" | "maybe" | "yes";

export type FormationCondition =
  | "crisis"
  | "distressed"
  | "drifting"
  | "stable";

export type TroikaScores = {
  attitude: number;
  behavior: number;
  character: number;
  overall: number;
};

export type NextBestStepAction =
  | "support"
  | "checkin"
  | "walkplan"
  | "habits"
  | "assignments";

export type NextBestStepPriority = "critical" | "high" | "medium" | "low";

export type NextBestStep = {
  label: string;
  action: NextBestStepAction;
  priority: NextBestStepPriority;
  reason: string;
};

export type CheckIn = {
  id: string;
  createdAt: string;
  identityStability: number;
  distress: Distress;
  isolation: Isolation;
  condition: FormationCondition;
  note?: string;
  troikaScores: TroikaScores;
  nextBestStep: NextBestStep;
};

// ============================================================
// FORMATION INTELLIGENCE
// ============================================================

export type FormationStage =
  | "crisis-stabilization"
  | "acute-stabilization"
  | "re-alignment"
  | "strengthening";

export type BurnoutRisk = "low" | "medium" | "high";

export type IdentityTrajectoryTrend =
  | "improving"
  | "stable"
  | "declining"
  | "insufficient-data";

export type IdentityTrajectory = {
  sevenDayAverage: number;
  fourteenDayAverage: number;
  sevenDaySlope: number | "n/a";
  fourteenDaySlope: number | "n/a";
  trend: IdentityTrajectoryTrend;
};

export type EmotionalVolatilityPattern =
  | "stable"
  | "fluctuating"
  | "erratic";

export type EmotionalVolatility = {
  variance: number;
  isVolatile: boolean;
  pattern: EmotionalVolatilityPattern;
};

export type BurnoutAnalysis = {
  risk: BurnoutRisk;
  riskScore: number;
  displayRiskScore: number;
  distressWeight: number;
  isolationWeight: number;
  stabilityWeight: number;
};

export type ProgressionGate = {
  stableDays: number;
  decliningDistress: boolean;
  habitConsistency: number;
  gateOpen: boolean;
};

export type FormationIntelligence = {
  trajectory: IdentityTrajectory;
  volatility: EmotionalVolatility;
  burnout: BurnoutAnalysis;
  stage: FormationStage;
  stageDescription: string;
  readyForLevel2: boolean;
  progressionGate: ProgressionGate;
};

// ============================================================
// COMMUNITY SIGNALS
// ============================================================

export type AlertLevel = "green" | "yellow" | "amber" | "red";

export type CommunitySignals = {
  memberCount: number;
  avgStability7: number;
  crisisRate7: number;
  distressedRate7: number;
  isolationRate7: number;
  level: AlertLevel;
};

export type CommunityLevel = AlertLevel;

// ============================================================
// HABITS + WALK PLAN
// ============================================================

export type HabitCompletion = {
  date: string;
  note?: string;
};

export type Habit = {
  id: string;
  title: string;
  duration: string;
  completions: HabitCompletion[];
  streak: number;
};

export type WalkPlanCategory =
  | "identity"
  | "repair"
  | "boundary"
  | "support";

export type WalkPlanTask = {
  id: string;
  title: string;
  category: WalkPlanCategory;
  completed: boolean;
  completedDate?: string;
  note?: string;
};

export type Milestone = {
  id: string;
  title: string;
  description: string;
  achieved: boolean;
  achievedDate?: string;
};

// ============================================================
// ASSIGNMENTS
// ============================================================

export type AssignmentGate =
  | "stability"
  | "habit"
  | "walkplan"
  | "milestone";

export type Assignment = {
  id: string;
  dateKey: string;
  createdAt: string;
  title: string;
  description: string;
  scriptureRef: string;
  gate: AssignmentGate;
  condition: FormationCondition;
  completed: boolean;
  completedAt?: string;
  userResponse?: string;
};

export type GateStatus = {
  assignmentDoneToday: boolean;
  habitsDoneToday: boolean;
  walkPlanDoneAny: boolean;
  stabilityGate: boolean;
};

// ============================================================
// SHEPHERD DOMAIN
// ============================================================

export type ScriptureAnchor = {
  ref: string;
  theme: string;
};

export type ShepherdAlert = {
  id: string;
  createdAt: string;
  level: AlertLevel;
  reasons: string[];
  scripture: ScriptureAnchor[];
  subjectProfileId: string;
  subjectName: string;
  subjectRole?: string;
  subjectContext?: string;
  latestCheckInId?: string;
  latestCheckInAt?: string;
  trajectoryTrend?: string;
  burnoutRisk?: string;
};

export type AlertStatus =
  | "new"
  | "acknowledged"
  | "in_progress"
  | "resolved"
  | "dismissed";

export type ShepherdInboxItem = {
  id: string;
  createdAt: string;
  updatedAt: string;
  alert: ShepherdAlert;
  status: AlertStatus;
  assignedTo?: string;
  notes?: string;
  followUpAt?: string;
  lastTouchedBy?: string;
  resolvedAt?: string;
};

// ============================================================
// MISC
// ============================================================

export type GateMetrics = {
  stableDays7: number;
  crisisDays7: number;
  distressFrequency7: number;
  isolationFrequency7: number;
  stabilityAvg7: number;
  slope7: number;
};

export type View =
  | "setup"
  | "dashboard"
  | "checkin"
  | "walkplan"
  | "habits"
  | "support"
  | "profile"
  | "assignments"
  | "leader";

export type DemoProfilePreset = {
  displayName: string;
  context: Profile["context"];
  role: Profile["role"];
  accessTier: Profile["accessTier"];
  startLevel: 1 | 2;
};
