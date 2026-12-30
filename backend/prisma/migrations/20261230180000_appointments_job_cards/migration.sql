-- CreateEnum
CREATE TYPE "AppointmentStatus" AS ENUM ('SCHEDULED', 'CONFIRMED', 'CHECKED_IN', 'COMPLETED', 'CANCELLED', 'NO_SHOW');

-- CreateEnum
CREATE TYPE "ServiceCategory" AS ENUM ('GENERAL_SERVICE', 'PERIODIC_MAINTENANCE', 'REPAIR', 'BODY_PAINT', 'ELECTRICAL', 'AC_SERVICE', 'TYRE_WHEEL', 'WASHING_DETAILING', 'INSPECTION', 'OTHER');

-- CreateEnum
CREATE TYPE "JobCardStatus" AS ENUM ('OPEN', 'INSPECTION', 'WAITING_FOR_APPROVAL', 'APPROVED', 'IN_PROGRESS', 'ON_HOLD', 'QUALITY_CHECK', 'READY_FOR_DELIVERY', 'COMPLETED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "FuelLevel" AS ENUM ('EMPTY', 'QUARTER', 'HALF', 'THREE_QUARTERS', 'FULL');

-- CreateEnum
CREATE TYPE "InspectionResult" AS ENUM ('GOOD', 'NEEDS_ATTENTION', 'NOT_APPLICABLE');

-- CreateTable
CREATE TABLE "appointments" (
    "id" UUID NOT NULL,
    "workshop_id" UUID NOT NULL,
    "appointment_number" VARCHAR(20) NOT NULL,
    "customer_id" UUID NOT NULL,
    "vehicle_id" UUID,
    "appointment_date" DATE NOT NULL,
    "appointment_time" CHAR(5) NOT NULL,
    "service_category" "ServiceCategory" NOT NULL,
    "description" VARCHAR(1000),
    "notes" VARCHAR(1000),
    "assigned_advisor_id" UUID,
    "status" "AppointmentStatus" NOT NULL DEFAULT 'SCHEDULED',
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "appointments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "job_cards" (
    "id" UUID NOT NULL,
    "workshop_id" UUID NOT NULL,
    "job_card_number" VARCHAR(20) NOT NULL,
    "appointment_id" UUID,
    "customer_id" UUID NOT NULL,
    "vehicle_id" UUID NOT NULL,
    "odometer_reading" INTEGER NOT NULL,
    "fuel_level" "FuelLevel",
    "vehicle_condition" VARCHAR(1000),
    "inspection_notes" VARCHAR(2000),
    "expected_delivery_at" TIMESTAMPTZ(3),
    "assigned_advisor_id" UUID,
    "status" "JobCardStatus" NOT NULL DEFAULT 'OPEN',
    "internal_notes" VARCHAR(2000),
    "customer_notes" VARCHAR(2000),
    "completed_at" TIMESTAMPTZ(3),
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "job_cards_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "job_card_complaints" (
    "id" UUID NOT NULL,
    "job_card_id" UUID NOT NULL,
    "position" INTEGER NOT NULL DEFAULT 0,
    "description" VARCHAR(500) NOT NULL,
    "notes" VARCHAR(1000),
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "job_card_complaints_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "job_card_inspections" (
    "id" UUID NOT NULL,
    "job_card_id" UUID NOT NULL,
    "category" VARCHAR(40) NOT NULL,
    "item_name" VARCHAR(80) NOT NULL,
    "result" "InspectionResult",
    "remarks" VARCHAR(500),
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "job_card_inspections_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "job_card_accessories" (
    "id" UUID NOT NULL,
    "job_card_id" UUID NOT NULL,
    "accessory_name" VARCHAR(80) NOT NULL,
    "notes" VARCHAR(300),
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "job_card_accessories_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "job_card_status_history" (
    "id" UUID NOT NULL,
    "job_card_id" UUID NOT NULL,
    "previous_status" "JobCardStatus",
    "new_status" "JobCardStatus" NOT NULL,
    "changed_by_id" UUID NOT NULL,
    "remarks" VARCHAR(500),
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "job_card_status_history_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "job_card_mechanic_assignments" (
    "id" UUID NOT NULL,
    "job_card_id" UUID NOT NULL,
    "mechanic_id" UUID NOT NULL,
    "assigned_by_id" UUID NOT NULL,
    "assigned_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "removed_at" TIMESTAMPTZ(3),

    CONSTRAINT "job_card_mechanic_assignments_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "appointments_workshop_id_appointment_date_appointment_time_idx" ON "appointments"("workshop_id", "appointment_date", "appointment_time");

-- CreateIndex
CREATE INDEX "appointments_workshop_id_status_idx" ON "appointments"("workshop_id", "status");

-- CreateIndex
CREATE INDEX "appointments_customer_id_idx" ON "appointments"("customer_id");

-- CreateIndex
CREATE INDEX "appointments_vehicle_id_idx" ON "appointments"("vehicle_id");

-- CreateIndex
CREATE UNIQUE INDEX "appointments_workshop_id_appointment_number_key" ON "appointments"("workshop_id", "appointment_number");

-- CreateIndex
CREATE UNIQUE INDEX "job_cards_appointment_id_key" ON "job_cards"("appointment_id");

-- CreateIndex
CREATE INDEX "job_cards_workshop_id_status_idx" ON "job_cards"("workshop_id", "status");

-- CreateIndex
CREATE INDEX "job_cards_workshop_id_created_at_idx" ON "job_cards"("workshop_id", "created_at");

-- CreateIndex
CREATE INDEX "job_cards_workshop_id_completed_at_idx" ON "job_cards"("workshop_id", "completed_at");

-- CreateIndex
CREATE INDEX "job_cards_customer_id_idx" ON "job_cards"("customer_id");

-- CreateIndex
CREATE INDEX "job_cards_vehicle_id_idx" ON "job_cards"("vehicle_id");

-- CreateIndex
CREATE UNIQUE INDEX "job_cards_workshop_id_job_card_number_key" ON "job_cards"("workshop_id", "job_card_number");

-- CreateIndex
CREATE INDEX "job_card_complaints_job_card_id_idx" ON "job_card_complaints"("job_card_id");

-- CreateIndex
CREATE UNIQUE INDEX "job_card_inspections_job_card_id_category_item_name_key" ON "job_card_inspections"("job_card_id", "category", "item_name");

-- CreateIndex
CREATE INDEX "job_card_accessories_job_card_id_idx" ON "job_card_accessories"("job_card_id");

-- CreateIndex
CREATE INDEX "job_card_status_history_job_card_id_created_at_idx" ON "job_card_status_history"("job_card_id", "created_at");

-- CreateIndex
CREATE INDEX "job_card_mechanic_assignments_job_card_id_idx" ON "job_card_mechanic_assignments"("job_card_id");

-- CreateIndex
CREATE INDEX "job_card_mechanic_assignments_mechanic_id_removed_at_idx" ON "job_card_mechanic_assignments"("mechanic_id", "removed_at");

-- AddForeignKey
ALTER TABLE "appointments" ADD CONSTRAINT "appointments_workshop_id_fkey" FOREIGN KEY ("workshop_id") REFERENCES "workshops"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "appointments" ADD CONSTRAINT "appointments_customer_id_fkey" FOREIGN KEY ("customer_id") REFERENCES "customers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "appointments" ADD CONSTRAINT "appointments_vehicle_id_fkey" FOREIGN KEY ("vehicle_id") REFERENCES "vehicles"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "appointments" ADD CONSTRAINT "appointments_assigned_advisor_id_fkey" FOREIGN KEY ("assigned_advisor_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "job_cards" ADD CONSTRAINT "job_cards_workshop_id_fkey" FOREIGN KEY ("workshop_id") REFERENCES "workshops"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "job_cards" ADD CONSTRAINT "job_cards_appointment_id_fkey" FOREIGN KEY ("appointment_id") REFERENCES "appointments"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "job_cards" ADD CONSTRAINT "job_cards_customer_id_fkey" FOREIGN KEY ("customer_id") REFERENCES "customers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "job_cards" ADD CONSTRAINT "job_cards_vehicle_id_fkey" FOREIGN KEY ("vehicle_id") REFERENCES "vehicles"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "job_cards" ADD CONSTRAINT "job_cards_assigned_advisor_id_fkey" FOREIGN KEY ("assigned_advisor_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "job_card_complaints" ADD CONSTRAINT "job_card_complaints_job_card_id_fkey" FOREIGN KEY ("job_card_id") REFERENCES "job_cards"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "job_card_inspections" ADD CONSTRAINT "job_card_inspections_job_card_id_fkey" FOREIGN KEY ("job_card_id") REFERENCES "job_cards"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "job_card_accessories" ADD CONSTRAINT "job_card_accessories_job_card_id_fkey" FOREIGN KEY ("job_card_id") REFERENCES "job_cards"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "job_card_status_history" ADD CONSTRAINT "job_card_status_history_job_card_id_fkey" FOREIGN KEY ("job_card_id") REFERENCES "job_cards"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "job_card_status_history" ADD CONSTRAINT "job_card_status_history_changed_by_id_fkey" FOREIGN KEY ("changed_by_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "job_card_mechanic_assignments" ADD CONSTRAINT "job_card_mechanic_assignments_job_card_id_fkey" FOREIGN KEY ("job_card_id") REFERENCES "job_cards"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "job_card_mechanic_assignments" ADD CONSTRAINT "job_card_mechanic_assignments_mechanic_id_fkey" FOREIGN KEY ("mechanic_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "job_card_mechanic_assignments" ADD CONSTRAINT "job_card_mechanic_assignments_assigned_by_id_fkey" FOREIGN KEY ("assigned_by_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
