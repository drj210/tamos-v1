/*
  Warnings:

  - You are about to drop the column `domain` on the `AssessmentItem` table. All the data in the column will be lost.
  - You are about to drop the column `prompt` on the `AssessmentItem` table. All the data in the column will be lost.
  - You are about to drop the column `reverseCoded` on the `AssessmentItem` table. All the data in the column will be lost.
  - You are about to drop the column `trackTag` on the `AssessmentItem` table. All the data in the column will be lost.
  - You are about to drop the column `version` on the `AssessmentItem` table. All the data in the column will be lost.
  - You are about to drop the column `weight` on the `AssessmentItem` table. All the data in the column will be lost.
  - You are about to drop the column `description` on the `Track` table. All the data in the column will be lost.
  - You are about to drop the column `isActive` on the `Track` table. All the data in the column will be lost.
  - You are about to drop the column `name` on the `Track` table. All the data in the column will be lost.
  - You are about to drop the column `slug` on the `Track` table. All the data in the column will be lost.
  - You are about to drop the `Assessment` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `AssessmentResponse` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Consent` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `KosAssignment` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `KosCheckIn` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `KosHabit` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `KosShepherdInboxItem` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Profile` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `TroikaScore` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `User` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `UserTrack` table. If the table is not empty, all the data it contains will be lost.
  - Added the required column `key` to the `AssessmentItem` table without a default value. This is not possible if the table is not empty.
  - Added the required column `label` to the `AssessmentItem` table without a default value. This is not possible if the table is not empty.
  - Added the required column `userId` to the `AssessmentItem` table without a default value. This is not possible if the table is not empty.
  - Added the required column `userId` to the `Track` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "Assessment" DROP CONSTRAINT "Assessment_userId_fkey";

-- DropForeignKey
ALTER TABLE "AssessmentResponse" DROP CONSTRAINT "AssessmentResponse_assessmentId_fkey";

-- DropForeignKey
ALTER TABLE "AssessmentResponse" DROP CONSTRAINT "AssessmentResponse_itemId_fkey";

-- DropForeignKey
ALTER TABLE "Consent" DROP CONSTRAINT "Consent_userId_fkey";

-- DropForeignKey
ALTER TABLE "Profile" DROP CONSTRAINT "Profile_userId_fkey";

-- DropForeignKey
ALTER TABLE "TroikaScore" DROP CONSTRAINT "TroikaScore_assessmentId_fkey";

-- DropForeignKey
ALTER TABLE "TroikaScore" DROP CONSTRAINT "TroikaScore_userId_fkey";

-- DropForeignKey
ALTER TABLE "UserTrack" DROP CONSTRAINT "UserTrack_trackId_fkey";

-- DropForeignKey
ALTER TABLE "UserTrack" DROP CONSTRAINT "UserTrack_userId_fkey";

-- DropIndex
DROP INDEX "AssessmentItem_version_domain_idx";

-- DropIndex
DROP INDEX "Track_slug_key";

-- AlterTable
ALTER TABLE "AssessmentItem" DROP COLUMN "domain",
DROP COLUMN "prompt",
DROP COLUMN "reverseCoded",
DROP COLUMN "trackTag",
DROP COLUMN "version",
DROP COLUMN "weight",
ADD COLUMN     "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "key" TEXT NOT NULL,
ADD COLUMN     "label" TEXT NOT NULL,
ADD COLUMN     "meta" JSONB,
ADD COLUMN     "trackId" TEXT,
ADD COLUMN     "userId" TEXT NOT NULL,
ADD COLUMN     "value" TEXT;

-- AlterTable
ALTER TABLE "Track" DROP COLUMN "description",
DROP COLUMN "isActive",
DROP COLUMN "name",
DROP COLUMN "slug",
ADD COLUMN     "meta" JSONB,
ADD COLUMN     "title" TEXT,
ADD COLUMN     "userId" TEXT NOT NULL;

-- DropTable
DROP TABLE "Assessment";

-- DropTable
DROP TABLE "AssessmentResponse";

-- DropTable
DROP TABLE "Consent";

-- DropTable
DROP TABLE "KosAssignment";

-- DropTable
DROP TABLE "KosCheckIn";

-- DropTable
DROP TABLE "KosHabit";

-- DropTable
DROP TABLE "KosShepherdInboxItem";

-- DropTable
DROP TABLE "Profile";

-- DropTable
DROP TABLE "TroikaScore";

-- DropTable
DROP TABLE "User";

-- DropTable
DROP TABLE "UserTrack";

-- DropEnum
DROP TYPE "ConsentType";

-- DropEnum
DROP TYPE "FormationStageKey";

-- DropEnum
DROP TYPE "PrimaryContext";

-- DropEnum
DROP TYPE "PrimaryPathway";

-- DropEnum
DROP TYPE "RoleType";

-- DropEnum
DROP TYPE "TrackTag";

-- DropEnum
DROP TYPE "TroikaDomain";

-- DropEnum
DROP TYPE "UserStatus";

-- CreateTable
CREATE TABLE "CheckIn" (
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

    CONSTRAINT "CheckIn_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Habit" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "dateKey" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "completed" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "Habit_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Assignment" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "dateKey" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "prompt" TEXT NOT NULL,
    "stage" TEXT NOT NULL,
    "completed" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "Assignment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ShepherdInboxItem" (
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

    CONSTRAINT "ShepherdInboxItem_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "CheckIn_userId_createdAt_idx" ON "CheckIn"("userId", "createdAt");

-- CreateIndex
CREATE INDEX "Habit_userId_dateKey_idx" ON "Habit"("userId", "dateKey");

-- CreateIndex
CREATE INDEX "Assignment_userId_dateKey_idx" ON "Assignment"("userId", "dateKey");

-- CreateIndex
CREATE INDEX "ShepherdInboxItem_leaderId_updatedAt_idx" ON "ShepherdInboxItem"("leaderId", "updatedAt");

-- CreateIndex
CREATE INDEX "ShepherdInboxItem_leaderId_status_idx" ON "ShepherdInboxItem"("leaderId", "status");

-- CreateIndex
CREATE INDEX "AssessmentItem_userId_createdAt_idx" ON "AssessmentItem"("userId", "createdAt");

-- CreateIndex
CREATE INDEX "Track_userId_createdAt_idx" ON "Track"("userId", "createdAt");
