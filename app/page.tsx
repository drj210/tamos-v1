"use client"

import React, { useEffect, useState } from "react"

// ============================================================================
// TYPES
// ============================================================================

type Profile = {
  id: string
  displayName: string
  context: "personal" | "ministry" | "marketplace"
  role: "individual" | "coach" | "leader" | "pastor" | "staff" | "marketplace"
  accessTier: "standard" | "family" | "leader" | "verified90"
  startLevel: 1 | 2
  createdAt: string
}

type Distress = "none" | "mild" | "moderate" | "severe"
type Isolation = "no" | "maybe" | "yes"
type FormationCondition = "crisis" | "distressed" | "drifting" | "stable"
type FormationStage =
  | "crisis-stabilization"
  | "acute-stabilization"
  | "re-alignment"
  | "strengthening"
type BurnoutRisk = "low" | "medium" | "high"

type TroikaScores = {
  attitude: number
  behavior: number
  character: number
  overall: number
}

type NextBestStep = {
  label: string
  action: "support" | "checkin" | "walkplan" | "habits" | "assignments"
  priority: "critical" | "high" | "medium" | "low"
  reason: string
}

type IdentityTrajectory = {
  sevenDayAverage: number
  fourteenDayAverage: number
  sevenDaySlope: number | string
  fourteenDaySlope: number | string
  trend: "improving" | "stable" | "declining" | "insufficient-data"
}

type EmotionalVolatility = {
  variance: number
  isVolatile: boolean
  pattern: "stable" | "fluctuating" | "erratic"
}

type BurnoutAnalysis = {
  risk: BurnoutRisk
  riskScore: number
  displayRiskScore: number
  distressWeight: number
  isolationWeight: number
  stabilityWeight: number
}

type FormationIntelligence = {
  trajectory: IdentityTrajectory
  volatility: EmotionalVolatility
  burnout: BurnoutAnalysis
  stage: FormationStage
  stageDescription: string
  readyForLevel2: boolean
  progressionGate: {
    stableDays: number
    decliningDistress: boolean
    habitConsistency: number
    gateOpen: boolean
  }
}

type CheckIn = {
  id: string
  createdAt: string
  identityStability: number
  distress: Distress
  isolation: Isolation
  note?: string
  condition: FormationCondition
  troikaScores: TroikaScores
  nextBestStep: NextBestStep
}

type HabitCompletion = {
  date: string
  note?: string
}

type Habit = {
  id: string
  title: string
  duration: string
  completions: HabitCompletion[]
  streak: number
}

type WalkPlanCategory = "identity" | "repair" | "boundary" | "support"

type WalkPlanTask = {
  id: string
  title: string
  category: WalkPlanCategory
  completed: boolean
  completedDate?: string
  note?: string
}

type Milestone = {
  id: string
  title: string
  description: string
  achieved: boolean
  achievedDate?: string
}

type Assignment = {
  id: string
  dateKey: string
  createdAt: string
  title: string
  description: string
  scriptureRef: string
  gate: "stability" | "habit" | "walkplan" | "milestone"
  condition: FormationCondition
  completed: boolean
  completedAt?: string
  userResponse?: string
}

type GateStatus = {
  assignmentDoneToday: boolean
  habitsDoneToday: boolean
  walkPlanDoneAny: boolean
  stabilityGate: boolean
}

type GateMetrics = {
  stableDays7: number
  crisisDays7: number
  distressFrequency7: number
  isolationFrequency7: number
  stabilityAvg7: number
  slope7: number
}

type View =
  | "setup"
  | "dashboard"
  | "checkin"
  | "walkplan"
  | "habits"
  | "support"
  | "profile"
  | "assignments"

type DemoProfilePreset = {
  displayName: string
  context: Profile["context"]
  role: Profile["role"]
  accessTier: Profile["accessTier"]
  startLevel: 1 | 2
}

// ============================================================================
// DEMO PROFILES
// ============================================================================

const DEMO_PROFILES: Record<string, DemoProfilePreset> = {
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
}

// ============================================================================
// STORAGE HELPERS
// ============================================================================

const STORAGE_KEYS = {
  profile: "tamos:profile",
  checkins: "tamos:checkins",
  habits: "tamos:habits",
  walkplan: "tamos:walkplan",
  milestones: "tamos:milestones",
  assignments: "tamos:assignments",
}

function loadProfile(): Profile | null {
  if (typeof window === "undefined") return null
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.profile)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

function saveProfile(profile: Profile) {
  localStorage.setItem(STORAGE_KEYS.profile, JSON.stringify(profile))
}

function loadCheckIns(): CheckIn[] {
  if (typeof window === "undefined") return []
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.checkins)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

function saveCheckIns(checkIns: CheckIn[]) {
  localStorage.setItem(STORAGE_KEYS.checkins, JSON.stringify(checkIns))
}

function loadHabits(): Habit[] {
  if (typeof window === "undefined") return []
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.habits)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

function saveHabits(habits: Habit[]) {
  localStorage.setItem(STORAGE_KEYS.habits, JSON.stringify(habits))
}

function loadWalkPlan(): WalkPlanTask[] {
  if (typeof window === "undefined") return []
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.walkplan)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

function saveWalkPlan(walkPlan: WalkPlanTask[]) {
  localStorage.setItem(STORAGE_KEYS.walkplan, JSON.stringify(walkPlan))
}

function loadMilestones(): Milestone[] {
  if (typeof window === "undefined") return []
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.milestones)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

function saveMilestones(milestones: Milestone[]) {
  localStorage.setItem(STORAGE_KEYS.milestones, JSON.stringify(milestones))
}

function loadAssignments(): Assignment[] {
  if (typeof window === "undefined") return []
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.assignments)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

function saveAssignments(assignments: Assignment[]) {
  localStorage.setItem(STORAGE_KEYS.assignments, JSON.stringify(assignments))
}

function clearAllData() {
  localStorage.removeItem(STORAGE_KEYS.profile)
  localStorage.removeItem(STORAGE_KEYS.checkins)
  localStorage.removeItem(STORAGE_KEYS.habits)
  localStorage.removeItem(STORAGE_KEYS.walkplan)
  localStorage.removeItem(STORAGE_KEYS.milestones)
  localStorage.removeItem(STORAGE_KEYS.assignments)
}

function resetDemoData(profilePreset?: DemoProfilePreset) {
  clearAllData()
  if (profilePreset) {
    const newProfile: Profile = {
      id: String(Date.now()),
      displayName: profilePreset.displayName,
      context: profilePreset.context,
      role: profilePreset.role,
      accessTier: profilePreset.accessTier,
      startLevel: profilePreset.startLevel,
      createdAt: new Date().toISOString(),
    }
    saveProfile(newProfile)
  }
  window.location.reload()
}

// ============================================================================
// DATE HELPERS
// ============================================================================

function todayKey(): string {
  return new Date().toISOString().split("T")[0]
}

