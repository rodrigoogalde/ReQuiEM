import type { Surgery } from "@/src/generated/prisma";
import type { User } from "@/src/generated/prisma";

export function isISurgery(surgery: object | Surgery): surgery is Surgery {
    return typeof surgery === 'object' && surgery !== null && 'name' in surgery;
}

export function isIUser(user: object | User): user is User {
    return typeof user === 'object' && user !== null && 'name' in user;
}

