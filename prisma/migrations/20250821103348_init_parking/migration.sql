/*
  Warnings:

  - You are about to drop the column `BookingTimeEnd` on the `bookings` table. All the data in the column will be lost.
  - You are about to drop the column `SessionEndTime` on the `bookings` table. All the data in the column will be lost.
  - You are about to drop the column `SessionStartTime` on the `bookings` table. All the data in the column will be lost.
  - You are about to drop the column `SessionStatus` on the `bookings` table. All the data in the column will be lost.
  - You are about to drop the column `created_at` on the `bookings` table. All the data in the column will be lost.
  - Added the required column `bookingTimeEnd` to the `bookings` table without a default value. This is not possible if the table is not empty.
  - Added the required column `sessionStatus` to the `bookings` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "public"."bookings" DROP COLUMN "BookingTimeEnd",
DROP COLUMN "SessionEndTime",
DROP COLUMN "SessionStartTime",
DROP COLUMN "SessionStatus",
DROP COLUMN "created_at",
ADD COLUMN     "bookingTimeEnd" TIMESTAMP(3) NOT NULL,
ADD COLUMN     "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "sessionEndTime" TIMESTAMP(3),
ADD COLUMN     "sessionStartTime" TIMESTAMP(3),
ADD COLUMN     "sessionStatus" TEXT NOT NULL;