function getTodaysAssignment(assignments: Assignment[]): Assignment | null {
  const today = todayKey()
  return assignments.find((a) => a.dateKey === today) || null
}

function getTodayDateString(): string {
  return new Date().toISOString().split("T")[0]
}

function formatDate(dateString: string): string {
  const date = new Date(dateString)
  const month = date.toLocaleString("en-US", { month: "short" })
  const day = date.getDate()
  const year = date.getFullYear()
  return `${month} ${day}, ${year}`
}

// ============================================================================
// PRIORITY HELPERS
// ============================================================================

function bumpPriority(priority: NextBestStep["priority"]): NextBestStep["priority"] {
  switch (priority) {
    case "low":
      return "medium"
    case "medium":
      return "high"
    case "high":
      return "critical"
    case "critical":
      return "critical"
  }
}

// ============================================================================
// SEED DATA
// ============================================================================

function seedHabits(): Habit[] {
  return [
    { id: "habit-1", title: "Prayer + Scripture", duration: "10 min", completions: [], streak: 0 },
    { id: "habit-2", title: "Body Stewardship Walk", duration: "10 min", completions: [], streak: 0 },
    { id: "habit-3", title: "Contact One Safe Person", duration: "2 min", completions: [], streak: 0 },
  ]
}

function seedWalkPlan(): WalkPlanTask[] {
  return [
    { id: "task-1", title: "Declare your identity in Christ daily", category: "identity", completed: false },
    { id: "task-2", title: "Write down three identity anchors", category: "identity", completed: false },
    { id: "task-3", title: "Identify one relationship needing repair", category: "repair", completed: false },
    { id: "task-4", title: "Take one step toward reconciliation", category: "repair", completed: false },
    { id: "task-5", title: "Set one healthy boundary this week", category: "boundary", completed: false },
    { id: "task-6", title: "Connect with your support person", category: "support", completed: false },
  ]
}

function seedMilestones(): Milestone[] {
  return [
    {
      id: "milestone-1",
      title: "7-Day Stability Streak",
      description: "Achieve 7 consecutive check-ins with stability ≥7 and stable condition",
      achieved: false,
    },
  ]
}

// ============================================================================
// ASSIGNMENTS
// ============================================================================

function generateAssignment(profile: Profile, latestCheckIn: CheckIn | null): Assignment {
  const condition = latestCheckIn?.condition || "stable"
  const today = todayKey()

  let title = ""
  let description = ""
  let scriptureRef = ""
  let gate: Assignment["gate"] = "stability"

  switch (condition) {
    case "crisis":
      title = "Stabilize and Reach Support"
      description =
        "Tell one safe person about your state. Use 988 if needed. Do not isolate. Focus on immediate safety and connection."
      scriptureRef = "Psalm 34:18"
      gate = "stability"
      break
    case "distressed":
      title = "Stabilize Your Mind Today"
      description =
        "Write 3 truth statements about your identity in Christ. Spend 10 minutes in prayer. Contact one safe person to share how you're doing."
      scriptureRef = "Romans 12:2"
      gate = "stability"
      break
    case "drifting":
      title = "Re-Anchor Your Identity"
      description =
        "Complete 1 identity anchor exercise from your walk plan. Complete 1 additional walk plan task. Reconnect with your core practices."
      scriptureRef = "John 15:5"
      gate = "walkplan"
      break
    case "stable":
      title = "Build Momentum"
      description =
        "Complete 2 daily habits. Send one encouragement message to someone in your life. Continue strengthening your spiritual disciplines."
      scriptureRef = "Galatians 6:9"
      gate = "habit"
      break
  }

  return {
    id: `assignment-${Date.now()}`,
    dateKey: today,
    createdAt: new Date().toISOString(),
    title,
    description,
    scriptureRef,
    gate,
    condition,
    completed: false,
  }
}

function ensureTodaysAssignment(profile: Profile, latestCheckIn: CheckIn | null, assignments: Assignment[]): Assignment[] {
  const existing = getTodaysAssignment(assignments)
  if (existing) return assignments
  const newAssignment = generateAssignment(profile, latestCheckIn)
  return [...assignments, newAssignment]
}

// ============================================================================
// GATE METRICS & STATUS
// ============================================================================

function calculateGateMetrics(checkIns: CheckIn[]): GateMetrics {
  const last7 = checkIns.slice(0, Math.min(7, checkIns.length))

  if (last7.length === 0) {
    return { stableDays7: 0, crisisDays7: 0, distressFrequency7: 0, isolationFrequency7: 0, stabilityAvg7: 0, slope7: 0 }
  }

  const stableDays7 = last7.filter((ci) => ci.condition === "stable").length
  const crisisDays7 = last7.filter((ci) => ci.condition === "crisis").length

  const distressCount = last7.filter((ci) => ci.distress === "moderate" || ci.distress === "severe").length
  const distressFrequency7 = Math.round((distressCount / last7.length) * 100)

  const isolationCount = last7.filter((ci) => ci.isolation === "yes").length
  const isolationFrequency7 = Math.round((isolationCount / last7.length) * 100)

  const stabilityAvg7 = Math.round((last7.reduce((sum, ci) => sum + ci.identityStability, 0) / last7.length) * 10) / 10

  let slope7 = 0
  if (last7.length >= 2) {
    const first = last7[last7.length - 1].identityStability
    const last = last7[0].identityStability
    slope7 = Math.round(((last - first) / (last7.length - 1)) * 100) / 100
  }

  return { stableDays7, crisisDays7, distressFrequency7, isolationFrequency7, stabilityAvg7, slope7 }
}

function calculateGateStatus(assignments: Assignment[], habits: Habit[], walkPlan: WalkPlanTask[], gateMetrics: GateMetrics): GateStatus {
  const todaysAssignment = getTodaysAssignment(assignments)
  const assignmentDoneToday = todaysAssignment?.completed || false

  const today = todayKey()
  const habitsDoneToday = habits.some((h) => h.completions.some((c) => c.date === today))

  const walkPlanDoneAny = walkPlan.some((t) => t.completed)
  const stabilityGate = gateMetrics.stableDays7 >= 3 && gateMetrics.crisisDays7 === 0

  return { assignmentDoneToday, habitsDoneToday, walkPlanDoneAny, stabilityGate }
}

function getCurrentLevelAllowed(profile: Profile, gateStatus: GateStatus): number {
  if (profile.startLevel === 2 && ["leader", "verified90", "family"].includes(profile.accessTier)) return 2
  if (gateStatus.stabilityGate && gateStatus.assignmentDoneToday) return 2
  return 1
}

// ============================================================================
// TROIKA + CONDITION
// ============================================================================

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value))
}

