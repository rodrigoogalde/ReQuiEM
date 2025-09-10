import { Prisma } from "@/generated/prisma";

export type UserWithProfiles = Prisma.UserGetPayload<{
    include: { 
        profiles: { include: { area: true } }
     };
}>;