'use server'

import type { Profile } from "@/src/generated/prisma"
import prisma from "@/src/lib/prisma"

export async function getProfiles(): Promise<Profile[]> {
    const profiles = await prisma.profile.findMany()
    return profiles
}