function calculateTroikaScoresV2(identityStability: number, distress: Distress, isolation: Isolation): TroikaScores {
  let attitude = identityStability
  if (isolation === "yes") attitude -= 2
  if (isolation === "maybe") attitude -= 1
  attitude = clamp(attitude, 0, 10)

  let distressPenalty = 0
  if (distress === "mild") distressPenalty = 1
  if (distress === "moderate") distressPenalty = 3
  if (distress === "severe") distressPenalty = 5

  let behavior = identityStability - distressPenalty
  behavior = clamp(behavior, 0, 10)

  let character = Math.round((attitude + behavior) / 2)
  character = clamp(character, 0, 10)

  let overall = Math.round((attitude + behavior + character) / 3)
  overall = clamp(overall, 0, 10)

  if (identityStability > 0) {
    attitude = Math.max(attitude, 1)
    behavior = Math.max(behavior, 1)
    character = Math.max(character, 1)
    overall = Math.max(overall, 1)
  }

  return { attitude, behavior, character, overall }
}

function determineConditionV2(identityStability: number, distress: Distress, isolation: Isolation): FormationCondition {
  if (identityStability <= 2 || distress === "severe") return "crisis"
  if (identityStability <= 4 || distress === "moderate" || isolation === "yes") return "distressed"
  if (identityStability <= 6 || distress === "mild" || isolation === "maybe") return "drifting"
  return "stable"
}

function computeNextBestStep(condition: FormationCondition, todaysAssignment: Assignment | null, intelligence?: FormationIntelligence): NextBestStep {
  if (todaysAssignment && !todaysAssignment.completed) {
    let basePriority: NextBestStep["priority"] = "medium"
    if (condition === "crisis") basePriority = "critical"
    else if (condition === "distressed") basePriority = "high"
    else if (condition === "drifting") basePriority = "medium"
    else basePriority = "low"

    return {
      label: "Complete Today's Assignment",
      action: "assignments",
      priority: bumpPriority(basePriority),
      reason: "Today's assignment is required for progression and stability tracking. Complete it to unlock your next formation steps.",
    }
  }

  if (intelligence && intelligence.burnout.risk === "high") {
    return {
      label: "Immediate Support",
      action: "support",
      priority: "critical",
      reason:
        "High burnout risk detected. Your identity trajectory shows concerning decline with elevated distress. Please reach out to your support network immediately.",
    }
  }

  switch (condition) {
    case "crisis":
      return {
        label: "Immediate Support",
        action: "support",
        priority: "critical",
        reason:
          "Your current state indicates a crisis condition requiring immediate pastoral care and support. Please reach out now. You are not alone.",
      }
    case "distressed":
      return {
        label: "Stabilize Today",
        action: "checkin",
        priority: "high",
        reason: "You're experiencing significant distress. Focus on daily check-ins and stabilizing practices.",
      }
    case "drifting":
      return {
        label: "Re-Align Your Walk",
        action: "walkplan",
        priority: "medium",
        reason: "This is a good time to re-engage identity anchors and your walk plan.",
      }
    case "stable":
      return {
        label: "Build Momentum",
        action: "habits",
        priority: "low",
        reason: "You’re in a stable place. Build momentum through consistent daily habits.",
      }
  }
}

function createCheckInWithDerivedFields(
  id: string,
  createdAt: string,
  identityStability: number,
  distress: Distress,
  isolation: Isolation,
  note: string | undefined,
  todaysAssignment: Assignment | null
): CheckIn {
  const condition = determineConditionV2(identityStability, distress, isolation)
  const troikaScores = calculateTroikaScoresV2(identityStability, distress, isolation)
  const nextBestStep = computeNextBestStep(condition, todaysAssignment)

  return { id, createdAt, identityStability, distress, isolation, note, condition, troikaScores, nextBestStep }
}

// ============================================================================
// FORMATION INTELLIGENCE
// ============================================================================

function calculateIdentityTrajectory(checkIns: CheckIn[]): IdentityTrajectory {
  if (checkIns.length === 0) {
    return { sevenDayAverage: 0, fourteenDayAverage: 0, sevenDaySlope: "n/a", fourteenDaySlope: "n/a", trend: "insufficient-data" }
  }

  const last7 = checkIns.slice(0, Math.min(7, checkIns.length))
  const last14 = checkIns.slice(0, Math.min(14, checkIns.length))

  const sevenDayAverage = last7.reduce((sum, ci) => sum + ci.identityStability, 0) / last7.length
  const fourteenDayAverage = last14.reduce((sum, ci) => sum + ci.identityStability, 0) / last14.length

  if (checkIns.length < 3) {
    return {
      sevenDayAverage: Math.round(sevenDayAverage * 10) / 10,
      fourteenDayAverage: Math.round(fourteenDayAverage * 10) / 10,
      sevenDaySlope: "n/a",
      fourteenDaySlope: "n/a",
      trend: "insufficient-data",
    }
  }

  const calculateSimpleSlope = (data: CheckIn[]) => {
    if (data.length < 3) return 0
    const last3 = data.slice(0, 3).reverse()
    return (last3[2].identityStability - last3[0].identityStability) / 2
  }

  const sevenDaySlope = calculateSimpleSlope(last7)
  const fourteenDaySlope = last14.length >= 3 ? calculateSimpleSlope(last14) : 0

  let trend: IdentityTrajectory["trend"] = "stable"
  if (sevenDaySlope > 0.5) trend = "improving"
  else if (sevenDaySlope < -0.5) trend = "declining"

  return {
    sevenDayAverage: Math.round(sevenDayAverage * 10) / 10,
    fourteenDayAverage: Math.round(fourteenDayAverage * 10) / 10,
    sevenDaySlope: Math.round(sevenDaySlope * 100) / 100,
    fourteenDaySlope: last14.length >= 3 ? Math.round(fourteenDaySlope * 100) / 100 : "n/a",
    trend,
  }
}

function calculateEmotionalVolatility(checkIns: CheckIn[]): EmotionalVolatility {
  if (checkIns.length < 3) return { variance: 0, isVolatile: false, pattern: "stable" }

  const last7 = checkIns.slice(0, Math.min(7, checkIns.length))
  const values = last7.map((ci) => ci.identityStability)
  const mean = values.reduce((sum, v) => sum + v, 0) / values.length
  const variance = values.reduce((sum, v) => sum + Math.pow(v - mean, 2), 0) / values.length

  let pattern: EmotionalVolatility["pattern"] = "stable"
  if (variance > 4) pattern = "erratic"
  else if (variance > 2) pattern = "fluctuating"

  return { variance: Math.round(variance * 100) / 100, isVolatile: variance > 2, pattern }
}

function calculateBurnoutRiskV2(identityStability: number, distress: Distress, isolation: Isolation): BurnoutAnalysis {
  let distressWeight = 0
  if (distress === "mild") distressWeight = 15
  if (distress === "moderate") distressWeight = 30
  if (distress === "severe") distressWeight = 45

  let isolationWeight = 0
  if (isolation === "maybe") isolationWeight = 10
  if (isolation === "yes") isolationWeight = 20

  const stabilityWeight = (10 - identityStability) * 5
  const riskScore = distressWeight + isolationWeight + stabilityWeight
  const displayRiskScore = Math.min(riskScore, 100)

  let risk: BurnoutRisk = "low"
  if (riskScore >= 65) risk = "high"
  else if (riskScore >= 40) risk = "medium"

  return { risk, riskScore, displayRiskScore, distressWeight, isolationWeight, stabilityWeight }
}

