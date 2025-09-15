'use server'

import prisma from "@/src/lib/prisma"
import type { Surgery } from "@/src/generated/prisma";


export async function getSurgery(surgeryId: string): Promise<Surgery | null> {
    const surgery = await prisma.surgery.findUnique({
        where: { id: surgeryId },
    });
    if (!surgery) return null;

    return JSON.parse(JSON.stringify(surgery))
}