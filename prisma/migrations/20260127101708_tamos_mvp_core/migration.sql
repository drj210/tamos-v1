/*
  Warnings:

  - You are about to drop the column `profileId` on the `Assessment` table. All the data in the column will be lost.
  - You are about to drop the column `responses` on the `Assessment` table. All the data in the column will be lost.
  - You are about to drop the column `type` on the `Assessment` table. All the data in the column will be lost.
  - You are about to drop the column `attitude` on the `TroikaScore` table. All the data in the column will be lost.
  - You are about to drop the column `behavior` on the `TroikaScore` table. All the data in the column will be lost.
  - You are about to drop the column `character` on the `TroikaScore` table. All the data in the column will be lost.
  - You are about to drop the column `composite` on the `TroikaScore` table. All the data in the column will be lost.
  - You are about to drop the column `profileId` on the `TroikaScore` table. All the data in the column will be lost.
  - You are about to drop the `UserProfile` table. If the table is not empty, all the data it contains will be lost.
  - Added the required column `version` to the `Assessment` table without a default value. This is not possible if the table is not empty.
  - Added the required column `aScore` to the `TroikaScore` table without a default value. This is not possible if the table is not empty.
  - Added the required column `bScore` to the `TroikaScore` table without a default value. This is not possible if the table is not empty.
  - Added the required column `cScore` to the `TroikaScore` table without a default value. This is not possible if the table is not empty.
  - Added the required column `totalScore` to the `TroikaScore` table without a default value. This is not possible if the table is not empty.
  - Made the column `assessmentId` on table `TroikaScore` required. This step will fail if there are existing NULL values in that column.

*/
-- CreateEnum
CREATE TYPE "PrimaryPathway" AS ENUM ('DISCIPLESHIP', 'MARKETPLACE_DEVELOPMENT');

-- CreateEnum
CREATE TYPE "RoleType" AS ENUM ('INDIVIDUAL', 'LEADER', 'STAFF', 'MANAGER', 'PASTOR');

-- CreateEnum
CREATE TYPE "UserStatus" AS ENUM ('ACTIVE', 'PROBATION_30', 'SUSPENDED');

-- CreateEnum
CREATE TYPE "ConsentType" AS ENUM ('DATA_PROCESSING', 'ACCOUNTABILITY_SHARING', 'PRAYER_TESTIMONY_SHARE', 'DRIFT_ALERTS', 'COHORT_PARTICIPATION');

-- CreateEnum
CREATE TYPE "TroikaDomain" AS ENUM ('A', 'B', 'C');

-- CreateEnum
CREATE TYPE "FormationStageKey" AS ENUM ('DEATH', 'CURIOSITY', 'CONVICTION', 'REPENTANCE', 'BELIEF', 'OBEDIENCE', 'ABIDING', 'FRUITFULNESS', 'LEADERSHIP', 'MULTIPLICATION');

-- CreateEnum
CREATE TYPE "TrackTag" AS ENUM ('DISCIPLESHIP', 'LEADERSHIP', 'FAMILY', 'PARENTING', 'MENTAL_HEALTH', 'PHYSICAL_HEALTH', 'MINISTRY_GROWTH');

-- DropForeignKey
ALTER TABLE "Assessment" DROP CONSTRAINT "Assessment_profileId_fkey";

-- DropForeignKey
ALTER TABLE "TroikaScore" DROP CONSTRAINT "TroikaScore_assessmentId_fkey";

-- DropForeignKey
ALTER TABLE "TroikaScore" DROP CONSTRAINT "TroikaScore_profileId_fkey";

-- AlterTable
ALTER TABLE "Assessment" DROP COLUMN "profileId",
DROP COLUMN "responses",
DROP COLUMN "type",
ADD COLUMN     "completedAt" TIMESTAMP(3),
ADD COLUMN     "notesPrivate" TEXT,
ADD COLUMN     "stagePlacement" "FormationStageKey" NOT NULL DEFAULT 'CURIOSITY',
ADD COLUMN     "version" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "TroikaScore" DROP COLUMN "attitude",
DROP COLUMN "behavior",
DROP COLUMN "character",
DROP COLUMN "composite",
DROP COLUMN "profileId",
ADD COLUMN     "aFruit" JSONB,
ADD COLUMN     "aScore" INTEGER NOT NULL,
ADD COLUMN     "bFruit" JSONB,
ADD COLUMN     "bScore" INTEGER NOT NULL,
ADD COLUMN     "cFruit" JSONB,
ADD COLUMN     "cScore" INTEGER NOT NULL,
ADD COLUMN     "totalScore" INTEGER NOT NULL,
ALTER COLUMN "assessmentId" SET NOT NULL;

