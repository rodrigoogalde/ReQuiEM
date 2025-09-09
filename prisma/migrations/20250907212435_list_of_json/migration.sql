/*
  Warnings:

  - The `osats` column on the `Record` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - The `steps` column on the `Record` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - The `osats` column on the `Surgery` table would be dropped and recreated. This will lead to data loss if there is data in the column.

*/
-- AlterTable
ALTER TABLE "public"."Record" DROP COLUMN "osats",
ADD COLUMN     "osats" JSONB[],
DROP COLUMN "steps",
ADD COLUMN     "steps" JSONB[];

-- AlterTable
ALTER TABLE "public"."Surgery" DROP COLUMN "osats",
ADD COLUMN     "osats" JSONB[];
