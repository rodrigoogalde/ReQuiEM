'use server'


import { getCurrentUser } from '@/src/actions/user/getUser'
import prisma from '@/src/lib/prisma'
import type { RecordPopulated } from '@/src/types/record'

/**
 * Obtiene los registros de un residente por su ID.
 * @param residentId  ObjectId del residente
 * @returns IRecord[] | null
 */
export async function getRecordsByCurrentUser( side: "resident" | "teacher" ) : Promise< null | RecordPopulated[]>  {

    const user = await getCurrentUser()
    if (!user) return null

    if (side === "resident") {
        return await prisma.record.findMany({
            where: {
                respondentId: user.id
            },
            include: {
                surgery: true,
                respondent: true,
                reviewer: true
            },
            orderBy: {
                createdAt: 'desc'
            }
        })
    } else if (side === "teacher") {
        return await prisma.record.findMany({
            where: {
                reviewerId: user.id
            },
            include: {
                surgery: true,
                respondent: true,
                reviewer: true
            },
            orderBy: {
                createdAt: 'desc'
            }
        })
    }
    return null
}

