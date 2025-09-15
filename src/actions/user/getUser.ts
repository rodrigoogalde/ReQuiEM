'use server'

import { auth } from "@/src/utils/auth"
import prisma from "@/src/lib/prisma";
import { UserWithProfiles } from "@/src/types/user";

export async function getCurrentUser() : Promise<null | UserWithProfiles> {
    const session = await auth()

    if (!session?.user?.email ) return null

    // Fetch the user from the database
    const user = await prisma.user.findUnique({
      where: { email: session.user.email},
      include: { 
        profiles: { include: { area: true } }
       },
    });
    if (!user) return null;

    return user; // Return user object or null if not found
}


export async function getUser(id: string) : Promise<null | UserWithProfiles> {
  const user = await prisma.user.findUnique({
    where: { id },
    include: { profiles: { include: { area: true } } },
  });
  return user;
}
