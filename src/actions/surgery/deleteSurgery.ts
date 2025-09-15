'use server'


import prisma from "@/src/lib/prisma"
import { revalidatePath } from "next/cache"

export async function deleteSurgery(surgeryId: string): Promise<void> {
    await prisma.surgery.update({
        where: { id: surgeryId },
        data: { deleted: true },
    })


    revalidatePath("/admin/surgeries")
}