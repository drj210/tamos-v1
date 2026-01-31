import { AlertLevel, DistressLevel, IsolationLevel } from "@prisma/client";

const order: AlertLevel[] = [
  AlertLevel.GREEN,
  AlertLevel.YELLOW,
  AlertLevel.AMBER,
  AlertLevel.RED
];

function clamp(level: AlertLevel) {
  return order[Math.max(0, Math.min(order.length - 1, order.indexOf(level)))];
}

function baseLevelFromBand(band: string): AlertLevel {
  switch (band) {
    case "THRIVING":
    case "STABLE":
      return AlertLevel.GREEN;
    case "DRIFTING":
      return AlertLevel.YELLOW;
    case "DISTRESSED":
      return AlertLevel.AMBER;
    case "CRISIS":
    default:
      return AlertLevel.RED;
  }
}

export async function generateShepherdAlert({
  userId,
  leaderId,
  subjectName,
  score,
  checkIn,
  trajectory,
  dryRun = false
}: any) {
  let level = baseLevelFromBand(score.band);

  // escalation
  if (checkIn.isolation === IsolationLevel.YES) {
    level = order[order.indexOf(level) + 1] ?? AlertLevel.RED;
  }

  if (checkIn.distress === DistressLevel.SEVERE) {
    level = order[order.indexOf(level) + 1] ?? AlertLevel.RED;
  }

  // de-escalation
  if (trajectory === "IMPROVING") {
    level = order[order.indexOf(level) - 1] ?? AlertLevel.GREEN;
  }

  level = clamp(level);

  return {
    leaderId,
    subjectId: userId,
    subjectName,
    level,
    reasons: {
      band: score.band,
      distress: checkIn.distress,
      isolation: checkIn.isolation,
      trajectory
    }
  };
}
