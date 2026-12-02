/*
  Warnings:

  - You are about to drop the column `donorName` on the `DonationEntry` table. All the data in the column will be lost.
  - You are about to drop the column `userId` on the `DonationEntry` table. All the data in the column will be lost.
  - Added the required column `enteredById` to the `DonationEntry` table without a default value. This is not possible if the table is not empty.
  - Added the required column `name` to the `DonationEntry` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "DonationEntry" DROP CONSTRAINT "DonationEntry_userId_fkey";

-- DropIndex
DROP INDEX "DonationEntry_eventId_userId_key";

-- DropIndex
DROP INDEX "DonationEntry_userId_idx";

-- AlterTable
ALTER TABLE "DonationEntry" DROP COLUMN "donorName",
DROP COLUMN "userId",
ADD COLUMN     "enteredById" TEXT NOT NULL,
ADD COLUMN     "name" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "Event" ALTER COLUMN "eventDate" DROP NOT NULL,
ALTER COLUMN "isActive" SET DEFAULT true;

-- CreateTable
CREATE TABLE "EventAssignment" (
    "id" TEXT NOT NULL,
    "eventId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "assignedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "EventAssignment_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "EventAssignment_userId_idx" ON "EventAssignment"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "EventAssignment_eventId_userId_key" ON "EventAssignment"("eventId", "userId");

-- CreateIndex
CREATE INDEX "DonationEntry_enteredById_idx" ON "DonationEntry"("enteredById");

-- AddForeignKey
ALTER TABLE "EventAssignment" ADD CONSTRAINT "EventAssignment_eventId_fkey" FOREIGN KEY ("eventId") REFERENCES "Event"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EventAssignment" ADD CONSTRAINT "EventAssignment_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DonationEntry" ADD CONSTRAINT "DonationEntry_enteredById_fkey" FOREIGN KEY ("enteredById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
