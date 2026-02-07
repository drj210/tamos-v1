/*
  Warnings:

  - The `status` column on the `PrayerRequest` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - A unique constraint covering the columns `[city,state,nation]` on the table `CitySpiritualMap` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateEnum
CREATE TYPE "PrayerStatus" AS ENUM ('OPEN', 'ASSIGNED', 'IN_PROGRESS', 'ANSWERED', 'CLOSED');

-- AlterTable
ALTER TABLE "PrayerRequest" DROP COLUMN "status",
ADD COLUMN     "status" "PrayerStatus" NOT NULL DEFAULT 'OPEN';

-- CreateIndex
CREATE INDEX "AttendanceRecord_userId_serviceDate_idx" ON "AttendanceRecord"("userId", "serviceDate");

-- CreateIndex
CREATE UNIQUE INDEX "CitySpiritualMap_city_state_nation_key" ON "CitySpiritualMap"("city", "state", "nation");

-- CreateIndex
CREATE INDEX "FormationScore_userId_createdAt_idx" ON "FormationScore"("userId", "createdAt");

-- CreateIndex
CREATE INDEX "GroupParticipation_userId_groupId_idx" ON "GroupParticipation"("userId", "groupId");

-- CreateIndex
CREATE INDEX "PrayerOutcome_prayerId_idx" ON "PrayerOutcome"("prayerId");

-- CreateIndex
CREATE INDEX "TrajectorySnapshot_userId_createdAt_idx" ON "TrajectorySnapshot"("userId", "createdAt");

-- AddForeignKey
ALTER TABLE "FormationScore" ADD CONSTRAINT "FormationScore_userId_fkey" FOREIGN KEY ("userId") REFERENCES "Profile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TrajectorySnapshot" ADD CONSTRAINT "TrajectorySnapshot_userId_fkey" FOREIGN KEY ("userId") REFERENCES "Profile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PrayerOutcome" ADD CONSTRAINT "PrayerOutcome_prayerId_fkey" FOREIGN KEY ("prayerId") REFERENCES "PrayerRequest"("id") ON DELETE CASCADE ON UPDATE CASCADE;