function determineFormationStageV2(condition: FormationCondition, trajectory: IdentityTrajectory): { stage: FormationStage; description: string } {
  switch (condition) {
    case "crisis":
      return { stage: "crisis-stabilization", description: "Immediate support and crisis containment. Focus on safety and connection." }
    case "distressed":
      return { stage: "acute-stabilization", description: "Safety, reconnection, and establishing basic rhythms." }
    case "drifting":
      return { stage: "re-alignment", description: "Identity anchors and walk plan engagement. Reconnecting with core practices." }
    case "stable":
      return { stage: "strengthening", description: "Habits and growth. Building momentum and influence." }
  }
}

function checkProgressionGate(
  checkIns: CheckIn[],
  habits: Habit[],
  trajectory: IdentityTrajectory
): { stableDays: number; decliningDistress: boolean; habitConsistency: number; gateOpen: boolean } {
  if (checkIns.length < 7) return { stableDays: 0, decliningDistress: false, habitConsistency: 0, gateOpen: false }

  const last7 = checkIns.slice(0, 7)
  const stableDays = last7.filter((ci) => ci.condition === "stable").length

  const firstHalf = checkIns.slice(0, 7)
  const secondHalf = checkIns.slice(7, 14)
  const firstHalfDistress = firstHalf.filter((ci) => ci.distress === "moderate" || ci.distress === "severe").length
  const secondHalfDistress = secondHalf.filter((ci) => ci.distress === "moderate" || ci.distress === "severe").length
  const decliningDistress = secondHalf.length > 0 ? firstHalfDistress < secondHalfDistress : true

  const avgStreak = habits.length ? habits.reduce((sum, h) => sum + h.streak, 0) / habits.length : 0
  const habitConsistency = Math.min(100, Math.round((avgStreak / 7) * 100))

  const gateOpen = stableDays >= 7 && decliningDistress && habitConsistency >= 50
  return { stableDays, decliningDistress, habitConsistency, gateOpen }
}

function calculateFormationIntelligence(checkIns: CheckIn[], habits: Habit[]): FormationIntelligence {
  const trajectory = calculateIdentityTrajectory(checkIns)
  const volatility = calculateEmotionalVolatility(checkIns)

  const latestCheckIn = checkIns[0]
  const burnout = latestCheckIn
    ? calculateBurnoutRiskV2(latestCheckIn.identityStability, latestCheckIn.distress, latestCheckIn.isolation)
    : { risk: "low" as BurnoutRisk, riskScore: 0, displayRiskScore: 0, distressWeight: 0, isolationWeight: 0, stabilityWeight: 0 }

  const latestCondition = latestCheckIn?.condition || "stable"
  const { stage, description } = determineFormationStageV2(latestCondition, trajectory)

  const progressionGate = checkProgressionGate(checkIns, habits, trajectory)

  return {
    trajectory,
    volatility,
    burnout,
    stage,
    stageDescription: description,
    readyForLevel2: progressionGate.gateOpen,
    progressionGate,
  }
}

// ============================================================================
// HABITS
// ============================================================================

function isHabitCompletedToday(habit: Habit): boolean {
  const today = getTodayDateString()
  return habit.completions.some((c) => c.date === today)
}

function calculateStreak(completions: HabitCompletion[]): number {
  if (completions.length === 0) return 0

  const sortedDates = completions
    .map((c) => c.date)
    .sort()
    .reverse()

  let streak = 0
  let currentDate = new Date()

  for (const dateStr of sortedDates) {
    const completionDate = new Date(dateStr)
    const expectedDate = new Date(currentDate)
    expectedDate.setDate(expectedDate.getDate() - streak)

    const completionDateStr = completionDate.toISOString().split("T")[0]
    const expectedDateStr = expectedDate.toISOString().split("T")[0]

    if (completionDateStr === expectedDateStr) streak++
    else break
  }

  return streak
}

function toggleHabitCompletion(habit: Habit, note?: string): Habit {
  const today = getTodayDateString()
  const alreadyCompleted = isHabitCompletedToday(habit)

  const newCompletions = alreadyCompleted
    ? habit.completions.filter((c) => c.date !== today)
    : [...habit.completions, { date: today, note }]

  const newStreak = calculateStreak(newCompletions)
  return { ...habit, completions: newCompletions, streak: newStreak }
}

// ============================================================================
// MILESTONES
// ============================================================================

function checkSevenDayStabilityMilestone(checkIns: CheckIn[]): boolean {
  if (checkIns.length < 7) return false
  const last7 = checkIns.slice(0, 7)
  return last7.every((ci) => ci.identityStability >= 7 && ci.condition === "stable")
}

function updateMilestones(milestones: Milestone[], checkIns: CheckIn[]): Milestone[] {
  return milestones.map((milestone) => {
    if (milestone.id === "milestone-1" && !milestone.achieved) {
      const shouldAchieve = checkSevenDayStabilityMilestone(checkIns)
      if (shouldAchieve) {
        return { ...milestone, achieved: true, achievedDate: new Date().toISOString() }
      }
    }
    return milestone
  })
}

// ============================================================================
// STYLING
// ============================================================================

function getConditionStyling(condition: FormationCondition): { bgColor: string; textColor: string; borderColor: string; label: string } {
  switch (condition) {
    case "crisis":
      return { bgColor: "bg-red-50", textColor: "text-red-700", borderColor: "border-red-200", label: "Crisis" }
    case "distressed":
      return { bgColor: "bg-orange-50", textColor: "text-orange-700", borderColor: "border-orange-200", label: "Distressed" }
    case "drifting":
      return { bgColor: "bg-yellow-50", textColor: "text-yellow-700", borderColor: "border-yellow-200", label: "Drifting" }
    case "stable":
      return { bgColor: "bg-green-50", textColor: "text-green-700", borderColor: "border-green-200", label: "Stable" }
  }
}

function getPriorityStyling(priority: NextBestStep["priority"]): { bgColor: string; textColor: string } {
  switch (priority) {
    case "critical":
      return { bgColor: "bg-red-600", textColor: "text-white" }
    case "high":
      return { bgColor: "bg-orange-500", textColor: "text-white" }
    case "medium":
      return { bgColor: "bg-blue-600", textColor: "text-white" }
    case "low":
      return { bgColor: "bg-green-600", textColor: "text-white" }
  }
}

function getCategoryColor(category: WalkPlanCategory): string {
  switch (category) {
    case "identity":
      return "bg-blue-100 text-blue-800"
    case "repair":
      return "bg-red-100 text-red-800"
    case "boundary":
      return "bg-green-100 text-green-800"
    case "support":
      return "bg-purple-100 text-purple-800"
  }
}

