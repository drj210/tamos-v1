import type { IdentityTrend } from "@prisma/client";

export type TrajectoryResult = {
  trajectory: IdentityTrend;
  slope: number;
  confidence: number;
};

/**
 * Calculates a simple trajectory signal from recent formation scores.
 * - slope: last - first
 * - confidence: based on sample size (0–100)
 */
export function calculateTrajectory(scores: number[]): TrajectoryResult {
  if (!Array.isArray(scores) || scores.length < 2) {
    return { trajectory: "INSUFFICIENT_DATA", slope: 0, confidence: 0 };
  }

  const slope = scores[scores.length - 1] - scores[0];

  let trajectory: IdentityTrend = "STABLE";
  if (slope > 10) trajectory = "IMPROVING";
  if (slope < -10) trajectory = "DECLINING";

  // crude confidence: more points -> higher confidence
  const confidence = Math.max(10, Math.min(100, scores.length * 20));

  return { trajectory, slope, confidence };
}
