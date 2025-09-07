'use server'


import prisma from "@/lib/prisma"
import { revalidatePath } from "next/cache"

export async function deleteArea(areaId: string): Promise<void> {

    await prisma.area.update({
        where: { id: areaId },
        data: { deleted: true },
    })

    revalidatePath("/admin/areas")
}