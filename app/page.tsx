"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";

import { buildFormationMemory } from "@/app/lib/formation/memory";
import { recommendPathway } from "@/app/lib/formation/pathways";
import { pushLeaderAlert } from "@/app/lib/store/leaderStore";
import ShepherdDashboard from "@/components/leader/ShepherdDashboard";
import { FormationMemory } from "@/lib/formation/memory";
import { buildFormationAnalytics } from "@/lib/formation/analytics";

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
type AlertLevel = "green" | "yellow" | "amber" | "red"

type ScriptureAnchor = {
  ref: string
  theme: string
}

type ShepherdAlert = {
  id: string
  createdAt: string
  level: AlertLevel
  reasons: string[]
  scripture: ScriptureAnchor[]
  subjectProfileId: string
  subjectName: string
  subjectRole?: string
  subjectContext?: string
  latestCheckInId?: string
  latestCheckInAt?: string
  trajectoryTrend?: string
  burnoutRisk?: string
}

type AlertStatus = "new" | "acknowledged" | "in_progress" | "resolved" | "dismissed"

type ShepherdInboxItem = {
  id: string
  createdAt: string
  updatedAt: string

  // Alert snapshot (what triggered it)
  alert: ShepherdAlert

  // Workflow
  status: AlertStatus
  assignedTo?: string // leader name/email (demo)
  notes?: string

  // Follow-up
  followUpAt?: string // ISO string
  lastTouchedBy?: string
  resolvedAt?: string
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
  | "leader"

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
    shepherdInbox: "tamos:shepherdInbox",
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

function loadShepherdInbox(): ShepherdInboxItem[] {
  if (typeof window === "undefined") return []
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.shepherdInbox)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

function saveShepherdInbox(items: ShepherdInboxItem[]) {
  localStorage.setItem(STORAGE_KEYS.shepherdInbox, JSON.stringify(items))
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
  ...
  createdAt: new Date().toISOString(),
}

localStorage.removeItem(STORAGE_KEYS.shepherdInbox)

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

function normalizeReasons(reasons: string[]) {
  return reasons.map((r) => r.trim().toLowerCase()).sort()
}

function alertFingerprint(alert: ShepherdAlert) {
  // Same person + same reasons + same day => same “incident”
  const day = alert.createdAt.split("T")[0]
  return `${alert.subjectProfileId}|${day}|${normalizeReasons(alert.reasons).join("|")}`
}

function buildShepherdAlert({
  profile,
  latestCheckIn,
  intelligence,
}: {
  profile: Profile | null
  latestCheckIn: CheckIn | null
  intelligence: FormationIntelligence | null
}): ShepherdAlert | null {
  if (!profile || !latestCheckIn || !intelligence) return null

  const reasons: string[] = []
  let level: AlertLevel = "green"

  // Rule set (demo)
  if (latestCheckIn.condition === "crisis") {
    level = "red"
    reasons.push("Crisis condition detected in latest check-in.")
  }

  if (intelligence.burnout.risk === "high") {
    level = level === "red" ? "red" : "amber"
    reasons.push("High burnout risk detected.")
  }

  if (intelligence.trajectory.trend === "declining") {
    level = ["red", "amber"].includes(level) ? level : "yellow"
    reasons.push("Identity stability trajectory is declining.")
  }

  if (intelligence.volatility.pattern === "erratic") {
    level = ["red", "amber"].includes(level) ? level : "yellow"
    reasons.push("High emotional volatility pattern detected.")
  }

  // No reasons => green
  if (reasons.length === 0) {
    level = "green"
    reasons.push("No acute risk signals detected.")
  }

  // Scripture anchors by level (66-book friendly defaults)
  const scripture: ScriptureAnchor[] =
    level === "red"
      ? [
          { ref: "Psalm 34:18", theme: "God near the brokenhearted" },
          { ref: "Galatians 6:2", theme: "Bear one another’s burdens" },
          { ref: "James 5:16", theme: "Prayer and confession for healing" },
        ]
      : level === "amber"
      ? [
          { ref: "Isaiah 41:10", theme: "Fear not, God upholds" },
          { ref: "Matthew 11:28", theme: "Come for rest" },
          { ref: "Hebrews 10:24–25", theme: "Do not neglect gathering" },
        ]
      : level === "yellow"
      ? [
          { ref: "John 15:5", theme: "Abide and bear fruit" },
          { ref: "Romans 12:2", theme: "Renew the mind" },
          { ref: "Proverbs 11:14", theme: "Safety in counsel" },
        ]
      : [{ ref: "Galatians 6:9", theme: "Do not grow weary" }]

  return {
    id: `alert-${profile.id}-${Date.now()}`,
    createdAt: new Date().toISOString(),
    level,
    reasons,
    scripture,
    subjectProfileId: profile.id,
    subjectName: profile.displayName,
    subjectRole: profile.role,
    subjectContext: profile.context,
    latestCheckInId: latestCheckIn.id,
    latestCheckInAt: latestCheckIn.createdAt,
    trajectoryTrend: intelligence.trajectory.trend,
    burnoutRisk: intelligence.burnout.risk,
  }
function upsertInboxFromAlert(inbox: ShepherdInboxItem[], alert: ShepherdAlert): ShepherdInboxItem[] {
  const fp = alertFingerprint(alert)

  const existingIndex = inbox.findIndex((i) => alertFingerprint(i.alert) === fp)

  // If it already exists, escalate + refresh snapshot + bump updatedAt
  if (existingIndex >= 0) {
    const existing = inbox[existingIndex]
    const now = new Date().toISOString()

    // escalation rule: red > amber > yellow > green
    const rank: Record<AlertLevel, number> = { green: 0, yellow: 1, amber: 2, red: 3 }
    const escalatedLevel = rank[alert.level] > rank[existing.alert.level] ? alert.level : existing.alert.level

    const merged: ShepherdInboxItem = {
      ...existing,
      updatedAt: now,
      alert: {
        ...alert,
        level: escalatedLevel,
      },
      // If it was resolved/dismissed and the alert re-triggers same day, reopen it
      status: ["resolved", "dismissed"].includes(existing.status) ? "new" : existing.status,
    }

    const copy = [...inbox]
    copy[existingIndex] = merged
    return copy
  }

  // Otherwise insert at top
  const now = new Date().toISOString()
  const newItem: ShepherdInboxItem = {
    id: `inbox-${Date.now()}`,
    createdAt: now,
    updatedAt: now,
    alert,
    status: "new",
  }

  return [newItem, ...inbox]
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
  if (checkIns.length < 7) {
    return { stableDays: 0, decliningDistress: false, habitConsistency: 0, gateOpen: false }
  }

  const recent7 = checkIns.slice(0, 7)
  const prior7 = checkIns.slice(7, 14)

  const stableDays = recent7.filter((ci) => ci.condition === "stable").length

  const recent7Distress = recent7.filter((ci) => ci.distress === "moderate" || ci.distress === "severe").length
  const prior7Distress = prior7.filter((ci) => ci.distress === "moderate" || ci.distress === "severe").length

  // If we don't have a prior week, treat as "not worsening" (true),
  // but you could also choose false to be stricter.
  const decliningDistress = prior7.length > 0 ? recent7Distress < prior7Distress : true

  const avgStreak = habits.length
    ? habits.reduce((sum, h) => sum + (h.streak || 0), 0) / habits.length
    : 0

  const habitConsistency = Math.min(100, Math.round((avgStreak / 7) * 100))

  const gateOpen = stableDays >= 7 && decliningDistress && habitConsistency >= 50

  return { stableDays, decliningDistress, habitConsistency, gateOpen }
}

function calculateFormationIntelligence(checkIns: CheckIn[], habits: Habit[]): FormationIntelligence {
  const trajectory = calculateIdentityTrajectory(checkIns)
  const volatility = calculateEmotionalVolatility(checkIns)

  const latestCheckIn = checkIns[0] || null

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
// FORMATION PATHWAY ROUTER
// ============================================================================

function routeFromFormation({
  condition,
  todaysAssignment,
  intelligence,
  gateStatus,
}: {
  condition: FormationCondition
  todaysAssignment: Assignment | null
  intelligence: FormationIntelligence | null
  gateStatus: GateStatus | null
}): View {

  // 1) Burnout override
  if (intelligence?.burnout.risk === "high") return "support"

  // 2) Crisis always routes to support
  if (condition === "crisis") return "support"

  // 3) Incomplete assignment always comes first
  if (todaysAssignment && !todaysAssignment.completed) return "assignments"

  // 4) Gate protection — stability first
  if (gateStatus && !gateStatus.stabilityGate) return "checkin"

  // 5) Habit reinforcement
  if (gateStatus && !gateStatus.habitsDoneToday) return "habits"

  // 6) Walk plan engagement
  if (gateStatus && !gateStatus.walkPlanDoneAny) return "walkplan"

  // 7) Default home
  return "dashboard"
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
    { view: "leader", label: "Leader" },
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
  "https://storage.googleapis.com/msgsndr/vYqgPilfNu53zkQ5AEzm/media/695323bc7946d97bc9366881.png";

function AppHeader({ profile }: { profile: Profile | null }) {
  return (
    <header className="bg-white border-b border-gray-200 px-4 py-4">
      <div className="max-w-4xl mx-auto flex items-center justify-between">
        <div className="flex items-center gap-3">
          <img
            src={LOGO}
            alt="Troika Ministries Logo"
            className="h-9 w-auto object-contain"
          />
          <div>
            <h1 className="text-lg font-semibold text-gray-900">TaMOS</h1>
            {profile?.displayName && (
              <p className="text-sm text-gray-600">
                Welcome, {profile.displayName}
              </p>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}

function MiniFormationHeader({
  intelligence,
  nextView,
  onGo,
}: {
  intelligence: FormationIntelligence | null
  nextView: View
  onGo: (v: View) => void
}) {
const title = intelligence
  ? intelligence.stage.replace(/-/g, " ").replace(/\b\w/g, c => c.toUpperCase())
  : "Awaiting First Check-in"
  const subtitle = intelligence ? intelligence.stageDescription : "Complete a check-in to begin your formation loop."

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
  )
}

// ============================================================================
// SUPPORT COMPONENTS (DROP-IN)
// ============================================================================

function FormationLoopMapPro({
  intelligence,
}: {
  intelligence: FormationIntelligence | null
}) {
  if (!intelligence) return null

  const stages: { key: FormationStage; label: string }[] = [
    { key: "crisis-stabilization", label: "Stabilize" },
    { key: "acute-stabilization", label: "Ground" },
    { key: "re-alignment", label: "Realign" },
    { key: "strengthening", label: "Strengthen" },
  ]

  return (
    <div className="bg-white rounded-lg shadow p-4 space-y-3">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="text-xs text-gray-500">FORMATION LOOP</div>
          <div className="text-sm font-semibold text-gray-900">
            {intelligence.stage.replace(/-/g, " ")}
          </div>
          <div className="text-xs text-gray-500">{intelligence.stageDescription}</div>
        </div>

        <div className="text-right">
          <div className="text-xs text-gray-500">Trend</div>
          <div className="text-sm font-bold text-gray-900">{intelligence.trajectory.trend}</div>
        </div>
      </div>

      <div className="flex items-center justify-between gap-2">
        {stages.map((s, i) => {
          const active = intelligence.stage === s.key
          return (
            <div key={s.key} className="flex-1 flex items-center gap-2">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border ${
                  active
                    ? "bg-blue-600 text-white border-blue-700"
                    : "bg-gray-100 text-gray-500 border-gray-300"
                }`}
              >
                {i + 1}
              </div>
              <div className={`text-xs font-semibold ${active ? "text-blue-600" : "text-gray-500"}`}>
                {s.label}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

// ============================================================================
// FORMATION LOOP SYSTEM (DROP-IN)
// ============================================================================

type FormationLoopStep = {
  key: FormationStage
  label: string
  short: string
  view: View
}

const FORMATION_LOOP: FormationLoopStep[] = [
  { key: "crisis-stabilization", label: "Crisis Stabilization", short: "Stabilize", view: "support" },
  { key: "acute-stabilization", label: "Acute Stabilization", short: "Ground", view: "checkin" },
  { key: "re-alignment", label: "Re-Alignment", short: "Realign", view: "walkplan" },
  { key: "strengthening", label: "Strengthening", short: "Strengthen", view: "habits" },
]

function getLoopStepIndex(stage?: FormationStage) {
  if (!stage) return -1
  return FORMATION_LOOP.findIndex((s) => s.key === stage)
}

function FormationLoopSystem({
  stage,
  nextView,
  onGo,
  gateStatus,
}: {
  stage?: FormationStage
  nextView?: View | null
  onGo: (v: View) => void
  gateStatus?: GateStatus | null
}) {
  const activeIndex = getLoopStepIndex(stage)
  const next = nextView || (activeIndex >= 0 ? FORMATION_LOOP[activeIndex].view : "dashboard")

  const chips: { label: string; ok: boolean }[] = [
    { label: "Stability Gate", ok: !!gateStatus?.stabilityGate },
    { label: "Habits Today", ok: !!gateStatus?.habitsDoneToday },
    { label: "Assignment Today", ok: !!gateStatus?.assignmentDoneToday },
    { label: "Walk Plan Any", ok: !!gateStatus?.walkPlanDoneAny },
  ]

  return (
    <div className="space-y-3">
      <FormationLoopMapCard stage={stage} onGo={onGo} nextView={next} />

      <div className="bg-white rounded-lg shadow p-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <div className="text-xs text-gray-500">FORMATION PATH</div>
            <div className="text-sm font-semibold text-gray-900">
              Next recommended view:{" "}
              <span className="text-blue-600">{next}</span>
            </div>
          </div>

          <button
            onClick={() => onGo(next)}
            className="px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 transition"
          >
            Go
          </button>
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          {chips.map((c) => (
            <span
              key={c.label}
              className={`text-xs px-2 py-1 rounded-full border ${
                c.ok
                  ? "bg-green-50 text-green-700 border-green-200"
                  : "bg-gray-50 text-gray-600 border-gray-200"
              }`}
            >
              {c.ok ? "✓ " : "• "}
              {c.label}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}

function FormationLoopMapCard({
  stage,
  nextView,
  onGo,
}: {
  stage?: FormationStage
  nextView: View
  onGo: (v: View) => void
}) {
  const activeIndex = getLoopStepIndex(stage)

  return (
    <div className="bg-white rounded-lg shadow p-4">
      <div className="flex items-start justify-between gap-4 mb-3">
        <div>
          <div className="text-xs text-gray-500">FORMATION LOOP</div>
          <div className="text-sm font-semibold text-gray-900">
            {stage ? stage.replace("-", " ").replace("-", " ") : "Awaiting first check-in"}
          </div>
        </div>

        <span className="text-xs px-2 py-1 rounded-full border bg-gray-50 text-gray-700 border-gray-200">
          Loop v2.2
        </span>
      </div>

      <div className="flex items-center justify-between gap-2">
        {FORMATION_LOOP.map((s, i) => {
          const active = i === activeIndex
          const completed = activeIndex >= 0 && i < activeIndex
          const isNext = s.view === nextView

          return (
            <div key={s.key} className="flex-1">
              <button
                onClick={() => onGo(s.view)}
                className={`w-full rounded-lg p-3 border text-left transition ${
                  active
                    ? "border-blue-600 bg-blue-50"
                    : completed
                    ? "border-green-200 bg-green-50"
                    : "border-gray-200 bg-white hover:bg-gray-50"
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="text-xs text-gray-500">Step {i + 1}</div>

                  {active && (
                    <motion.span
                      initial={{ opacity: 0.3 }}
                      animate={{ opacity: 1 }}
                      transition={{ duration: 0.6, repeat: Infinity, repeatType: "reverse" }}
                      className="text-[10px] px-2 py-1 rounded-full bg-blue-600 text-white"
                    >
                      Active
                    </motion.span>
                  )}

                  {!active && completed && (
                    <span className="text-[10px] px-2 py-1 rounded-full bg-green-600 text-white">
                      Done
                    </span>
                  )}

                  {!active && !completed && isNext && (
                    <motion.span
                      initial={{ scale: 0.95, opacity: 0.6 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ duration: 0.5, repeat: Infinity, repeatType: "reverse" }}
                      className="text-[10px] px-2 py-1 rounded-full bg-yellow-400 text-black"
                    >
                      Next
                    </motion.span>
                  )}
                </div>

                <div className={`mt-1 text-sm font-bold ${active ? "text-blue-700" : "text-gray-900"}`}>
                  {s.short}
                </div>

                <div className="mt-1 text-xs text-gray-600">
                  Opens: <span className="font-semibold">{s.view}</span>
                </div>
              </button>

              {i < FORMATION_LOOP.length - 1 && (
                <div className="h-4 flex items-center justify-center">
                  <div className={`h-[2px] w-full ${completed ? "bg-green-400" : "bg-gray-200"}`} />
                </div>
              )}
            </div>
          )
        })}
      </div>

      <div className="mt-3 text-xs text-gray-500">
        Tip: This loop is your “path of formation” — stability first, then rhythm, then strengthening.
      </div>
    </div>
  )
}
function MilestoneBanner({ milestone }: { milestone?: Milestone }) {
  if (!milestone || !milestone.achieved) return null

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
  )
}
// Duplicate legacy formation routing removed to avoid a second routeFromFormation implementation.
// The canonical formation router (routeFromFormation) is declared earlier in this file.
// (Intentionally left blank — legacy duplicate removed.)
// ============================================================================
// MILESTONE CELEBRATION SYSTEM
// ============================================================================

function MilestoneCelebration({ milestone }: { milestone?: Milestone }) {
  if (!milestone || !milestone.achieved) return null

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

          <div className="text-sm text-gray-600">
            {milestone.description}
          </div>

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
  )
}

  // ================================
  // NAV + FORMATION ROUTING HANDLERS
  // ================================

  const handleNavigate = (nextView: View) => {
  if (nextView === view) return;
  setView(nextView);
  router.replace(`/?view=${nextView}`);
};

const ACTION_TO_VIEW: Record<NextBestStep["action"], View> = {
  support: "support",
  checkin: "checkin",
  walkplan: "walkplan",
  habits: "habits",
  assignments: "assignments",
}

const handleNextBestStepAction = (action: NextBestStep["action"]) => {
  handleNavigate(ACTION_TO_VIEW[action])
}
  const handleResetApp = () => {
    clearAllData();
    window.location.href = "/?view=setup";
  };

  const handleLoadDemoProfile = (key: string) => {
    const preset = DEMO_PROFILES[key];
    if (!preset) return;
    resetDemoData(preset);
  };

  // ================================
  // CORE STATE
  // ================================

  const [profile, setProfile] = useState<Profile | null>(null);
  const [checkIns, setCheckIns] = useState<CheckIn[]>([]);
  const [habits, setHabits] = useState<Habit[]>([]);
  const [walkPlan, setWalkPlan] = useState<WalkPlanTask[]>([]);
  const [milestones, setMilestones] = useState<Milestone[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [hydrated, setHydrated] = useState(false);

  const [displayName, setDisplayName] = useState("");
  const [context, setContext] = useState<Profile["context"]>("personal");
  const [role, setRole] = useState<Profile["role"]>("individual");
  const [accessCode, setAccessCode] = useState("");

  const [identityStability, setIdentityStability] = useState(7);
  const [distress, setDistress] = useState<Distress>("none");
  const [isolation, setIsolation] = useState<Isolation>("no");
  const [note, setNote] = useState("");

  const [habitNoteModal, setHabitNoteModal] = useState<{ habitId: string; note: string } | null>(null);
  const [taskNoteModal, setTaskNoteModal] = useState<{ taskId: string; note: string } | null>(null);

  const [assignmentResponse, setAssignmentResponse] = useState("");
  const [intelligence, setIntelligence] = useState<FormationIntelligence | null>(null);
  const [formationMemory, setFormationMemory] = useState<FormationMemory[]>([])
  const [formationAnalytics, setFormationAnalytics] = useState<any>(null)
  const [gateMetrics, setGateMetrics] = useState<GateMetrics | null>(null);
  const [gateStatus, setGateStatus] = useState<GateStatus | null>(null);

  const [inboxFilter, setInboxFilter] = useState<AlertStatus | "all">("all")
  const [levelFilter, setLevelFilter] = useState<"all" | "red" | "amber">("all")

// ================================
// FORMATION MEMORY + PATHWAYS
// ================================

const memory7 = useMemo(() => {
  if (!intelligence || !checkIns.length) return null
  return buildFormationMemory({ checkIns, intelligence, windowDays: 7 })
}, [checkIns, intelligence])

const recommendedPathway = useMemo(() => {
  if (!memory7) return null
  return recommendPathway(memory7)
}, [memory7])  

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

  if (allowed.includes(v)) {
    setView(v);
  }
}, [hydrated, searchParams, view]);

useEffect(() => {
  if (!hydrated || checkIns.length === 0) return;

  const intel = calculateFormationIntelligence(checkIns, habits);
  setIntelligence(intel);

  const metrics = calculateGateMetrics(checkIns);
  setGateMetrics(metrics);

  const status = calculateGateStatus(assignments, habits, walkPlan, metrics);
  setGateStatus(status);

}, [hydrated, checkIns, habits, assignments, walkPlan]);

useEffect(() => {
  if (!intelligence || !profile || checkIns.length === 0) return;

  const latest = checkIns[0];

  const alert = buildShepherdSignal({
    burnout: intelligence.burnout.risk,
    trend: intelligence.trajectory.trend,
    volatility: intelligence.volatility.pattern,
    condition: latest.condition,
    subjectId: profile.id,
    subjectName: profile.displayName,
  });

  if (alert) {
    setShepherdInbox((prev) => pushInboxAlert(prev, alert));
  }
}, [intelligence?.stage]);

  const mem7 = buildFormationMemory({ checkIns, intelligence: intel, windowDays: 7 })
  const mem14 = buildFormationMemory({ checkIns, intelligence: intel, windowDays: 14 })
  const mem30 = buildFormationMemory({ checkIns, intelligence: intel, windowDays: 30 })

const memory = [mem7, mem14, mem30]
setFormationMemory(memory)
setFormationAnalytics(buildFormationAnalytics(memory))

  const latest = checkIns[0] || null;

  const alert = buildShepherdSignal({
    burnout: intel.burnout.risk,
    trend: intel.trajectory.trend,
    volatility: intel.volatility.pattern,
    condition: latest?.condition || "stable",
    subjectId: profile?.id || "unknown",
    subjectName: profile?.displayName || "Unknown",
  });

  if (alert) {
    setShepherdInbox((prev) => pushInboxAlert(prev, alert));
  }

  const metrics = calculateGateMetrics(checkIns);
  setGateMetrics(metrics);

  const status = calculateGateStatus(assignments, habits, walkPlan, metrics);
  setGateStatus(status);

}, [checkIns, habits, assignments, walkPlan, profile]);

  useEffect(() => {
  if (!shepherdAlert) return;

  // Only store amber / red alerts (prevents noise)
  if (shepherdAlert.level === "amber" || shepherdAlert.level === "red") {
    pushLeaderAlert(shepherdAlert);
  }
  // eslint-disable-next-line react-hooks/exhaustive-deps
}, [shepherdAlert?.id]);

useEffect(() => {
  if (!hydrated) return

  const updated = assignShepherd(shepherdInbox, SHEPHERD_TEAM)
  setShepherdInbox(updated)

  saveShepherdInbox(updated)
}, [hydrated, shepherdInbox])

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
      handleNavigate("dashboard")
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

    handleNavigate(newCheckIn.condition === "crisis" ? "support" : "dashboard")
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
  const todaysAssignment = getTodaysAssignment(assignments);
  if (!todaysAssignment) return;

  const updatedAssignments = assignments.map((a) =>
    a.id === todaysAssignment.id
      ? {
          ...a,
          completed: true,
          completedAt: new Date().toISOString(),
          userResponse: assignmentResponse.trim() || undefined,
        }
      : a
  );

  saveAssignments(updatedAssignments);
  setAssignments(updatedAssignments);
  setAssignmentResponse("");

  // Smart formation routing after assignment completion
  const latest = checkIns[0] || null;

  if (!latest) {
    handleNavigate("dashboard");
  return;
}

const next = computeNextBestStep(
  latest.condition,
  getTodaysAssignment(updatedAssignments),
  intelligence || undefined
);

handleNextBestStepAction(next.action);
};

// ================================
// SHEPHERD INBOX STATE
// ================================

const [shepherdInbox, setShepherdInbox] = useState<ShepherdInboxItem[]>([])

useEffect(() => {
  const loaded = loadShepherdInbox()
  const withAuto = applyAutoFollowUp(loaded)
  setShepherdInbox(withAuto)
  saveShepherdInbox(withAuto)
}, [])


// ================================
// SHEPHERD ALERT ENGINE (CANONICAL)
// ================================

const [shepherdAlert, setShepherdAlert] = useState<ShepherdAlert | null>(null)

useEffect(() => {
  if (!profile || !checkIns.length || !intelligence) return

  const alert = buildShepherdAlert({
    profile,
    latestCheckIn: checkIns[0],
    intelligence,
  })

  setShepherdAlert(alert)
}, [profile, checkIns, intelligence])

useEffect(() => {
  if (!shepherdAlert) return
  if (shepherdAlert.level === "amber" || shepherdAlert.level === "red") {
    setShepherdInbox((prev) =>
      applyAutoFollowUp(upsertInboxFromAlert(prev, shepherdAlert))
    )
  }
}, [shepherdAlert?.id])

// ============================================================================
// SHEPHERD FOLLOW-UP SCHEDULER (DROP-IN) — v1
// Adds: auto follow-up timestamps + overdue highlighting + daily digest helper
// ============================================================================

type FollowUpRule = {
  level: AlertLevel
  status: AlertStatus
  hoursUntilFollowUp: number
}

const FOLLOW_UP_RULES: FollowUpRule[] = [
  { level: "red", status: "new", hoursUntilFollowUp: 1 },
  { level: "red", status: "acknowledged", hoursUntilFollowUp: 6 },
  { level: "red", status: "in_progress", hoursUntilFollowUp: 24 },

  { level: "amber", status: "new", hoursUntilFollowUp: 12 },
  { level: "amber", status: "acknowledged", hoursUntilFollowUp: 24 },
  { level: "amber", status: "in_progress", hoursUntilFollowUp: 48 },
]

function addHoursISO(baseISO: string, hours: number): string {
  const d = new Date(baseISO)
  d.setHours(d.getHours() + hours)
  return d.toISOString()
}

function isOverdue(followUpAt?: string): boolean {
  if (!followUpAt) return false
  return new Date(followUpAt).getTime() <= Date.now()
}

function computeAutoFollowUpAt(item: ShepherdInboxItem): string | null {
  if (item.status === "resolved" || item.status === "dismissed") return null
  if (item.alert.level !== "red" && item.alert.level !== "amber") return null

  const rule = FOLLOW_UP_RULES.find((r) => r.level === item.alert.level && r.status === item.status)
  if (!rule) return null

  // anchor: use updatedAt for status-driven followups (last action)
  return addHoursISO(item.updatedAt || item.createdAt, rule.hoursUntilFollowUp)
}

function applyAutoFollowUp(inbox: ShepherdInboxItem[]): ShepherdInboxItem[] {
  const now = new Date().toISOString()
  let changed = false

  const updated = inbox.map((item) => {
    // do not mutate resolved/dismissed followups
    if (item.status === "resolved" || item.status === "dismissed") {
      // optional: clear followUpAt when closed
      if (item.followUpAt) {
        changed = true
        return { ...item, followUpAt: undefined, updatedAt: now }
      }
      return item
    }

    // compute recommended follow-up
    const auto = computeAutoFollowUpAt(item)
    if (!auto) return item

    // if missing OR if auto is sooner than existing (tighten schedule)
    if (!item.followUpAt || new Date(auto).getTime() < new Date(item.followUpAt).getTime()) {
      changed = true
      return { ...item, followUpAt: auto, updatedAt: now }
    }

    return item
  })

  return changed ? updated : inbox
}

function getDueFollowUps(inbox: ShepherdInboxItem[], withinHours: number = 24): ShepherdInboxItem[] {
  const now = Date.now()
  const cutoff = now + withinHours * 60 * 60 * 1000

  return inbox
    .filter((i) => i.status !== "resolved" && i.status !== "dismissed")
    .filter((i) => i.followUpAt)
    .filter((i) => {
      const t = new Date(i.followUpAt!).getTime()
      return t <= cutoff
    })
    .sort((a, b) => new Date(a.followUpAt!).getTime() - new Date(b.followUpAt!).getTime())
}

function bumpFollowUp(inbox: ShepherdInboxItem[], id: string, hoursFromNow: number): ShepherdInboxItem[] {
  const now = new Date().toISOString()
  const next = addHoursISO(now, hoursFromNow)
  return inbox.map((i) =>
    i.id === id ? { ...i, followUpAt: next, updatedAt: now } : i
  )
}

// ============================================================================
// REQUIRED: Call this after any inbox mutation + after alert upsert
// ============================================================================

// 1) After upsertInboxFromAlert
// setShepherdInbox(prev => applyAutoFollowUp(upsertInboxFromAlert(prev, shepherdAlert)))

// 2) Also run once on hydrate (loads old inbox and ensures followups exist)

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
  <MiniFormationHeader intelligence={intelligence} onGo={handleNavigate} nextView={nextView ?? "dashboard"} />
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
                  onClick={() => handleNavigate("dashboard")}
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
                  onClick={() => handleNavigate("dashboard")}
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
                onClick={() => handleNavigate("checkin")}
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
<MiniFormationHeader intelligence={intelligence} onGo={handleNavigate} nextView={nextView ?? "dashboard"} />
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
    displayNextBestStep = computeNextBestStep(
      latestCheckIn.condition,
      todaysAssignment,
      intelligence || undefined
    )
  }

  const nextView = latestCheckIn
    ? routeFromFormation({
        condition: latestCheckIn.condition,
        todaysAssignment,
        intelligence,
        gateStatus,
      })
    : null

  const priorityStyle = displayNextBestStep
    ? getPriorityStyling(displayNextBestStep.priority)
    : null

  const habitsCompletedToday = habits.filter((h) => isHabitCompletedToday(h)).length
  const walkPlanCompleted = walkPlan.filter((t) => t.completed).length
  const achievedMilestone = milestones.find((m) => m.achieved)

  const currentLevelAllowed =
    profile && gateStatus ? getCurrentLevelAllowed(profile, gateStatus) : 1

  const priorityStyles: Record<NextBestStep["priority"], string> = {
    critical: "bg-red-600 text-white border-red-700",
    high: "bg-orange-500 text-white border-orange-600",
    medium: "bg-yellow-400 text-black border-yellow-500",
    low: "bg-green-500 text-white border-green-600",
  }

    return (
    <main className="min-h-screen bg-gray-50">
<>
  <AppHeader profile={profile} />
  {latestCheckIn && (
    <MiniFormationHeader
      intelligence={intelligence}
      onGo={handleNavigate}
      nextView={nextView ?? "dashboard"}
    />
  )}
</>
      <TopNav currentView={view} onNavigate={handleNavigate} />

      <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
        {/* Milestone Banner (Animated) */}
        <MilestoneBanner milestone={achievedMilestone} />
        <MilestoneCelebration milestone={achievedMilestone} />

        {/* Formation Loop System (show after first check-in) */}
{latestCheckIn && (
  <div className="space-y-4">
    <FormationLoopMapPro intelligence={intelligence} />
    <FormationLoopSystem
      stage={intelligence?.stage}
      nextView={nextView}
      onGo={handleNavigate}
      gateStatus={gateStatus}
    />
  </div>
)}
        {/* Next Best Step */}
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
              onClick={() => handleNextBestStepAction(displayNextBestStep.action)}
              className="bg-white text-green-700 border border-white px-6 py-2 rounded-lg font-semibold hover:bg-gray-100 transition shadow"
            >
              Continue
            </button>
          </div>
        )}

        {/* Metrics Grid */}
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
            <div className="text-xl font-bold text-orange-600">
              {achievedMilestone ? "✓ Achieved" : "In Progress"}
            </div>
          </div>
        </div>

        {/* Reset */}
        <div className="bg-white rounded-lg shadow p-4 flex items-center justify-between">
          <div className="text-sm text-gray-700">
            Need a fresh start? <span className="text-gray-500">This resets local demo data.</span>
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
  )
}

