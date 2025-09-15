'use server'

import { ProfileType, type Profile } from "@/src/generated/prisma"
import prisma from "@/src/lib/prisma"

export async function updateProfile(formData: FormData): Promise<Profile> {

    const id = formData.get("profileId")
    const name = formData.get("name")
    const type = formData.get("type")
    const areaId = formData.get("areaId")

    if (!name || !areaId || !type) {
        throw new Error("Name, areaId, and type are required")
    }

    const profile: Profile = await prisma.profile.update({
        where: { id: id as string },
        data: {
            name: String(name),
            type: type as ProfileType,
            areaId: areaId as string,
        },
    })

    // TODO: Cuando se crea un perfil con area y type que ya existe va a fallar, hay que manejar ese error

    return JSON.parse(JSON.stringify(profile))

}