'use server'

import { auth } from "@/auth"
import prisma from "@/lib/prisma";
import { UserWithProfiles } from "@/types/user";

export async function getCurrentUser() : Promise<null | UserWithProfiles> {
    const session = await auth()

    if (!session?.user?.email ) return null

    // Fetch the user from the database
    const user = await prisma.user.findUnique({
      where: { email: session.user.email},
      include: { profiles: true },
    });
    if (!user) return null;

    return user; // Return user object or null if not found
}


export async function getUser(id: string) {
  const user = await prisma.user.findUnique({
    where: { id },
  });
  return user;
}
