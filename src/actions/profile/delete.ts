'use server'

import type { Profile } from "@/src/generated/prisma"
import prisma from "@/src/lib/prisma"

export async function deleteProfile(profileId: string): Promise<Profile | null> {
    await prisma.profile.delete({
        where: { id: profileId },
    })

    return null
}