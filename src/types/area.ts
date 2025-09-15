
import { Prisma } from "@/src/generated/prisma"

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