'use server'

import { RecordStatus } from "@/generated/prisma";
import prisma from "@/lib/prisma";



export async function updateStatus(recordId: string) {

  const record = await prisma.record.update({
    where: { id: recordId },
    data: { status: RecordStatus.REVIEWED },
  });

  return record;
}