// ========================================================================
// LEADER DASHBOARD VIEW
// ========================================================================

if (view === "leader") {
  return (
    <main className="min-h-screen bg-gray-50">
      <AppHeader profile={profile} />
      <MiniFormationHeader
        intelligence={intelligence}
        onGo={handleNavigate}
        nextView="dashboard"
      />
      <TopNav currentView={view} onNavigate={handleNavigate} />

      <div className="max-w-5xl mx-auto px-4 py-8">
        <ShepherdDashboard />
      </div>
    </main>
  )
}

  const dueNext24 = getDueFollowUps(filteredInbox, 24)

  return (
    <main className="min-h-screen bg-gray-50">
      <AppHeader profile={profile} />
      <MiniFormationHeader
        intelligence={intelligence}
        onGo={handleNavigate}
        nextView={nextView ?? "dashboard"}
      />
      <TopNav currentView={view} onNavigate={handleNavigate} />

      <div className="max-w-5xl mx-auto px-4 py-8 space-y-6">
        <h2 className="text-2xl font-bold">Leader Dashboard</h2>

        {/* Follow-ups Due */}
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold">Follow-ups Due (next 24h)</h3>
            <span className="text-xs px-2 py-1 rounded border bg-gray-50">
              {dueNext24.length}
            </span>
          </div>

          {dueNext24.length === 0 ? (
            <div className="mt-3 text-sm text-gray-600">No follow-ups due soon.</div>
          ) : (
            <div className="mt-4 space-y-3">
              {dueNext24.slice(0, 6).map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3 border border-gray-200 rounded-lg p-3"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-gray-900 truncate">
                      {item.alert.subjectName}
                    </div>
                    <div className="text-xs text-gray-600 truncate">
                      {item.alert.level.toUpperCase()} • {item.status.replace("_", " ")}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {item.followUpAt && (
                      <span
                        className={`text-[10px] px-2 py-1 rounded-full border ${
                          isOverdue(item.followUpAt)
                            ? "bg-red-50 text-red-700 border-red-200"
                            : "bg-yellow-50 text-yellow-800 border-yellow-200"
                        }`}
                      >
                        {isOverdue(item.followUpAt) ? "Overdue" : "Due Soon"} •{" "}
                        {formatDate(item.followUpAt)}
                      </span>
                    )}

                    <button
                      onClick={() =>
                        setShepherdInbox((prev) => bumpFollowUp(prev, item.id, 24))
                      }
                      className="text-xs px-3 py-2 rounded-lg border border-gray-300 hover:bg-gray-50"
                    >
                      Snooze 24h
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Shepherd Alerts Panel */}
        <div
          className={`rounded-lg shadow p-6 border-2 ${
            shepherdAlert?.level === "red"
              ? "bg-red-50 border-red-300"
              : shepherdAlert?.level === "amber"
              ? "bg-orange-50 border-orange-300"
              : shepherdAlert?.level === "yellow"
              ? "bg-yellow-50 border-yellow-300"
              : "bg-green-50 border-green-300"
          }`}
        >
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-lg font-bold">Shepherd Alert</h3>
            <span className="text-sm font-semibold uppercase">
              {shepherdAlert?.level}
            </span>
          </div>

          <ul className="list-disc list-inside text-sm space-y-1 mb-3">
            {shepherdAlert?.reasons.map((r, i) => (
              <li key={i}>{r}</li>
            ))}
          </ul>

          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold">Current Shepherd Alert</h3>
              <span className="text-xs px-2 py-1 rounded border">
                {shepherdAlert?.level.toUpperCase()}
              </span>
            </div>

            <ul className="mt-3 text-sm list-disc list-inside space-y-1">
              {shepherdAlert?.reasons.map((r, i) => (
                <li key={i}>{r}</li>
              ))}
            </ul>

            <div className="mt-4 text-sm">
              <div className="font-semibold mb-1">Scripture Anchors</div>
              <ul className="list-disc list-inside space-y-1">
                {shepherdAlert?.scripture.map((s, i) => (
                  <li key={i}>
                    {s.ref} — {s.theme}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow mt-4">
            <h3 className="font-semibold">Recommended Discipleship Pathway</h3>

            <div className="mt-2 text-lg font-bold">
              {recommendedPathway?.title}
            </div>

            <div className="text-sm text-gray-600">
              {recommendedPathway?.description}
            </div>

            <div className="mt-4 text-sm">
              <div className="font-semibold mb-1">Scripture Arc</div>
              <div className="flex flex-wrap gap-2">
                {recommendedPathway?.scriptureArc?.map((ref) => (
                  <span key={ref} className="text-xs px-2 py-1 rounded border bg-gray-50">
                    {ref}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="bg-white rounded p-4 text-sm mt-4">
            <div className="font-semibold mb-2">Recommended Actions:</div>
            <ul className="list-disc list-inside space-y-1">
              {shepherdAlert?.recommendedActions?.steps?.map((s, i) => (
                <li key={i}>{s}</li>
              ))}
            </ul>
          </div>
        </div>

        {/* Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white p-5 rounded-lg shadow">
            <div className="text-sm text-gray-500">Total Check-ins</div>
            <div className="text-3xl font-bold text-blue-600">{checkIns.length}</div>
          </div>

          <div className="bg-white p-5 rounded-lg shadow">
            <div className="text-sm text-gray-500">Burnout Risk</div>
            <div
              className={`text-3xl font-bold ${
                intelligence?.burnout.risk === "high"
                  ? "text-red-600"
                  : intelligence?.burnout.risk === "medium"
                  ? "text-orange-500"
                  : "text-green-600"
              }`}
            >
              {intelligence?.burnout.risk.toUpperCase()}
            </div>
          </div>

          <div className="bg-white p-5 rounded-lg shadow">
            <div className="text-sm text-gray-500">Trajectory</div>
            <div className="text-3xl font-bold text-purple-600">
              {intelligence?.trajectory.trend}
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="font-semibold mb-3">Formation Intelligence</h3>

          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              7 Day Avg: <b>{intelligence?.trajectory.sevenDayAverage}</b>
            </div>
            <div>
              14 Day Avg: <b>{intelligence?.trajectory.fourteenDayAverage}</b>
            </div>
            <div>
              7 Day Slope: <b>{String(intelligence?.trajectory.sevenDaySlope)}</b>
            </div>
            <div>
              Volatility: <b>{intelligence?.volatility.pattern}</b>
            </div>
          </div>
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
      <MiniFormationHeader intelligence={intelligence} onGo={handleNavigate} nextView={nextView ?? "dashboard"} />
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
      <MiniFormationHeader intelligence={intelligence} onGo={handleNavigate} nextView={nextView ?? "dashboard"} />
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
      <MiniFormationHeader intelligence={intelligence} onGo={handleNavigate} nextView={nextView ?? "dashboard"} />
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
    )
  }

  // ========================================================================
  // PROFILE VIEW
  // ========================================================================

if (view === "profile") {
  return (
    <main className="min-h-screen bg-gray-50">
      <AppHeader profile={profile} />
      <MiniFormationHeader intelligence={intelligence} onGo={handleNavigate} nextView={nextView ?? "dashboard"} />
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
    )
  }
    // ========================================================================
    // FALLBACK
    // ========================================================================
  
    return (
<main className="min-h-screen bg-gray-50">
  <AppHeader profile={profile} />
  <MiniFormationHeader intelligence={intelligence} onGo={handleNavigate} nextView={nextView ?? "dashboard"} />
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
    )
  }