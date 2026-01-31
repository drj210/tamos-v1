import { prisma } from "@/lib/prisma";
import { calculateFormationScore } from "@/lib/formation/scoring";
import { calculateTrajectory } from "@/lib/formation/trajectory";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { userId } = body as { userId: string };

    if (!userId) {
      return NextResponse.json(
        { error: "userId is required" },
        { status: 400 }
      );
    }

    // 1. Get latest check-in
    const latest = await prisma.checkIn.findFirst({
      where: { userId },
      orderBy: { createdAt: "desc" }
    });

    if (!latest) {
      return NextResponse.json(
        { error: "No check-in data" },
        { status: 404 }
      );
    }

    // 2. Calculate formation score
    const scoreData = calculateFormationScore(latest);

    // 3. Persist formation score (explicit mapping)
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

    // 4. Load score history for trajectory
    const history = await prisma.formationScore.findMany({
      where: { userId },
      orderBy: { createdAt: "asc" },
      take: 7
    });

    const trend = calculateTrajectory(history.map(h => h.score));

    // 5. Persist trajectory snapshot (if computable)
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

    return NextResponse.json({
      score,
      trend
    });
  } catch (error) {
    console.error("FORMATION_SCORE_ERROR", error);

    return NextResponse.json(
      { error: "Failed to calculate formation score" },
      { status: 500 }
    );
  }
}
