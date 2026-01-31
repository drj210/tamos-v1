import type { FormationCondition } from "@prisma/client";

export type Pathway =
  | "stabilization"
  | "restoration"
  | "reengagement"
  | "discipleship";

type Band = FormationCondition | "VULNERABLE" | string;

export function getPathway(condition: FormationCondition, band: Band): Pathway {
  if (condition === "CRISIS" || band === "CRISIS") return "stabilization";

  if (condition === "DISTRESSED" || band === "DISTRESSED") return "restoration";

  if (
    condition === "DRIFTING" ||
    band === "VULNERABLE" ||
    band === "DRIFTING"
  ) {
    return "reengagement";
  }

  return "discipleship";
}
