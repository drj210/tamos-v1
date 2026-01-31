import { prisma } from "@/lib/prisma";
import { calculateFormationScore } from "@/lib/formation/scoring";
import { calculateTrajectory } from "@/lib/formation/trajectory";
import { generateShepherdAlert } from "@/lib/formation/alertEngine";
import { assignDiscipleshipPathway } from "@/lib/formation/assignmentEngine";

export async function POST(req: Request) {
  const { userId, leaderId } = await req.json();

  // 1. Get latest check-in
  const checkIn = await prisma.checkIn.findFirst({
    where: { userId },
    orderBy: { createdAt: "desc" }
  });

  if (!checkIn) {
    return Response.json({ error: "No check-in found" }, { status: 404 });
  }

  // 2. Get user profile (for shepherd context)
  const profile = await prisma.profile.findUnique({
    where: { id: userId },
    select: { displayName: true }
  });

  // 3. Calculate formation score (pure function)
  const scoreData = calculateFormationScore(checkIn);

  // 4. Persist formation score
  const score = await prisma.formationScore.create({
    data: {
      userId,
      ...scoreData
    }
  });

  // 5. Load recent score history for trajectory
  const history = await prisma.formationScore.findMany({
    where: { userId },
    orderBy: { createdAt: "asc" },
    take: 7
  });

  const trend = calculateTrajectory(history.map(h => h.score));

  // 6. Persist trajectory snapshot (if computable)
  if (trend) {
    await prisma.trajectorySnapshot.create({
      data: {
        userId,
        trajectory: trend.trajectory,
        slope: trend.slope,
        confidence: trend.confidence
      }
    });
  }

  // 7. Generate shepherd alert (raw + computed data)
  const alert = await generateShepherdAlert({
    userId,
    leaderId,
    subjectName: profile?.displayName ?? "Unknown",
    score,
    checkIn,
    trajectory: trend?.trajectory
  });

  // 8. Assign discipleship pathway
  const assignment = await assignDiscipleshipPathway({
    userId,
    condition: checkIn.condition,
    band: scoreData.band
  });

  return Response.json({
    score,
    trend,
    alert,
    assignment
  });
}
