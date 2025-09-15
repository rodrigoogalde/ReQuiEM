'use server'

import prisma from "@/src/lib/prisma"

export async function createArea(formData: FormData): Promise<void> {
    const name = formData.get('name') as string
    const description = formData.get('description') as string
    
    await prisma.area.create({
        data: {
            name,
            description,
        },
    })

    return
}