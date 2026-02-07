-- CreateTable
CREATE TABLE "KosCheckIn" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "identityStability" INTEGER NOT NULL,
    "distress" TEXT NOT NULL,
    "isolation" TEXT NOT NULL,
    "note" TEXT,
    "condition" TEXT NOT NULL,
    "burnoutRisk" TEXT NOT NULL,
    "volatility" TEXT,
    "trajectory" TEXT,

    CONSTRAINT "KosCheckIn_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "KosHabit" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "dateKey" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "completed" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "KosHabit_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "KosAssignment" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "dateKey" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "prompt" TEXT NOT NULL,
    "stage" TEXT NOT NULL,
    "completed" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "KosAssignment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "KosShepherdInboxItem" (
    "id" TEXT NOT NULL,
    "leaderId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "subjectId" TEXT NOT NULL,
    "subjectName" TEXT NOT NULL,
    "level" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'new',
    "reasons" JSONB NOT NULL,
    "scripture" JSONB NOT NULL,
    "actions" JSONB NOT NULL,
    "followUpAt" TIMESTAMP(3),

    CONSTRAINT "KosShepherdInboxItem_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "KosCheckIn_userId_createdAt_idx" ON "KosCheckIn"("userId", "createdAt");

-- CreateIndex
CREATE INDEX "KosHabit_userId_dateKey_idx" ON "KosHabit"("userId", "dateKey");

-- CreateIndex
CREATE INDEX "KosAssignment_userId_dateKey_idx" ON "KosAssignment"("userId", "dateKey");

-- CreateIndex
CREATE INDEX "KosShepherdInboxItem_leaderId_updatedAt_idx" ON "KosShepherdInboxItem"("leaderId", "updatedAt");

-- CreateIndex
CREATE INDEX "KosShepherdInboxItem_leaderId_status_idx" ON "KosShepherdInboxItem"("leaderId", "status");
