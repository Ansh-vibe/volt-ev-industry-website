-- CreateEnum
CREATE TYPE "Role" AS ENUM ('USER', 'ADMIN');

-- CreateEnum
CREATE TYPE "ModelCategory" AS ENUM ('SCOOTER', 'MOTORCYCLE', 'MOPED');

-- CreateEnum
CREATE TYPE "BookingStatus" AS ENUM ('PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED');

-- CreateTable
CREATE TABLE "User" (
    "id" UUID NOT NULL,
    "name" VARCHAR(100) NOT NULL,
    "email" VARCHAR(254) NOT NULL,
    "passwordHash" VARCHAR(100) NOT NULL,
    "role" "Role" NOT NULL DEFAULT 'USER',
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EvModel" (
    "id" UUID NOT NULL,
    "code" VARCHAR(40) NOT NULL,
    "name" VARCHAR(120) NOT NULL,
    "category" "ModelCategory" NOT NULL,
    "tagline" VARCHAR(200) NOT NULL,
    "description" TEXT NOT NULL,
    "imageUrl" VARCHAR(500) NOT NULL,
    "priceInr" DECIMAL(12,2) NOT NULL,
    "weightLbs" INTEGER NOT NULL,
    "topSpeedMph" INTEGER NOT NULL,
    "rangeMiles" INTEGER NOT NULL,
    "torqueNm" INTEGER NOT NULL,
    "slopePercent" INTEGER NOT NULL,
    "brakes" VARCHAR(80) NOT NULL,
    "batteryKwh" DECIMAL(6,2) NOT NULL,
    "chargeHours" DECIMAL(5,2) NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "EvModel_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TestRideBooking" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "modelId" UUID NOT NULL,
    "rideDate" DATE NOT NULL,
    "timeSlot" VARCHAR(20) NOT NULL,
    "city" VARCHAR(80) NOT NULL,
    "phone" VARCHAR(20) NOT NULL,
    "status" "BookingStatus" NOT NULL DEFAULT 'PENDING',
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "TestRideBooking_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "EvModel_code_key" ON "EvModel"("code");

-- CreateIndex
CREATE INDEX "EvModel_category_isActive_idx" ON "EvModel"("category", "isActive");

-- CreateIndex
CREATE INDEX "EvModel_priceInr_idx" ON "EvModel"("priceInr");

-- CreateIndex
CREATE INDEX "TestRideBooking_userId_rideDate_idx" ON "TestRideBooking"("userId", "rideDate");

-- CreateIndex
CREATE INDEX "TestRideBooking_modelId_rideDate_status_idx" ON "TestRideBooking"("modelId", "rideDate", "status");

-- CreateIndex
CREATE INDEX "TestRideBooking_status_rideDate_idx" ON "TestRideBooking"("status", "rideDate");

-- AddForeignKey
ALTER TABLE "TestRideBooking" ADD CONSTRAINT "TestRideBooking_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TestRideBooking" ADD CONSTRAINT "TestRideBooking_modelId_fkey" FOREIGN KEY ("modelId") REFERENCES "EvModel"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