-- DropTable
DROP TABLE "UserProfile";

-- DropEnum
DROP TYPE "Pathway";

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "clerkUserId" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "displayName" TEXT,
    "roleType" "RoleType" NOT NULL DEFAULT 'INDIVIDUAL',
    "primaryContext" "PrimaryContext" NOT NULL DEFAULT 'MARKETPLACE',
    "primaryPathway" "PrimaryPathway" NOT NULL DEFAULT 'DISCIPLESHIP',
    "timezone" TEXT,
    "status" "UserStatus" NOT NULL DEFAULT 'PROBATION_30',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Profile" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "seasonOfLife" TEXT,
    "familyStatus" TEXT,
    "churchInvolvement" TEXT,
    "marketplaceRole" TEXT,
    "ministryRoles" JSONB,
    "availabilityCadence" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Profile_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Consent" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "consentType" "ConsentType" NOT NULL,
    "granted" BOOLEAN NOT NULL DEFAULT false,
    "grantedAt" TIMESTAMP(3),
    "revokedAt" TIMESTAMP(3),
    "scope" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Consent_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AssessmentItem" (
    "id" TEXT NOT NULL,
    "version" TEXT NOT NULL,
    "domain" "TroikaDomain" NOT NULL,
    "trackTag" "TrackTag",
    "prompt" TEXT NOT NULL,
    "reverseCoded" BOOLEAN NOT NULL DEFAULT false,
    "weight" DOUBLE PRECISION NOT NULL DEFAULT 1.0,

    CONSTRAINT "AssessmentItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AssessmentResponse" (
    "id" TEXT NOT NULL,
    "assessmentId" TEXT NOT NULL,
    "itemId" TEXT NOT NULL,
    "value" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AssessmentResponse_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Track" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Track_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "UserTrack" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "trackId" TEXT NOT NULL,
    "priority" INTEGER NOT NULL DEFAULT 1,
    "startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "status" TEXT NOT NULL DEFAULT 'ACTIVE',

    CONSTRAINT "UserTrack_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_clerkUserId_key" ON "User"("clerkUserId");

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "Profile_userId_key" ON "Profile"("userId");

-- CreateIndex
CREATE INDEX "Consent_userId_consentType_idx" ON "Consent"("userId", "consentType");

-- CreateIndex
CREATE INDEX "AssessmentItem_version_domain_idx" ON "AssessmentItem"("version", "domain");

-- CreateIndex
CREATE INDEX "AssessmentResponse_assessmentId_idx" ON "AssessmentResponse"("assessmentId");

-- CreateIndex
CREATE UNIQUE INDEX "Track_slug_key" ON "Track"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "UserTrack_userId_trackId_key" ON "UserTrack"("userId", "trackId");

-- CreateIndex
CREATE INDEX "Assessment_userId_createdAt_idx" ON "Assessment"("userId", "createdAt");

-- CreateIndex
CREATE INDEX "TroikaScore_userId_createdAt_idx" ON "TroikaScore"("userId", "createdAt");

-- AddForeignKey
ALTER TABLE "Profile" ADD CONSTRAINT "Profile_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Consent" ADD CONSTRAINT "Consent_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Assessment" ADD CONSTRAINT "Assessment_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AssessmentResponse" ADD CONSTRAINT "AssessmentResponse_assessmentId_fkey" FOREIGN KEY ("assessmentId") REFERENCES "Assessment"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AssessmentResponse" ADD CONSTRAINT "AssessmentResponse_itemId_fkey" FOREIGN KEY ("itemId") REFERENCES "AssessmentItem"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TroikaScore" ADD CONSTRAINT "TroikaScore_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TroikaScore" ADD CONSTRAINT "TroikaScore_assessmentId_fkey" FOREIGN KEY ("assessmentId") REFERENCES "Assessment"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserTrack" ADD CONSTRAINT "UserTrack_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserTrack" ADD CONSTRAINT "UserTrack_trackId_fkey" FOREIGN KEY ("trackId") REFERENCES "Track"("id") ON DELETE CASCADE ON UPDATE CASCADE;
