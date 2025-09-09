'use server'

import type { Profile } from "@/generated/prisma"
import prisma from "@/lib/prisma"

export async function getProfiles(): Promise<Profile[]> {
    const profiles = await prisma.profile.findMany()
    return profiles
}