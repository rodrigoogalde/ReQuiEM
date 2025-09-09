'use server'

import { Prisma } from "@/generated/prisma";
import prisma from "@/lib/prisma";

type RecordPopulated = Prisma.RecordGetPayload<{
    include: {
        respondent: true,
        reviewer: true,
        surgery: true
    }
}>;

export async function getAllRecords() : Promise<RecordPopulated[]> {

    const records = await prisma.record.findMany({
        where: { deleted: false },
        include: {
            respondent: true,
            reviewer: true,
            surgery: true
        }
    })
    
    return records 
}