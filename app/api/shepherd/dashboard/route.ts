export const runtime = "nodejs";

import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const leaderId = searchParams.get("leaderId") ?? "demo-leader-id";

    const now = new Date();
    const weekAgo = new Date(now);
    weekAgo.setDate(weekAgo.getDate() - 7);

    // ✅ sessionsThisWeek from CheckIn (userId)
    const sessionsThisWeek = await prisma.checkIn.count({
      where: { userId: leaderId, createdAt: { gte: weekAgo } }
    });

    // ✅ streakDays (unique dates from recent checkins)
    const last30 = new Date(now);
    last30.setDate(last30.getDate() - 30);

    const recent = await prisma.checkIn.findMany({
      where: { userId: leaderId, createdAt: { gte: last30 } },
      select: { createdAt: true },
      orderBy: { createdAt: "desc" },
      take: 120
    });

    const dayKeys = new Set(
      recent.map(r => new Date(r.createdAt.getFullYear(), r.createdAt.getMonth(), r.createdAt.getDate())
        .toISOString()
        .slice(0, 10))
    );

    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    const startKey = dayKeys.has(today.toISOString().slice(0, 10))
      ? today
      : dayKeys.has(yesterday.toISOString().slice(0, 10))
        ? yesterday
        : null;

    let streakDays = 0;
    if (startKey) {
      const cursor = new Date(startKey);
      while (true) {
        const k = cursor.toISOString().slice(0, 10);
        if (!dayKeys.has(k)) break;
        streakDays += 1;
        cursor.setDate(cursor.getDate() - 1);
      }
    }

    // ✅ formationScore from latest FormationScore (userId)
    const latestScore = await prisma.formationScore.findFirst({
      where: { userId: leaderId },
      orderBy: { createdAt: "desc" },
      select: { score: true }
    });

    const formationScore = latestScore?.score ?? 0;

    // ✅ alerts + followUps from ShepherdInboxItem
    const inbox = await prisma.shepherdInboxItem.findMany({
      where: { leaderId },
      orderBy: { createdAt: "desc" },
      take: 10
    });

    const alerts = inbox.map(item => ({
      id: item.id,
      title: `Alert: ${item.level}`,
      message: `Signals: ${JSON.stringify(item.reasons)}`,
      severity: String(item.level).toLowerCase(),
      createdAt: item.createdAt.toISOString()
    }));

    const followUps = inbox
      .filter(item => item.followUpAt)
      .map(item => ({
        id: item.id,
        subjectName: item.subjectName,
        followUpAt: item.followUpAt ? item.followUpAt.toISOString() : null
      }));

    // ✅ gentle thresholds only if inbox is empty
    const thresholdAlerts = alerts.length === 0
      ? [
          ...(sessionsThisWeek < 1
            ? [{
                id: "threshold-sessions",
                title: "Rhythm check",
                message: "No check-ins recorded this week. Consider a simple reconnect step.",
                severity: "low",
                createdAt: new Date().toISOString()
              }]
            : []),
          ...(streakDays === 0
            ? [{
                id: "threshold-streak",
                title: "Shepherding prompt",
                message: "No recent streak. A gentle follow-up may help restore momentum.",
                severity: "low",
                createdAt: new Date().toISOString()
              }]
            : [])
        ]
      : [];

    return NextResponse.json({
      leaderId,
      metrics: { formationScore, sessionsThisWeek, streakDays },
      alerts: [...alerts, ...thresholdAlerts],
      followUps
    });
  } catch {
    return NextResponse.json({ error: "Failed to load dashboard." }, { status: 500 });
  }
}
