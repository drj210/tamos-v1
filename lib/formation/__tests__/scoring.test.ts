import { describe, it, expect } from "vitest";
import { calculateFormationScore } from "../scoring";
import {
  DistressLevel,
  IsolationLevel,
  BurnoutRisk,
  FormationCondition
} from "@prisma/client";

describe("calculateFormationScore", () => {
  it("returns THRIVING band for healthy formation", () => {
    const checkIn: any = {
      identityStability: 85,
      distress: DistressLevel.NONE,
      isolation: IsolationLevel.NO,
      burnoutRisk: BurnoutRisk.LOW,
      condition: FormationCondition.STABLE,
      volatility: null
    };

    const result = calculateFormationScore(checkIn);

    expect(result.score).toBeGreaterThan(70);
    expect(result.band).toBe("THRIVING");
  });

  it("returns CRISIS band for crisis formation", () => {
    const checkIn: any = {
      identityStability: 30,
      distress: DistressLevel.SEVERE,
      isolation: IsolationLevel.YES,
      burnoutRisk: BurnoutRisk.HIGH,
      condition: FormationCondition.CRISIS,
      volatility: "ERRATIC"
    };

    const result = calculateFormationScore(checkIn);

    expect(result.score).toBeLessThan(40);
    expect(result.band).toBe("CRISIS");
  });
});
