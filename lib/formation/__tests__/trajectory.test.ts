import { describe, it, expect } from "vitest";
import { calculateTrajectory } from "../trajectory";
import { IdentityTrend } from "@prisma/client";

describe("calculateTrajectory", () => {
  it("detects improving trajectory", () => {
    const scores = [40, 45, 55, 60, 68, 72];
    const trend = calculateTrajectory(scores);

    expect(trend?.trajectory).toBe(IdentityTrend.IMPROVING);
    expect(trend?.slope).toBeGreaterThan(0);
  });

  it("detects declining trajectory", () => {
    const scores = [75, 70, 65, 60, 52];
    const trend = calculateTrajectory(scores);

    expect(trend?.trajectory).toBe(IdentityTrend.DECLINING);
  });

  it("returns null when data is insufficient", () => {
    const trend = calculateTrajectory([60]);
    expect(trend).toBeNull();
  });
});
