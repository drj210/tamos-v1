import { prisma } from "@/lib/prisma";
import { evaluateAlertLevel, getFollowUpTime } from "./alerts";
import { getScriptureResponse, getShepherdActions } from "./shepherding";
import type {
  IdentityTrend,
  FormationCondition,
  BurnoutRisk,
  DistressLevel,
  IsolationLevel,
  AlertStatus,
} from "@prisma/client";

type ScoreData = {
  score: number;
  band: FormationCondition | string;
  burnoutRisk: BurnoutRisk;
  distress: DistressLevel;
  isolation?: IsolationLevel;
  displayName: string;
  [key: string]: unknown;
};

type GenerateShepherdAlertInput = {
  userId: string;
  leaderId: string;
  scoreData: ScoreData;
  trajectory?: IdentityTrend;
};

// Helper: ensure Json fields are plain JSON (no Dates/Maps/etc.)
function toJsonSafe(value: unknown) {
  return JSON.parse(JSON.stringify(value));
}

export async function generateShepherdAlert({
  userId,
  leaderId,
  scoreData,
  trajectory,
}: GenerateShepherdAlertInput) {
  const level = evaluateAlertLevel({
    score: scoreData.score,
    band: scoreData.band,
    burnout: scoreData.burnoutRisk,
    distress: scoreData.distress,
    isolation: scoreData.isolation,
    trajectory,
  });

  if (level === "GREEN") return null;

  const followUpAt = getFollowUpTime(level);

  // Prisma enum value (matches your schema)
  const status: AlertStatus = "NEW";

  return prisma.shepherdInboxItem.create({
    data: {
      leaderId,
      subjectId: userId,
      subjectName: scoreData.displayName,
      level,
      status,
      reasons: toJsonSafe(scoreData),
      scripture: toJsonSafe(getScriptureResponse(level)),
      actions: toJsonSafe(getShepherdActions(level)),
      followUpAt,
    },
  });
}