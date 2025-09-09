'use server'

import prisma from "@/lib/prisma"
import type { Prisma } from "@/generated/prisma";

type SurgeryWithArea = Prisma.SurgeryGetPayload<{ include: { area: true } }>;

export async function getSurgeries(): Promise<SurgeryWithArea[]> {
    const surgeries = await prisma.surgery.findMany({
        include: { area: true },
    });

    return JSON.parse(JSON.stringify(surgeries))
}