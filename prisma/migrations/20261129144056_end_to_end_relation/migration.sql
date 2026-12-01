-- AlterTable
ALTER TABLE "User" ADD COLUMN     "mosqueId" TEXT;

-- CreateTable
CREATE TABLE "Mosque" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "address" TEXT NOT NULL,
    "status" "ApprovalStatus" NOT NULL DEFAULT 'PENDING',
    "mosqueAdminId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Mosque_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Mosque_mosqueAdminId_key" ON "Mosque"("mosqueAdminId");

-- CreateIndex
CREATE INDEX "Mosque_status_idx" ON "Mosque"("status");

-- CreateIndex
CREATE INDEX "User_mosqueId_approvalStatus_idx" ON "User"("mosqueId", "approvalStatus");

-- AddForeignKey
ALTER TABLE "User" ADD CONSTRAINT "User_mosqueId_fkey" FOREIGN KEY ("mosqueId") REFERENCES "Mosque"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Mosque" ADD CONSTRAINT "Mosque_mosqueAdminId_fkey" FOREIGN KEY ("mosqueAdminId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
