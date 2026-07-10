/*
  Warnings:

  - You are about to drop the column `failureReason` on the `Purchase` table. All the data in the column will be lost.
  - You are about to drop the column `retryCount` on the `Purchase` table. All the data in the column will be lost.
  - Made the column `idempotencyKey` on table `Purchase` required. This step will fail if there are existing NULL values in that column.

*/
-- AlterTable
ALTER TABLE "Purchase" DROP COLUMN "failureReason",
DROP COLUMN "retryCount",
ALTER COLUMN "idempotencyKey" SET NOT NULL,
ALTER COLUMN "provider" SET DEFAULT 'OTHER';
