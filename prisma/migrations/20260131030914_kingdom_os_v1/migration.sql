-- DropIndex
DROP INDEX "ShepherdInboxItem_leaderId_updatedAt_idx";

-- CreateTable
CREATE TABLE "FormationScore" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "score" INTEGER NOT NULL,
    "band" TEXT NOT NULL,
    "identity" INTEGER NOT NULL,
    "distress" INTEGER NOT NULL,
    "isolation" INTEGER NOT NULL,
    "burnout" INTEGER NOT NULL,
    "volatility" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "FormationScore_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TrajectorySnapshot" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "trajectory" "IdentityTrend" NOT NULL,
    "slope" INTEGER NOT NULL,
    "confidence" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TrajectorySnapshot_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PrayerRequest" (
    "id" TEXT NOT NULL,
    "userId" TEXT,
    "category" TEXT NOT NULL,
    "urgency" "AlertLevel" NOT NULL,
    "description" TEXT NOT NULL,
    "assignedTeam" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PrayerRequest_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PropheticInsight" (
    "id" TEXT NOT NULL,
    "subjectId" TEXT,
    "leaderId" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "insight" TEXT NOT NULL,
    "scripture" JSONB,
    "visibility" TEXT NOT NULL DEFAULT 'PRIVATE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PropheticInsight_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PropheticPattern" (
    "id" TEXT NOT NULL,
    "region" TEXT,
    "category" TEXT NOT NULL,
    "signals" JSONB NOT NULL,
    "intensity" INTEGER NOT NULL,
    "insight" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PropheticPattern_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LeadershipLineage" (
    "id" TEXT NOT NULL,
    "leaderId" TEXT NOT NULL,
    "parentId" TEXT,
    "generation" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "LeadershipLineage_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "KingdomMetric" (
    "id" TEXT NOT NULL,
    "period" TEXT NOT NULL,
    "metric" TEXT NOT NULL,
    "value" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "KingdomMetric_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RevivalWave" (
    "id" TEXT NOT NULL,
    "region" TEXT NOT NULL,
    "intensity" INTEGER NOT NULL,
    "markers" JSONB NOT NULL,
    "startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "RevivalWave_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CitySpiritualMap" (
    "id" TEXT NOT NULL,
    "city" TEXT NOT NULL,
    "state" TEXT NOT NULL,
    "nation" TEXT NOT NULL,
    "prayerIndex" INTEGER NOT NULL,
    "formationIndex" INTEGER NOT NULL,
    "healingIndex" INTEGER NOT NULL,
    "unityIndex" INTEGER NOT NULL,
    "leadershipIndex" INTEGER NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CitySpiritualMap_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "HealingTestimony" (
    "id" TEXT NOT NULL,
    "userId" TEXT,
    "category" TEXT NOT NULL,
    "summary" TEXT NOT NULL,
    "fullStory" TEXT NOT NULL,
    "media" JSONB,
    "verified" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "HealingTestimony_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PrayerOutcome" (
    "id" TEXT NOT NULL,
    "prayerId" TEXT NOT NULL,
    "result" TEXT NOT NULL,
    "testimony" TEXT,
    "verified" BOOLEAN NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PrayerOutcome_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PrayerAssignment" (
    "id" TEXT NOT NULL,
    "prayerId" TEXT NOT NULL,
    "intercessorId" TEXT NOT NULL,
    "assignedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completedAt" TIMESTAMP(3),

    CONSTRAINT "PrayerAssignment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ApostolicImpactMetric" (
    "id" TEXT NOT NULL,
    "leaderId" TEXT NOT NULL,
    "region" TEXT NOT NULL,
    "metric" TEXT NOT NULL,
    "value" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ApostolicImpactMetric_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "GlobalDiscipleshipHeatmap" (
    "id" TEXT NOT NULL,
    "region" TEXT NOT NULL,
    "disciples" INTEGER NOT NULL,
    "leaders" INTEGER NOT NULL,
    "growthRate" DOUBLE PRECISION NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "GlobalDiscipleshipHeatmap_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AttendanceRecord" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "churchId" TEXT NOT NULL,
    "serviceDate" TIMESTAMP(3) NOT NULL,
    "context" TEXT NOT NULL,

    CONSTRAINT "AttendanceRecord_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "GroupParticipation" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "groupId" TEXT NOT NULL,
    "attendedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "GroupParticipation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "GenerosityRecord" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "frequency" TEXT NOT NULL,
    "method" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "GenerosityRecord_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "BookReading" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "bookId" TEXT NOT NULL,
    "pagesRead" INTEGER NOT NULL,
    "completed" BOOLEAN NOT NULL,

    CONSTRAINT "BookReading_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ExerciseLog" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "activity" TEXT NOT NULL,
    "duration" INTEGER NOT NULL,
    "date" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ExerciseLog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WorkbookProgress" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "lessonId" TEXT NOT NULL,
    "completed" BOOLEAN NOT NULL,
    "reflection" JSONB,

    CONSTRAINT "WorkbookProgress_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "PropheticInsight_subjectId_createdAt_idx" ON "PropheticInsight"("subjectId", "createdAt");

-- CreateIndex
CREATE INDEX "LeadershipLineage_leaderId_idx" ON "LeadershipLineage"("leaderId");

-- CreateIndex
CREATE INDEX "LeadershipLineage_parentId_idx" ON "LeadershipLineage"("parentId");

-- CreateIndex
CREATE INDEX "KingdomMetric_period_metric_idx" ON "KingdomMetric"("period", "metric");

-- CreateIndex
CREATE INDEX "HealingTestimony_category_createdAt_idx" ON "HealingTestimony"("category", "createdAt");

-- CreateIndex
CREATE INDEX "PrayerAssignment_intercessorId_idx" ON "PrayerAssignment"("intercessorId");

-- CreateIndex
CREATE INDEX "ShepherdInboxItem_leaderId_followUpAt_idx" ON "ShepherdInboxItem"("leaderId", "followUpAt");

-- AddForeignKey
ALTER TABLE "PrayerAssignment" ADD CONSTRAINT "PrayerAssignment_prayerId_fkey" FOREIGN KEY ("prayerId") REFERENCES "PrayerRequest"("id") ON DELETE CASCADE ON UPDATE CASCADE;
