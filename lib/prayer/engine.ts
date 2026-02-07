import { prisma } from "@/lib/prisma";
import { selectPrayerTeam } from "./routing";
import type { AlertLevel } from "@prisma/client";

type PrayerCoveringInput = {
  level: AlertLevel;
  subjectId?: string | null;
  subjectName?: string | null;
  reasons?: unknown;
};

export async function generatePrayerCovering(alert: PrayerCoveringInput) {
  const team = selectPrayerTeam(alert.level);

  const subjectName = alert.subjectName ?? "Unknown";
  const description =
    typeof alert.reasons === "string"
      ? alert.reasons
      : alert.reasons
      ? JSON.stringify(alert.reasons)
      : "Prayer covering requested based on alert signals.";

  return prisma.prayerRequest.create({
    data: {
      userId: alert.subjectId ?? null,
      category: "Shepherd Alert Covering",
      urgency: alert.level,
      description: `Covering for: ${subjectName}. Signals: ${description}`,
      assignedTeam: team,
      // If your schema uses a PrayerStatus enum, keep this line ONLY if it exists.
      // Otherwise remove it (or set a string field if that's what you have).
      // status: "OPEN",
    },
  });
}
