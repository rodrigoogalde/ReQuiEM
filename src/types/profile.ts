import { Prisma, ProfileType } from "@/src/generated/prisma"

export const PROFILE_TYPE_LABELS = {
    [ProfileType.RESIDENT]: "Residente",
    [ProfileType.TEACHER]:  "Profesor",
    [ProfileType.ASSISTANT]: "Ayudante",
};

export const PROFILE_TYPE_LABELS_RESIDENT_TEACHER = {
    [ProfileType.RESIDENT]: "Residente",
    [ProfileType.TEACHER]:  "Profesor",
};


export type ProfilePopulated = Prisma.ProfileGetPayload<{
    include: {
        users: true,
        area: true,
    }
}>
