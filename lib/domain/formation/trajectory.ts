// /lib/formation/trajectory.ts

import type { CheckIn, IdentityTrajectory } from "@/lib/types/types";

export function calculateTrajectory(checkIns: CheckIn[]): IdentityTrajectory {
  if (checkIns.length === 0) {
    return {
      sevenDayAverage: 0,
      fourteenDayAverage: 0,
      sevenDaySlope: "n/a",
      fourteenDaySlope: "n/a",
      trend: "insufficient-data",
    };
  }

  const last7 = checkIns.slice(0, Math.min(7, checkIns.length));
  const last14 = checkIns.slice(0, Math.min(14, checkIns.length));

  const avg = (arr: CheckIn[]) => arr.reduce((s, c) => s + c.identityStability, 0) / arr.length;

  const sevenAvg = avg(last7);
  const fourteenAvg = avg(last14);

  if (checkIns.length < 3) {
    return {
      sevenDayAverage: Math.round(sevenAvg * 10) / 10,
      fourteenDayAverage: Math.round(fourteenAvg * 10) / 10,
      sevenDaySlope: "n/a",
      fourteenDaySlope: "n/a",
      trend: "insufficient-data",
    };
  }

  const simpleSlope3 = (arr: CheckIn[]) => {
    if (arr.length < 3) return 0;
    const last3 = arr.slice(0, 3).reverse();
    return (last3[2].identityStability - last3[0].identityStability) / 2;
  };

  const sevenSlope = simpleSlope3(last7);
  const fourteenSlope = last14.length >= 3 ? simpleSlope3(last14) : 0;

  let trend: IdentityTrajectory["trend"] = "stable";
  if (sevenSlope > 0.5) trend = "improving";
  else if (sevenSlope < -0.5) trend = "declining";

  return {
    sevenDayAverage: Math.round(sevenAvg * 10) / 10,
    fourteenDayAverage: Math.round(fourteenAvg * 10) / 10,
    sevenDaySlope: Math.round(sevenSlope * 100) / 100,
    fourteenDaySlope: last14.length >= 3 ? Math.round(fourteenSlope * 100) / 100 : "n/a",
    trend,
  };
}