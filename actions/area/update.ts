'use server'

import prisma from "@/src/lib/prisma"



export async function updateArea(formData: FormData): Promise<void> {
    const id = formData.get('areaId') as string
    const name = formData.get('name') as string
    const description = formData.get('description') as string

    await prisma.area.update({
        where: { id },
        data: {
            name,
            description
        }
    })

    return
}