// ============================================================================
// NAV
// ============================================================================

function TopNav({ currentView, onNavigate }: { currentView: View; onNavigate: (view: View) => void }) {
  const navItems: { view: View; label: string }[] = [
    { view: "dashboard", label: "Dashboard" },
    { view: "assignments", label: "Assignment" },
    { view: "checkin", label: "Check-in" },
    { view: "walkplan", label: "Walk Plan" },
    { view: "habits", label: "Habits" },
    { view: "profile", label: "Profile" },
  ]

  return (
    <nav className="bg-white border-b border-gray-200">
      <div className="max-w-4xl mx-auto px-4">
        <div className="flex items-center gap-1 overflow-x-auto">
          {navItems.map((item) => (
            <button
              key={item.view}
              onClick={() => onNavigate(item.view)}
              className={`px-4 py-3 text-sm font-medium whitespace-nowrap transition-colors ${
                currentView === item.view ? "text-blue-600 border-b-2 border-blue-600" : "text-gray-600 hover:text-gray-900"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>
    </nav>
  )
}

// ============================================================================
// MAIN
// ============================================================================

const LOGO =
  "https://storage.googleapis.com/msgsndr/vYqgPilfNu53zkQ5AEzm/media/695323bc7946d97bc9366881.png"

function AppHeader({ profile }: { profile: Profile | null }) {
  return (
    <header className="bg-white border-b border-gray-200 px-4 py-4">
      <div className="max-w-4xl mx-auto flex items-center justify-between">
        <div className="flex items-center gap-3">
          <img src={LOGO} alt="Troika Ministries Logo" className="h-9 w-auto object-contain" />
          <div>
            <h1 className="text-lg font-semibold text-gray-900">TaMOS</h1>
            {profile?.displayName && <p className="text-sm text-gray-600">Welcome, {profile.displayName}</p>}
          </div>
        </div>
      </div>
    </header>
  )
}

export default function Page() {
  const [view, setView] = useState<View>("setup")
  const [profile, setProfile] = useState<Profile | null>(null)
  const [checkIns, setCheckIns] = useState<CheckIn[]>([])
  const [habits, setHabits] = useState<Habit[]>([])
  const [walkPlan, setWalkPlan] = useState<WalkPlanTask[]>([])
  const [milestones, setMilestones] = useState<Milestone[]>([])
  const [assignments, setAssignments] = useState<Assignment[]>([])
  const [hydrated, setHydrated] = useState(false)

  const [displayName, setDisplayName] = useState("")
  const [context, setContext] = useState<Profile["context"]>("personal")
  const [role, setRole] = useState<Profile["role"]>("individual")
  const [accessCode, setAccessCode] = useState("")

  const [identityStability, setIdentityStability] = useState(7)
  const [distress, setDistress] = useState<Distress>("none")
  const [isolation, setIsolation] = useState<Isolation>("no")
  const [note, setNote] = useState("")

  const [habitNoteModal, setHabitNoteModal] = useState<{ habitId: string; note: string } | null>(null)
  const [taskNoteModal, setTaskNoteModal] = useState<{ taskId: string; note: string } | null>(null)

  const [assignmentResponse, setAssignmentResponse] = useState("")
  const [intelligence, setIntelligence] = useState<FormationIntelligence | null>(null)
  const [gateMetrics, setGateMetrics] = useState<GateMetrics | null>(null)
  const [gateStatus, setGateStatus] = useState<GateStatus | null>(null)

  useEffect(() => {
    const loadedProfile = loadProfile()
    const loadedCheckIns = loadCheckIns()
    let loadedHabits = loadHabits()
    let loadedWalkPlan = loadWalkPlan()
    let loadedMilestones = loadMilestones()
    let loadedAssignments = loadAssignments()

    if (loadedHabits.length === 0) {
      loadedHabits = seedHabits()
      saveHabits(loadedHabits)
    }
    if (loadedWalkPlan.length === 0) {
      loadedWalkPlan = seedWalkPlan()
      saveWalkPlan(loadedWalkPlan)
    }
    if (loadedMilestones.length === 0) {
      loadedMilestones = seedMilestones()
      saveMilestones(loadedMilestones)
    }

    if (loadedProfile && loadedCheckIns.length > 0) {
      const updatedAssignments = ensureTodaysAssignment(loadedProfile, loadedCheckIns[0], loadedAssignments)
      if (updatedAssignments.length !== loadedAssignments.length) {
        saveAssignments(updatedAssignments)
        loadedAssignments = updatedAssignments
      }
    }

    setProfile(loadedProfile)
    setCheckIns(loadedCheckIns)
    setHabits(loadedHabits)
    setWalkPlan(loadedWalkPlan)
    setMilestones(loadedMilestones)
    setAssignments(loadedAssignments)
    setView(loadedProfile ? "dashboard" : "setup")
    setHydrated(true)
  }, [])

  useEffect(() => {
    if (checkIns.length > 0) {
      const intel = calculateFormationIntelligence(checkIns, habits)
      setIntelligence(intel)

      const metrics = calculateGateMetrics(checkIns)
      setGateMetrics(metrics)

      const status = calculateGateStatus(assignments, habits, walkPlan, metrics)
      setGateStatus(status)
    }
  }, [checkIns, habits, assignments, walkPlan])

  const handleSetupSubmit = () => {
    if (!displayName.trim()) return

    const code = accessCode.trim().toUpperCase()
    let accessTier: Profile["accessTier"] = "standard"
    if (code === "FAMILY") accessTier = "family"
    else if (code === "LEADER") accessTier = "leader"
    else if (code === "90DAYS") accessTier = "verified90"

    const newProfile: Profile = {
      id: String(Date.now()),
      displayName: displayName.trim(),
      context,
      role,
      accessTier,
      startLevel: accessTier === "verified90" ? 2 : 1,
      createdAt: new Date().toISOString(),
    }

    saveProfile(newProfile)
    setProfile(newProfile)
    setView("dashboard")
  }

  const handleCheckInSubmit = () => {
    if (!profile) return

    const todaysAssignment = getTodaysAssignment(assignments)
    const newCheckIn = createCheckInWithDerivedFields(
      String(Date.now()),
      new Date().toISOString(),
      identityStability,
      distress,
      isolation,
      note.trim() || undefined,
      todaysAssignment
    )

    const updatedCheckIns = [newCheckIn, ...checkIns]
    saveCheckIns(updatedCheckIns)
    setCheckIns(updatedCheckIns)

    const updatedMilestones = updateMilestones(milestones, updatedCheckIns)
    saveMilestones(updatedMilestones)
    setMilestones(updatedMilestones)

    const updatedAssignments = ensureTodaysAssignment(profile, newCheckIn, assignments)
    if (updatedAssignments.length !== assignments.length) {
      saveAssignments(updatedAssignments)
      setAssignments(updatedAssignments)
    }

    setIdentityStability(7)
    setDistress("none")
    setIsolation("no")
    setNote("")

    setView(newCheckIn.condition === "crisis" ? "support" : "dashboard")
  }

  const handleToggleHabit = (habitId: string) => setHabitNoteModal({ habitId, note: "" })

  const handleConfirmHabitToggle = () => {
    if (!habitNoteModal) return
    const updatedHabits = habits.map((h) =>
      h.id === habitNoteModal.habitId ? toggleHabitCompletion(h, habitNoteModal.note.trim() || undefined) : h
    )
    saveHabits(updatedHabits)
    setHabits(updatedHabits)
    setHabitNoteModal(null)
  }

  const handleToggleTask = (taskId: string) => {
    const task = walkPlan.find((t) => t.id === taskId)
    if (!task) return

    if (!task.completed) {
      setTaskNoteModal({ taskId, note: "" })
      return
    }

    const updatedWalkPlan = walkPlan.map((t) =>
      t.id === taskId ? { ...t, completed: false, completedDate: undefined, note: undefined } : t
    )
    saveWalkPlan(updatedWalkPlan)
    setWalkPlan(updatedWalkPlan)
  }

  const handleConfirmTaskToggle = () => {
    if (!taskNoteModal) return
    const updatedWalkPlan = walkPlan.map((t) =>
      t.id === taskNoteModal.taskId
        ? { ...t, completed: true, completedDate: new Date().toISOString(), note: taskNoteModal.note.trim() || undefined }
        : t
    )
    saveWalkPlan(updatedWalkPlan)
    setWalkPlan(updatedWalkPlan)
    setTaskNoteModal(null)
  }

  const handleCompleteAssignment = () => {
    const todaysAssignment = getTodaysAssignment(assignments)
    if (!todaysAssignment) return

    const updatedAssignments = assignments.map((a) =>
      a.id === todaysAssignment.id
        ? { ...a, completed: true, completedAt: new Date().toISOString(), userResponse: assignmentResponse.trim() || undefined }
        : a
    )
    saveAssignments(updatedAssignments)
    setAssignments(updatedAssignments)
    setAssignmentResponse("")
    setView("dashboard")
  }

  const handleResetApp = () => {
    if (confirm("Reset all data and return to setup? This cannot be undone.")) resetDemoData()
  }
  const handleLoadDemoProfile = (presetKey: string) => {
    const preset = DEMO_PROFILES[presetKey]
    if (!preset) return
    if (confirm(`Load demo profile: ${preset.displayName}?\n\nThis will clear all current data.`)) {
      resetDemoData(preset)
    }
  }

  const handleNextBestStepAction = (action: NextBestStep["action"]) => setView(action)
  const handleNavigate = (newView: View) => setView(newView)

  // ========================================================================
  // LOADING
  // ========================================================================

  if (!hydrated) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="flex justify-center mb-4">
            <img src={LOGO} alt="Troika Ministries Logo" className="h-14 w-auto object-contain" />
          </div>
          <p className="mt-4 text-gray-600">Loading TaMOS...</p>
        </div>
      </main>
    )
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
              <img src={LOGO} alt="Troika Ministries Logo" className="h-14 w-auto object-contain" />
            </div>
            <h1 className="text-4xl font-bold text-gray-900 mb-2">Welcome to TaMOS</h1>
            <p className="text-lg text-gray-600">Your identity-first discipleship companion</p>
            <p className="text-sm text-gray-500 mt-2">Powered by Formation Intelligence v2.2</p>
          </div>

          <div className="bg-white rounded-lg shadow-lg p-8 space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Display Name *</label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Enter your name"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Context</label>
              <select
                value={context}
                onChange={(e) => setContext(e.target.value as Profile["context"])}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
              >
                <option value="personal">Personal</option>
                <option value="ministry">Ministry</option>
                <option value="marketplace">Marketplace</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Role</label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as Profile["role"])}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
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
              <label className="block text-sm font-medium text-gray-700 mb-2">Access Code (Optional)</label>
              <input
                type="text"
                value={accessCode}
                onChange={(e) => setAccessCode(e.target.value)}
                placeholder="FAMILY, LEADER, or 90DAYS"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <p className="mt-1 text-xs text-gray-500">Enter FAMILY, LEADER, or 90DAYS for elevated access tier</p>
            </div>

            <button
              onClick={handleSetupSubmit}
              disabled={!displayName.trim()}
              className="w-full bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
            >
              Begin Journey
            </button>

            <div className="pt-4 border-t border-gray-200">
              <div className="text-sm font-semibold text-gray-700 mb-2">Load Demo Profile</div>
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
    )
  }

  // ========================================================================
  // ASSIGNMENTS VIEW
  // ========================================================================

  if (view === "assignments") {
    const todaysAssignment = getTodaysAssignment(assignments)

    return (
      <main className="min-h-screen bg-gray-50">
        <AppHeader profile={profile} />
        <TopNav currentView={view} onNavigate={handleNavigate} />

        <div className="max-w-2xl mx-auto px-4 py-8">
          {todaysAssignment ? (
            todaysAssignment.completed ? (
              <div className="bg-green-50 border-2 border-green-200 rounded-lg p-8 text-center">
                <div className="text-6xl mb-4">✓</div>
                <h2 className="text-2xl font-bold text-green-900 mb-2">Assignment Completed!</h2>
                <p className="text-green-700 mb-4">
                  Well done! You completed today's assignment on {formatDate(todaysAssignment.completedAt!)}
                </p>

                {todaysAssignment.userResponse && (
                  <div className="bg-white p-4 rounded-lg text-left mt-4">
                    <div className="text-sm font-medium text-gray-600 mb-2">Your Response:</div>
                    <p className="text-gray-700 italic">{todaysAssignment.userResponse}</p>
                  </div>
                )}

                <button
                  onClick={() => setView("dashboard")}
                  className="mt-6 bg-green-600 text-white px-8 py-3 rounded-lg font-medium hover:bg-green-700 transition-colors"
                >
                  Return to Dashboard
                </button>
              </div>
            ) : (
              <div className="bg-white rounded-lg shadow-lg p-8 space-y-6">
                <div
                  className={`${getConditionStyling(todaysAssignment.condition).bgColor} ${
                    getConditionStyling(todaysAssignment.condition).borderColor
                  } border-2 rounded-lg p-6`}
                >
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-2xl font-bold text-gray-900">{todaysAssignment.title}</h2>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        getConditionStyling(todaysAssignment.condition).bgColor
                      } ${getConditionStyling(todaysAssignment.condition).textColor}`}
                    >
                      {getConditionStyling(todaysAssignment.condition).label}
                    </span>
                  </div>

                  <p className="text-gray-700 leading-relaxed mb-4">{todaysAssignment.description}</p>

                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <span className="font-medium">Scripture:</span>
                    <span className="italic">{todaysAssignment.scriptureRef}</span>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Your Response (Optional)</label>
                  <textarea
                    value={assignmentResponse}
                    onChange={(e) => setAssignmentResponse(e.target.value)}
                    placeholder="Share your thoughts, reflections, or how you completed this assignment..."
                    rows={6}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                  />
                </div>

                <button
                  onClick={handleCompleteAssignment}
                  className="w-full bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors"
                >
                  Mark Assignment Complete
                </button>

                <button
                  onClick={() => setView("dashboard")}
                  className="w-full border-2 border-gray-300 text-gray-700 py-3 rounded-lg font-medium hover:bg-gray-50 transition-colors"
                >
                  Return to Dashboard
                </button>
              </div>
            )
          ) : (
            <div className="bg-white rounded-lg shadow-lg p-12 text-center">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">No Assignment Available</h2>
              <p className="text-gray-600 mb-6">Complete your first check-in to receive your daily assignment.</p>
              <button
                onClick={() => setView("checkin")}
                className="bg-blue-600 text-white px-8 py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors"
              >
                Start Check-in
              </button>
            </div>
          )}
        </div>
      </main>
    )
  }

  // ========================================================================
  // CHECK-IN VIEW
  // ========================================================================

  if (view === "checkin") {
    const previewCondition = determineConditionV2(identityStability, distress, isolation)
    const showSafetyPanel = previewCondition === "crisis"

    return (
      <main className="min-h-screen bg-gray-50">
        <AppHeader profile={profile} />
        <TopNav currentView={view} onNavigate={handleNavigate} />

        <div className="max-w-2xl mx-auto px-4 py-8">
          {showSafetyPanel && (
            <div className="mb-6 bg-red-50 border-2 border-red-200 rounded-lg p-6">
              <h3 className="text-lg font-bold text-red-900 mb-2">⚠️ Safety Notice</h3>
              <p className="text-red-800 mb-3">
                If you are in immediate danger, please call 988 (U.S. Suicide & Crisis Lifeline) or your local emergency
                services.
              </p>
              <p className="text-red-800">Please contact your pastor, leader, or trusted support person now.</p>
            </div>
          )}

          <div className="bg-white rounded-lg shadow-lg p-8 space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">Identity Stability (0–10)</label>
              <input
                type="range"
                min="0"
                max="10"
                value={identityStability}
                onChange={(e) => setIdentityStability(Number(e.target.value))}
                className="w-full"
              />
              <div className="text-center text-2xl font-bold text-blue-600">{identityStability}</div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Distress Level</label>
              <select
                value={distress}
                onChange={(e) => setDistress(e.target.value as Distress)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg"
              >
                <option value="none">None</option>
                <option value="mild">Mild</option>
                <option value="moderate">Moderate</option>
                <option value="severe">Severe</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Feeling Isolated?</label>
              <select
                value={isolation}
                onChange={(e) => setIsolation(e.target.value as Isolation)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg"
              >
                <option value="no">No</option>
                <option value="maybe">Maybe</option>
                <option value="yes">Yes</option>
              </select>
            </div>

            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="What's going on today?"
              rows={4}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg"
            />

            <button
              onClick={handleCheckInSubmit}
              className="w-full bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors"
            >
              Submit Check-in
            </button>
          </div>
        </div>
      </main>
    )
  }

  // ========================================================================
  // DASHBOARD VIEW
  // ========================================================================

  if (view === "dashboard") {
    const latestCheckIn = checkIns[0] || null
    const todaysAssignment = getTodaysAssignment(assignments)

    let displayNextBestStep = latestCheckIn?.nextBestStep
    if (latestCheckIn && todaysAssignment && !todaysAssignment.completed) {
      displayNextBestStep = computeNextBestStep(latestCheckIn.condition, todaysAssignment, intelligence || undefined)
    }

    const priorityStyle = displayNextBestStep ? getPriorityStyling(displayNextBestStep.priority) : null

    const habitsCompletedToday = habits.filter((h) => isHabitCompletedToday(h)).length
    const walkPlanCompleted = walkPlan.filter((t) => t.completed).length
    const achievedMilestone = milestones.find((m) => m.achieved)

    const currentLevelAllowed = profile && gateStatus ? getCurrentLevelAllowed(profile, gateStatus) : 1

    const priorityStyles: Record<NextBestStep["priority"], string> = {
      critical: "bg-red-600 text-white border-red-700",
      high: "bg-orange-500 text-white border-orange-600",
      medium: "bg-yellow-400 text-black border-yellow-500",
      low: "bg-green-500 text-white border-green-600",
    }

    return (
      <main className="min-h-screen bg-gray-50">
        <AppHeader profile={profile} />
        <TopNav currentView={view} onNavigate={handleNavigate} />

        <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
          {displayNextBestStep && priorityStyle && (
            <div className={`${priorityStyle.bgColor} ${priorityStyle.textColor} rounded-lg shadow-lg p-6`}>
              <div className="flex items-start justify-between mb-2">
                <h2 className="text-sm font-medium opacity-90">NEXT BEST STEP</h2>
                <div
                  className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide border ${
                    priorityStyles[displayNextBestStep.priority]
                  }`}
                >
                  {displayNextBestStep.priority}
                </div>
              </div>

              <h3 className="text-2xl font-bold mb-3">{displayNextBestStep.label}</h3>

              <button
                onClick={() => handleNextBestStepAction(displayNextBestStep!.action)}
                className="bg-white px-6 py-2 rounded-lg font-medium hover:bg-opacity-90 transition"
              >
                Continue
              </button>
            </div>
          )}

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-white p-4 rounded-lg shadow">
              <div className="text-sm text-gray-600">Habits Today</div>
              <div className="text-3xl font-bold text-blue-600">{habitsCompletedToday}</div>
            </div>

            <div className="bg-white p-4 rounded-lg shadow">
              <div className="text-sm text-gray-600">Walk Plan</div>
              <div className="text-3xl font-bold text-green-600">{walkPlanCompleted}</div>
            </div>

            <div className="bg-white p-4 rounded-lg shadow">
              <div className="text-sm text-gray-600">Current Level</div>
              <div className="text-3xl font-bold text-purple-600">{currentLevelAllowed}</div>
            </div>

            <div className="bg-white p-4 rounded-lg shadow">
              <div className="text-sm text-gray-600">Milestone</div>
              <div className="text-xl font-bold text-orange-600">{achievedMilestone ? "✓ Achieved" : "In Progress"}</div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-4 flex items-center justify-between">
            <div className="text-sm text-gray-700">
              Need a fresh start? <span className="text-gray-500">This resets local demo data.</span>
            </div>
            <button onClick={handleResetApp} className="px-4 py-2 rounded-lg border border-gray-300 hover:bg-gray-50 text-sm">
              Reset
            </button>
          </div>
        </div>
      </main>
    )
  }

  // ========================================================================
  // HABITS VIEW
  // ========================================================================

  if (view === "habits") {
    return (
      <main className="min-h-screen bg-gray-50">
        <AppHeader profile={profile} />
        <TopNav currentView={view} onNavigate={handleNavigate} />

        <div className="max-w-3xl mx-auto px-4 py-8 space-y-4">
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-2">Daily Habits</h2>
            <p className="text-gray-600 text-sm mb-4">Track the simple practices that keep your walk steady.</p>

            <div className="space-y-3">
              {habits.map((h) => (
                <div key={h.id} className="flex items-center justify-between border border-gray-200 rounded-lg p-4">
                  <div>
                    <div className="font-semibold text-gray-900">{h.title}</div>
                    <div className="text-xs text-gray-600">
                      Duration: {h.duration} • Streak: {h.streak} days
                    </div>
                  </div>

                  <button
                    onClick={() => handleToggleHabit(h.id)}
                    className={`px-4 py-2 rounded-lg text-sm font-medium border ${
                      isHabitCompletedToday(h) ? "bg-green-600 text-white border-green-700" : "bg-white text-gray-700 border-gray-300 hover:bg-gray-50"
                    }`}
                  >
                    {isHabitCompletedToday(h) ? "Completed" : "Mark Done"}
                  </button>
                </div>
              ))}
            </div>
          </div>

          {habitNoteModal && (
            <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4">
              <div className="bg-white rounded-lg shadow-xl w-full max-w-md p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-2">Add a quick note (optional)</h3>
                <textarea
                  value={habitNoteModal.note}
                  onChange={(e) => setHabitNoteModal({ ...habitNoteModal, note: e.target.value })}
                  rows={4}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  placeholder="What helped you complete this?"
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
    )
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
    }
    walkPlan.forEach((t) => grouped[t.category].push(t))

    const categoryLabel: Record<WalkPlanCategory, string> = {
      identity: "Identity",
      repair: "Repair",
      boundary: "Boundaries",
      support: "Support",
    }

    return (
      <main className="min-h-screen bg-gray-50">
        <AppHeader profile={profile} />
        <TopNav currentView={view} onNavigate={handleNavigate} />

        <div className="max-w-3xl mx-auto px-4 py-8 space-y-4">
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-2">Walk Plan</h2>
            <p className="text-gray-600 text-sm mb-4">Small steps that keep your formation aligned.</p>

            <div className="space-y-6">
              {(Object.keys(grouped) as WalkPlanCategory[]).map((cat) => (
                <div key={cat}>
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-semibold text-gray-900">{categoryLabel[cat]}</h3>
                    <span className={`text-xs px-2 py-1 rounded ${getCategoryColor(cat)}`}>
                      {grouped[cat].filter((t) => t.completed).length}/{grouped[cat].length} complete
                    </span>
                  </div>

                  <div className="space-y-2">
                    {grouped[cat].map((t) => (
                      <div key={t.id} className="border border-gray-200 rounded-lg p-4 flex items-start justify-between gap-3">
                        <div>
                          <div className="font-medium text-gray-900">{t.title}</div>
                          {t.completed && (
                            <div className="text-xs text-gray-600 mt-1">
                              Completed {t.completedDate ? formatDate(t.completedDate) : ""} {t.note ? "• " + t.note : ""}
                            </div>
                          )}
                        </div>

                        <button
                          onClick={() => handleToggleTask(t.id)}
                          className={`px-4 py-2 rounded-lg text-sm font-medium border ${
                            t.completed ? "bg-green-600 text-white border-green-700" : "bg-white text-gray-700 border-gray-300 hover:bg-gray-50"
                          }`}
                        >
                          {t.completed ? "Done" : "Mark Done"}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {taskNoteModal && (
            <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4">
              <div className="bg-white rounded-lg shadow-xl w-full max-w-md p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-2">Add a quick note (optional)</h3>
                <textarea
                  value={taskNoteModal.note}
                  onChange={(e) => setTaskNoteModal({ ...taskNoteModal, note: e.target.value })}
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
    )
  }

  // ========================================================================
  // SUPPORT VIEW
  // ========================================================================

  if (view === "support") {
    return (
      <main className="min-h-screen bg-gray-50">
        <AppHeader profile={profile} />
        <TopNav currentView={view} onNavigate={handleNavigate} />

        <div className="max-w-2xl mx-auto px-4 py-8 space-y-4">
          <div className="bg-red-50 border-2 border-red-200 rounded-lg p-6">
            <h2 className="text-2xl font-bold text-red-900 mb-2">Immediate Support</h2>
            <p className="text-red-800 mb-4">
              If you are in immediate danger, call 988 (U.S. Suicide & Crisis Lifeline) or your local emergency services.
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
              onClick={() => setView("checkin")}
              className="w-full border-2 border-gray-300 text-gray-700 py-3 rounded-lg font-medium hover:bg-gray-50 transition-colors"
            >
              Go to Check-in
            </button>

            <button
              onClick={() => setView("dashboard")}
              className="w-full border-2 border-gray-300 text-gray-700 py-3 rounded-lg font-medium hover:bg-gray-50 transition-colors"
            >
              Back to Dashboard
            </button>
          </div>
        </div>
      </main>
    )
  }

  // ========================================================================
  // PROFILE VIEW
  // ========================================================================

  if (view === "profile") {
    return (
      <main className="min-h-screen bg-gray-50">
        <AppHeader profile={profile} />
        <TopNav currentView={view} onNavigate={handleNavigate} />

        <div className="max-w-2xl mx-auto px-4 py-8 space-y-4">
          <div className="bg-white rounded-lg shadow p-6 space-y-3">
            <h2 className="text-xl font-bold text-gray-900">Profile</h2>

            {profile ? (
              <>
                <div className="text-sm text-gray-700">
                  <span className="font-semibold">Name:</span> {profile.displayName}
                </div>
                <div className="text-sm text-gray-700">
                  <span className="font-semibold">Context:</span> {profile.context}
                </div>
                <div className="text-sm text-gray-700">
                  <span className="font-semibold">Role:</span> {profile.role}
                </div>
                <div className="text-sm text-gray-700">
                  <span className="font-semibold">Access:</span> {profile.accessTier}
                </div>
                <div className="text-sm text-gray-700">
                  <span className="font-semibold">Created:</span> {formatDate(profile.createdAt)}
                </div>

                <div className="pt-4 border-t border-gray-200 flex gap-2">
                  <button
                    onClick={handleResetApp}
                    className="flex-1 border border-gray-300 rounded-lg py-2 text-sm hover:bg-gray-50"
                  >
                    Reset App Data
                  </button>
                  <button
                    onClick={() => setView("dashboard")}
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
    )
  }

  // ========================================================================
  // FALLBACK
  // ========================================================================

  return (
    <main className="min-h-screen bg-gray-50">
      <AppHeader profile={profile} />
      <div className="max-w-2xl mx-auto px-4 py-10">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="font-semibold text-gray-900">Unknown view</div>
          <button
            onClick={() => setView("dashboard")}
            className="mt-4 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-700"
          >
            Go to Dashboard
          </button>
        </div>
      </div>
    </main>
  )
}
