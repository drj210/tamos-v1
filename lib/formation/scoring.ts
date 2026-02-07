import type {
  BurnoutRisk,
  DistressLevel,
  IsolationLevel,
  VolatilityPattern,
} from "@prisma/client";

export type CheckInInput = {
  identityStability: number;
  distress: DistressLevel;
  isolation: IsolationLevel;
  burnoutRisk: BurnoutRisk;
  volatility?: VolatilityPattern | null;
};

export type FormationScoreResult = {
  score: number;
  band: string;
  identity: number;
  distress: number;
  isolation: number;
  burnout: number;
  volatility: number;
};

const distressMap: Record<DistressLevel, number> = {
  NONE: 10,
  MILD: 30,
  MODERATE: 60,
  SEVERE: 90,
};

const isolationMap: Record<IsolationLevel, number> = {
  NO: 10,
  MAYBE: 50,
  YES: 90,
};

const burnoutMap: Record<BurnoutRisk, number> = {
  LOW: 20,
  MEDIUM: 55,
  HIGH: 85,
};

const volatilityMap: Record<VolatilityPattern, number> = {
  STABLE: 15,
  FLUCTUATING: 50,
  ERRATIC: 85,
};

export function scoreCheckIn(checkIn: CheckInInput): Omit<FormationScoreResult, "band"> {
  const identity = Math.max(0, Math.min(100, checkIn.identityStability));

  const distress = distressMap[checkIn.distress];
  const isolation = isolationMap[checkIn.isolation];
  const burnout = burnoutMap[checkIn.burnoutRisk];
  const volatility = volatilityMap[checkIn.volatility ?? "STABLE"];

  // Weighted score (higher is healthier)
  const score = Math.max(
    0,
    Math.min(
      100,
      Math.round(
        identity * 0.4 +
          (100 - distress) * 0.25 +
          (100 - isolation) * 0.15 +
          (100 - burnout) * 0.15 +
          (100 - volatility) * 0.05
      )
    )
  );

  return { score, identity, distress, isolation, burnout, volatility };
}

function scoreToBand(score: number): string {
  if (score < 40) return "CRISIS";
  if (score < 55) return "DISTRESSED";
  if (score < 70) return "DRIFTING";
  return "STABLE";
}

/**
 * ✅ This is the function your API routes are importing.
 * It wraps scoreCheckIn and adds a band.
 */
export function calculateFormationScore(checkIn: CheckInInput): FormationScoreResult {
  const base = scoreCheckIn(checkIn);
  const band = scoreToBand(base.score);
  return { ...base, band };
}
