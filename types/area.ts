
import { Prisma } from "@/generated/prisma"

export type AreaPopulated = Prisma.AreaGetPayload<{
    include: {
        profiles: {
            include: {
                users: true
            }
        },
        surgeries: true
    }
}>