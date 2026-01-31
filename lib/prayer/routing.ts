import type { AlertLevel } from "@prisma/client";

export function selectPrayerTeam(level: AlertLevel): string {
  switch (level) {
    case "RED":
      return "crisis_intercessors";
    case "AMBER":
      return "care_team";
    case "YELLOW":
      return "encouragement_team";
    default:
      return "general_covering";
  }
}
