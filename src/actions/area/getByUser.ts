'use server'

import { getCurrentUser } from "@/src/actions/user/getUser"
import prisma from "@/src/lib/prisma"

export async function getArea() {

    const user = await getCurrentUser()
    if (!user) return null
    // console.log("user", user)

    const areasIds = user.profiles?.map(profile => profile.areaId) || []
    // console.log("role", role)
    
    // podría cambiar a findAll
    const areas = await prisma.area.findMany({
        where: {
            id: {
                in: areasIds
            }
        },
        include: {
            profiles: {
                include: {
                    users: true
                }
            },
            surgeries: true
        }
    })

    return areas
}
