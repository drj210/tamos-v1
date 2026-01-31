import { describe, it, expect } from "vitest";
import { generateShepherdAlert } from "../alertEngine";
import { AlertLevel, FormationCondition, DistressLevel, IsolationLevel, BurnoutRisk } from "@prisma/client";

const baseScore = (band: string) => ({
  score: band === "CRISIS" ? 35 : band === "DISTRESSED" ? 45 : band === "DRIFTING" ? 60 : 80,
  band,
  identity: 70,
  distress: 60,
  isolation: 60,
  burnout: 60,
  volatility: 60
});

const baseCheckIn = (overrides: Partial<any> = {}) => ({
  condition: FormationCondition.STABLE,
  distress: DistressLevel.MILD,
  isolation: IsolationLevel.NO,
  burnoutRisk: BurnoutRisk.LOW,
  volatility: "STABLE",
  ...overrides
});

describe("generateShepherdAlert", () => {
  it("maps THRIVING to GREEN", async () => {
    const alert = await generateShepherdAlert({
      userId: "u1",
      leaderId: "l1",
      subjectName: "Test",
      score: baseScore("THRIVING"),
      checkIn: baseCheckIn(),
      trajectory: "STABLE",
      dryRun: true
    });

    expect(alert.level).toBe(AlertLevel.GREEN);
  });

  it("maps DRIFTING to YELLOW", async () => {
    const alert = await generateShepherdAlert({
      userId: "u1",
      leaderId: "l1",
      subjectName: "Test",
      score: baseScore("DRIFTING"),
      checkIn: baseCheckIn(),
      trajectory: "STABLE",
      dryRun: true
    });

    expect(alert.level).toBe(AlertLevel.YELLOW);
  });

  it("escalates DISTRESSED to RED when isolation is YES", async () => {
    const alert = await generateShepherdAlert({
      userId: "u1",
      leaderId: "l1",
      subjectName: "Test",
      score: baseScore("DISTRESSED"),
      checkIn: baseCheckIn({ isolation: IsolationLevel.YES }),
      trajectory: "STABLE",
      dryRun: true
    });

    expect(alert.level).toBe(AlertLevel.RED);
  });

  it("de-escalates alert when trajectory is IMPROVING", async () => {
    const alert = await generateShepherdAlert({
      userId: "u1",
      leaderId: "l1",
      subjectName: "Test",
      score: baseScore("DISTRESSED"),
      checkIn: baseCheckIn(),
      trajectory: "IMPROVING",
      dryRun: true
    });

    expect([AlertLevel.YELLOW, AlertLevel.GREEN]).toContain(alert.level);
  });

  it("never produces lower than GREEN or higher than RED", async () => {
    const alert = await generateShepherdAlert({
      userId: "u1",
      leaderId: "l1",
      subjectName: "Test",
      score: baseScore("CRISIS"),
      checkIn: baseCheckIn({ distress: DistressLevel.SEVERE, isolation: IsolationLevel.YES }),
      trajectory: "DECLINING",
      dryRun: true
    });

    expect(alert.level).toBe(AlertLevel.RED);
  });
});
