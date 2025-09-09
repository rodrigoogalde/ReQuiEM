/*
  Warnings:

  - Made the column `deleted` on table `Record` required. This step will fail if there are existing NULL values in that column.

*/
-- AlterTable
ALTER TABLE "public"."Record" ALTER COLUMN "deleted" SET NOT NULL;

-- AlterTable
ALTER TABLE "public"."Surgery" ALTER COLUMN "deleted" SET DEFAULT false;
