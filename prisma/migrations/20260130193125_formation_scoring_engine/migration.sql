/*
  Warnings:

  - The `volatility` column on the `CheckIn` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - The `trajectory` column on the `CheckIn` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - The `status` column on the `ShepherdInboxItem` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - You are about to drop the column `title` on the `Track` table. All the data in the column will be lost.
  - You are about to drop the `Habit` table. If the table is not empty, all the data it contains will be lost.
  - A unique constraint covering the columns `[slug]` on the table `Track` will be added. If there are existing duplicate values, this will fail.
  - Changed the type of `distress` on the `CheckIn` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.
  - Changed the type of `isolation` on the `CheckIn` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.
  - Changed the type of `condition` on the `CheckIn` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.
  - Changed the type of `burnoutRisk` on the `CheckIn` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.
  - Changed the type of `level` on the `ShepherdInboxItem` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.
  - Added the required column `name` to the `Track` table without a default value. This is not possible if the table is not empty.
  - Added the required column `slug` to the `Track` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updatedAt` to the `Track` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "FormationCondition" AS ENUM ('CRISIS', 'DISTRESSED', 'DRIFTING', 'STABLE');

-- CreateEnum
CREATE TYPE "DistressLevel" AS ENUM ('NONE', 'MILD', 'MODERATE', 'SEVERE');

-- CreateEnum
CREATE TYPE "IsolationLevel" AS ENUM ('NO', 'MAYBE', 'YES');

-- CreateEnum
CREATE TYPE "BurnoutRisk" AS ENUM ('LOW', 'MEDIUM', 'HIGH');

-- CreateEnum
CREATE TYPE "VolatilityPattern" AS ENUM ('STABLE', 'FLUCTUATING', 'ERRATIC');

-- CreateEnum
CREATE TYPE "IdentityTrend" AS ENUM ('IMPROVING', 'STABLE', 'DECLINING', 'INSUFFICIENT_DATA');

-- CreateEnum
CREATE TYPE "AlertLevel" AS ENUM ('GREEN', 'YELLOW', 'AMBER', 'RED');

-- CreateEnum
CREATE TYPE "AlertStatus" AS ENUM ('NEW', 'ACKNOWLEDGED', 'IN_PROGRESS', 'RESOLVED', 'DISMISSED');

-- CreateEnum
CREATE TYPE "UserStatus" AS ENUM ('PROBATION_30', 'ACTIVE', 'SUSPENDED');

-- CreateEnum
CREATE TYPE "PrimaryContext" AS ENUM ('PERSONAL', 'MINISTRY', 'MARKETPLACE');

-- CreateEnum
CREATE TYPE "PrimaryPathway" AS ENUM ('DISCIPLESHIP', 'LEADERSHIP', 'MARKETPLACE');

-- CreateEnum
CREATE TYPE "RoleType" AS ENUM ('INDIVIDUAL', 'COACH', 'LEADER', 'PASTOR', 'STAFF', 'MARKETPLACE');

-- AlterTable
ALTER TABLE "CheckIn" DROP COLUMN "distress",
ADD COLUMN     "distress" "DistressLevel" NOT NULL,
DROP COLUMN "isolation",
ADD COLUMN     "isolation" "IsolationLevel" NOT NULL,
DROP COLUMN "condition",
ADD COLUMN     "condition" "FormationCondition" NOT NULL,
DROP COLUMN "burnoutRisk",
ADD COLUMN     "burnoutRisk" "BurnoutRisk" NOT NULL,
DROP COLUMN "volatility",
ADD COLUMN     "volatility" "VolatilityPattern",
DROP COLUMN "trajectory",
ADD COLUMN     "trajectory" "IdentityTrend";

-- AlterTable
ALTER TABLE "ShepherdInboxItem" DROP COLUMN "level",
ADD COLUMN     "level" "AlertLevel" NOT NULL,
DROP COLUMN "status",
ADD COLUMN     "status" "AlertStatus" NOT NULL DEFAULT 'NEW';

-- AlterTable
ALTER TABLE "Track" DROP COLUMN "title",
ADD COLUMN     "isActive" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "name" TEXT NOT NULL,
ADD COLUMN     "slug" TEXT NOT NULL,
ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL,
ALTER COLUMN "userId" DROP NOT NULL;

-- DropTable
DROP TABLE "Habit";

-- CreateTable
CREATE TABLE "Profile" (
    "id" TEXT NOT NULL,
    "clerkUserId" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "displayName" TEXT,
    "status" "UserStatus" NOT NULL,
    "primaryContext" "PrimaryContext" NOT NULL,
    "primaryPathway" "PrimaryPathway" NOT NULL,
    "roleType" "RoleType" NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Profile_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Profile_clerkUserId_key" ON "Profile"("clerkUserId");

-- CreateIndex
CREATE UNIQUE INDEX "Profile_email_key" ON "Profile"("email");

-- CreateIndex
CREATE INDEX "Profile_email_idx" ON "Profile"("email");

-- CreateIndex
CREATE INDEX "AssessmentItem_trackId_idx" ON "AssessmentItem"("trackId");

-- CreateIndex
CREATE INDEX "ShepherdInboxItem_leaderId_status_idx" ON "ShepherdInboxItem"("leaderId", "status");

-- CreateIndex
CREATE UNIQUE INDEX "Track_slug_key" ON "Track"("slug");

-- AddForeignKey
ALTER TABLE "CheckIn" ADD CONSTRAINT "CheckIn_userId_fkey" FOREIGN KEY ("userId") REFERENCES "Profile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Assignment" ADD CONSTRAINT "Assignment_userId_fkey" FOREIGN KEY ("userId") REFERENCES "Profile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Track" ADD CONSTRAINT "Track_userId_fkey" FOREIGN KEY ("userId") REFERENCES "Profile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AssessmentItem" ADD CONSTRAINT "AssessmentItem_userId_fkey" FOREIGN KEY ("userId") REFERENCES "Profile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AssessmentItem" ADD CONSTRAINT "AssessmentItem_trackId_fkey" FOREIGN KEY ("trackId") REFERENCES "Track"("id") ON DELETE SET NULL ON UPDATE CASCADE;
