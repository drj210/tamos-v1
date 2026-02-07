import type { ShepherdAlert } from "@/lib/types/types";

export type ShepherdRole = "pastor" | "elder" | "leader" | "care";

export function routeAlert(alert: ShepherdAlert): ShepherdRole {
  if (alert.level === "red") return "pastor";
  if (alert.level === "amber") return "elder";
  if (alert.level === "yellow") return "leader";
  return "care";
}
