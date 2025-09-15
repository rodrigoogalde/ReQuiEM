'use server'

import prisma from "@/src/lib/prisma"

import { revalidatePath } from "next/cache"

export async function deleteRecord(recordId: string): Promise<void> {

    await prisma.record.update({
        where: { id: recordId },
        data: { deleted: true },
    })

    revalidatePath("/admin/records")
}