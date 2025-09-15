import { Prisma } from "@/src/generated/prisma";

export type UserWithProfiles = Prisma.UserGetPayload<{
    include: { 
        profiles: { include: { area: true } }
     };
}>;