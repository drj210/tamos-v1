import {
  PrismaClient,
  UserStatus,
  PrimaryContext,
  PrimaryPathway,
  RoleType,
  DistressLevel,
  IsolationLevel,
  FormationCondition,
  BurnoutRisk,
  AlertLevel,
  AlertStatus
} from "@prisma/client";

const prisma = new PrismaClient();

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

async function main() {
  const leaderId = "demo-leader-id";
  const shepherdId = "demo-shepherd-id";
  const subject1Id = "demo-subject-1";
  const subject2Id = "demo-subject-2";

  // Cleanup so reruns don't stack
  await prisma.shepherdInboxItem.deleteMany({
    where: { leaderId: { in: [leaderId, shepherdId] } }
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

  await prisma.profile.deleteMany({
    where: { id: { in: [leaderId, shepherdId, subject1Id, subject2Id] } }
  });

  // Profiles
  await prisma.profile.createMany({
    data: [
      {
        id: leaderId,
        clerkUserId: "demo-clerk-user-id",
        email: "demo.leader@tamos.local",
        displayName: "Demo Leader",
        status: UserStatus.ACTIVE,
        primaryContext: PrimaryContext.MINISTRY,
        primaryPathway: PrimaryPathway.LEADERSHIP,
        roleType: RoleType.LEADER
      },
      {
        id: shepherdId,
        clerkUserId: "demo-clerk-shepherd-id",
        email: "demo.shepherd@tamos.local",
        displayName: "Demo Shepherd",
        status: UserStatus.ACTIVE,
        primaryContext: PrimaryContext.MINISTRY,
        primaryPathway: PrimaryPathway.LEADERSHIP,
        roleType: RoleType.PASTOR
      },
      {
        id: subject1Id,
        clerkUserId: "demo-clerk-subject-1",
        email: "subject.one@tamos.local",
        displayName: "Jaden (Demo Subject One)",
        status: UserStatus.ACTIVE,
        primaryContext: PrimaryContext.PERSONAL,
        primaryPathway: PrimaryPathway.DISCIPLESHIP,
        roleType: RoleType.INDIVIDUAL
      },
      {
        id: subject2Id,
        clerkUserId: "demo-clerk-subject-2",
        email: "subject.two@tamos.local",
        displayName: "Mila (Demo Subject Two)",
        status: UserStatus.ACTIVE,
        primaryContext: PrimaryContext.PERSONAL,
        primaryPathway: PrimaryPathway.DISCIPLESHIP,
        roleType: RoleType.INDIVIDUAL
      }
    ]
  });

  // Leader metrics
  await prisma.formationScore.create({
    data: {
      userId: leaderId,
      score: 62,
      band: "STABLE",
      identity: 70,
      distress: 35,
      isolation: 20,
      burnout: 30,
      volatility: 25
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

  // Subjects scores
  await prisma.formationScore.createMany({
    data: [
      {
        userId: subject1Id,
        score: 48,
        band: "DRIFTING",
        identity: 55,
        distress: 45,
        isolation: 40,
        burnout: 35,
        volatility: 55
      },
      {
        userId: subject2Id,
        score: 28,
        band: "DISTRESSED",
        identity: 35,
        distress: 70,
        isolation: 65,
        burnout: 60,
        volatility: 70
      }
    ]
  });

  // Subjects check-ins
  await prisma.checkIn.createMany({
    data: [
      {
        userId: subject1Id,
        identityStability: 5,
        distress: DistressLevel.MODERATE,
        isolation: IsolationLevel.MAYBE,
        condition: FormationCondition.DRIFTING,
        burnoutRisk: BurnoutRisk.MEDIUM,
        note: "Feeling distracted. Missing routine.",
        createdAt: daysAgo(1)
      },
      {
        userId: subject2Id,
        identityStability: 3,
        distress: DistressLevel.SEVERE,
        isolation: IsolationLevel.YES,
        condition: FormationCondition.DISTRESSED,
        burnoutRisk: BurnoutRisk.HIGH,
        note: "Overwhelmed. Needs support.",
        createdAt: daysAgo(0)
      }
    ]
  });

  // Shepherd inbox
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
        actions: { nextSteps: ["Send encouragement", "Set a short follow-up", "Assign one small habit"] },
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
        actions: { nextSteps: ["Immediate contact", "Pray with them", "Escalate to care team if needed"] },
        followUpAt: daysFromNow(1)
      }
    ]
  });

  console.log("✅ Seed complete:", { leaderId, shepherdId, subject1Id, subject2Id });
}

main()
  .catch((e) => {
    console.error("❌ Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
