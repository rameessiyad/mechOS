-- Trigram indexes make partial, case-insensitive search fast.
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- CreateEnum
CREATE TYPE "CustomerType" AS ENUM ('INDIVIDUAL', 'BUSINESS');

-- CreateEnum
CREATE TYPE "VehicleCategory" AS ENUM ('CAR', 'BIKE');

-- CreateEnum
CREATE TYPE "FuelType" AS ENUM ('PETROL', 'DIESEL', 'CNG', 'LPG', 'ELECTRIC', 'HYBRID', 'OTHER');

-- CreateEnum
CREATE TYPE "TransmissionType" AS ENUM ('MANUAL', 'AUTOMATIC', 'AMT', 'CVT', 'DCT', 'OTHER');

-- CreateTable
CREATE TABLE "counters" (
    "workshop_id" UUID NOT NULL,
    "key" VARCHAR(30) NOT NULL,
    "value" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "counters_pkey" PRIMARY KEY ("workshop_id","key")
);

-- CreateTable
CREATE TABLE "customers" (
    "id" UUID NOT NULL,
    "workshop_id" UUID NOT NULL,
    "customer_code" VARCHAR(20) NOT NULL,
    "name" VARCHAR(120) NOT NULL,
    "phone" VARCHAR(20) NOT NULL,
    "alternate_phone" VARCHAR(20),
    "email" VARCHAR(254),
    "address" VARCHAR(300),
    "city" VARCHAR(80),
    "state" VARCHAR(80),
    "pincode" VARCHAR(10),
    "customer_type" "CustomerType" NOT NULL DEFAULT 'INDIVIDUAL',
    "gst_number" VARCHAR(15),
    "notes" VARCHAR(1000),
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "customers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "vehicles" (
    "id" UUID NOT NULL,
    "workshop_id" UUID NOT NULL,
    "customer_id" UUID NOT NULL,
    "registration_number" VARCHAR(20) NOT NULL,
    "normalized_registration_number" VARCHAR(20) NOT NULL,
    "category" "VehicleCategory" NOT NULL,
    "brand" VARCHAR(60),
    "model" VARCHAR(60),
    "variant" VARCHAR(60),
    "manufacturing_year" SMALLINT,
    "fuel_type" "FuelType",
    "chassis_number" VARCHAR(30),
    "engine_number" VARCHAR(30),
    "transmission_type" "TransmissionType",
    "odometer_reading" INTEGER,
    "color" VARCHAR(40),
    "registration_date" DATE,
    "notes" VARCHAR(1000),
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "vehicles_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "customers_workshop_id_created_at_idx" ON "customers"("workshop_id", "created_at");

-- CreateIndex
CREATE INDEX "customers_workshop_id_phone_idx" ON "customers"("workshop_id", "phone");

-- CreateIndex
CREATE INDEX "customers_workshop_id_email_idx" ON "customers"("workshop_id", "email");

-- CreateIndex
CREATE INDEX "customers_name_idx" ON "customers" USING GIN ("name" gin_trgm_ops);

-- CreateIndex
CREATE UNIQUE INDEX "customers_workshop_id_customer_code_key" ON "customers"("workshop_id", "customer_code");

-- CreateIndex
CREATE INDEX "vehicles_customer_id_idx" ON "vehicles"("customer_id");

-- CreateIndex
CREATE INDEX "vehicles_workshop_id_created_at_idx" ON "vehicles"("workshop_id", "created_at");

-- CreateIndex
CREATE INDEX "vehicles_normalized_registration_number_idx" ON "vehicles" USING GIN ("normalized_registration_number" gin_trgm_ops);

-- CreateIndex
CREATE UNIQUE INDEX "vehicles_workshop_id_normalized_registration_number_key" ON "vehicles"("workshop_id", "normalized_registration_number");

-- AddForeignKey
ALTER TABLE "counters" ADD CONSTRAINT "counters_workshop_id_fkey" FOREIGN KEY ("workshop_id") REFERENCES "workshops"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "customers" ADD CONSTRAINT "customers_workshop_id_fkey" FOREIGN KEY ("workshop_id") REFERENCES "workshops"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "vehicles" ADD CONSTRAINT "vehicles_workshop_id_fkey" FOREIGN KEY ("workshop_id") REFERENCES "workshops"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "vehicles" ADD CONSTRAINT "vehicles_customer_id_fkey" FOREIGN KEY ("customer_id") REFERENCES "customers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
