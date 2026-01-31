import { prisma } from "@/lib/prisma";
import { calculateFormationScore } from "@/lib/formation/scoring";
import { calculateTrajectory } from "@/lib/formation/trajectory";
import { generateShepherdAlert } from "@/lib/formation/alertEngine";
import { assignDiscipleshipPathway } from "@/lib/formation/assignmentEngine";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { userId, leaderId } = body as {
      userId: string;
      leaderId?: string;
    };

    if (!userId) {
      return NextResponse.json(
        { error: "userId is required" },
        { status: 400 }
      );
    }

    // 1. Get latest check-in
    const checkIn = await prisma.checkIn.findFirst({
      where: { userId },
      orderBy: { createdAt: "desc" }
    });

    if (!checkIn) {
      return NextResponse.json(
        { error: "No check-in found" },
        { status: 404 }
      );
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
        score: scoreData.score,
        band: scoreData.band,
        identity: scoreData.identity,
        distress: scoreData.distress,
        isolation: scoreData.isolation,
        burnout: scoreData.burnout,
        volatility: scoreData.volatility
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

    return NextResponse.json({
      score,
      trend,
      alert,
      assignment
    });
  } catch (error) {
    console.error("FORMATION_PROCESS_ERROR", error);

    return NextResponse.json(
      { error: "Failed to process formation pipeline" },
      { status: 500 }
    );
  }
}
