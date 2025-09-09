'use server'

import type { Profile } from "@/generated/prisma"
import prisma from "@/lib/prisma"

export async function deleteProfile(profileId: string): Promise<Profile | null> {
    await prisma.profile.delete({
        where: { id: profileId },
    })

    return null
}