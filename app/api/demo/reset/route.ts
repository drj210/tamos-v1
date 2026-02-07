export const runtime = "nodejs";

import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  AlertLevel,
  AlertStatus,
  BurnoutRisk,
  DistressLevel,
  FormationCondition,
  IsolationLevel,
  PrimaryContext,
  PrimaryPathway,
  RoleType,
  UserStatus
} from "@prisma/client";

function daysAgo(n: number) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d;
}
function daysFromNow(n: number) {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d;
}

export async function POST() {
  const leaderId = "demo-leader-id";
  const shepherdId = "demo-shepherd-id";
  const subject1Id = "demo-subject-1";
  const subject2Id = "demo-subject-2";

  // 1) CLEAN OUT any existing demo rows (idempotent)
  await prisma.shepherdInboxItem.deleteMany({
    where: {
      OR: [
        { leaderId: shepherdId },
        { subjectId: { in: [subject1Id, subject2Id] } }
      ]
    }
  });

  await prisma.assignment.deleteMany({
    where: { userId: { in: [leaderId, subject1Id, subject2Id] } }
  });

  await prisma.checkIn.deleteMany({
    where: { userId: { in: [leaderId, subject1Id, subject2Id] } }
  });

  await prisma.formationScore.deleteMany({
    where: { userId: { in: [leaderId, subject1Id, subject2Id] } }
  });

  // Clean up other possible user-scoped tables (safe even if empty)
  await prisma.assessmentItem.deleteMany({
    where: { userId: { in: [leaderId, subject1Id, subject2Id] } }
  });

  await prisma.track.deleteMany({
    where: { userId: { in: [leaderId, subject1Id, subject2Id] } }
  });

  await prisma.profile.deleteMany({
    where: { id: { in: [leaderId, shepherdId, subject1Id, subject2Id] } }
  });

  // 2) RE-SEED profiles (ALL required fields per your schema)
  await prisma.profile.createMany({
    data: [
      {
        id: leaderId,
        clerkUserId: "demo-clerk-leader",
        email: "demo.leader@tamos.local",
        displayName: "Demo Leader",
        status: UserStatus.ACTIVE,
        primaryContext: PrimaryContext.MINISTRY,
        primaryPathway: PrimaryPathway.LEADERSHIP,
        roleType: RoleType.LEADER
      },
      {
        id: shepherdId,
        clerkUserId: "demo-clerk-shepherd",
        email: "demo.shepherd@tamos.local",
        displayName: "Demo Shepherd",
        status: UserStatus.ACTIVE,
        primaryContext: PrimaryContext.MINISTRY,
        primaryPathway: PrimaryPathway.LEADERSHIP,
        roleType: RoleType.PASTOR
      },
      {
        id: subject1Id,
        clerkUserId: "demo-clerk-subject1",
        email: "demo.subject1@tamos.local",
        displayName: "Jaden (Demo Subject One)",
        status: UserStatus.ACTIVE,
        primaryContext: PrimaryContext.PERSONAL,
        primaryPathway: PrimaryPathway.DISCIPLESHIP,
        roleType: RoleType.INDIVIDUAL
      },
      {
        id: subject2Id,
        clerkUserId: "demo-clerk-subject2",
        email: "demo.subject2@tamos.local",
        displayName: "Mila (Demo Subject Two)",
        status: UserStatus.ACTIVE,
        primaryContext: PrimaryContext.PERSONAL,
        primaryPathway: PrimaryPathway.DISCIPLESHIP,
        roleType: RoleType.INDIVIDUAL
      }
    ]
  });

  // 3) Leader formation data
  await prisma.formationScore.create({
    data: {
      userId: leaderId,
      score: 62,
      band: "STABLE",
      identity: 70,
      distress: 35,
      isolation: 20,
      burnout: 30,
      volatility: 25,
      createdAt: new Date()
    }
  });

  await prisma.checkIn.createMany({
    data: [
      {
        userId: leaderId,
        identityStability: 7,
        distress: DistressLevel.MILD,
        isolation: IsolationLevel.NO,
        condition: FormationCondition.STABLE,
        burnoutRisk: BurnoutRisk.LOW,
        note: "Steady day. Stayed grounded.",
        createdAt: daysAgo(0)
      },
      {
        userId: leaderId,
        identityStability: 6,
        distress: DistressLevel.MILD,
        isolation: IsolationLevel.MAYBE,
        condition: FormationCondition.STABLE,
        burnoutRisk: BurnoutRisk.LOW,
        note: "A little stretched, but okay.",
        createdAt: daysAgo(1)
      },
      {
        userId: leaderId,
        identityStability: 6,
        distress: DistressLevel.MODERATE,
        isolation: IsolationLevel.MAYBE,
        condition: FormationCondition.DRIFTING,
        burnoutRisk: BurnoutRisk.MEDIUM,
        note: "Felt pressure. Need rhythm reset.",
        createdAt: daysAgo(2)
      },
      {
        userId: leaderId,
        identityStability: 7,
        distress: DistressLevel.NONE,
        isolation: IsolationLevel.NO,
        condition: FormationCondition.STABLE,
        burnoutRisk: BurnoutRisk.LOW,
        note: "Good check-in earlier this week.",
        createdAt: daysAgo(6)
      }
    ]
  });

  // 4) Seed Shepherd Inbox (drives AlertCard + FollowUpCard)
  await prisma.shepherdInboxItem.createMany({
    data: [
      {
        leaderId: shepherdId,
        subjectId: subject1Id,
        subjectName: "Jaden (Demo Subject One)",
        level: AlertLevel.AMBER,
        status: AlertStatus.NEW,
        reasons: { signals: ["Declining consistency", "Moderate isolation"] },
        scripture: { anchors: ["John 15:5", "Psalm 23:1"] },
        actions: {
          nextSteps: [
            "Send encouragement",
            "Set a short follow-up",
            "Assign one small habit"
          ]
        },
        followUpAt: daysFromNow(3)
      },
      {
        leaderId: shepherdId,
        subjectId: subject2Id,
        subjectName: "Mila (Demo Subject Two)",
        level: AlertLevel.RED,
        status: AlertStatus.NEW,
        reasons: { signals: ["Severe distress", "High isolation", "High burnout risk"] },
        scripture: { anchors: ["Matthew 11:28", "Psalm 34:18"] },
        actions: {
          nextSteps: [
            "Immediate contact",
            "Pray with them",
            "Escalate to care team if needed"
          ]
        },
        followUpAt: daysFromNow(1)
      }
    ]
  });

  return NextResponse.json({
    ok: true,
    seeded: { leaderId, shepherdId, subject1Id, subject2Id }
  });
}
