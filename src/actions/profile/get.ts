'use server'

import type { Profile } from "@/src/generated/prisma"
import prisma from "@/src/lib/prisma"

export async function getProfile(profileId: string): Promise<Profile | null> {
    const profile = await prisma.profile.findUnique({
        where: { id: profileId },
    })
    
    return profile
}