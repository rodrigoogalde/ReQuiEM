'use server'

import prisma from "@/src/lib/prisma";
import type { RecordPopulated } from "@/src/types/record";
/**
 * Obtiene un registro por su ID
 * @param recordId  ObjectId del record
 * @returns IRecord | null
 */
export async function getRecordByID(recordId: string): Promise<RecordPopulated | null> {
  const record = await prisma.record.findUnique({
    where: { id: recordId },
    include: {
      surgery: true,
      respondent: true,
      reviewer: true
    }
  })
  
  // console.log("\n Record found:", record);

  if (!record) return null;

  return record;
}

