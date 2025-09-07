'use server'

import { auth } from "@/auth"
import prisma from "@/lib/prisma";

export async function getCurrentUser() {
    const session = await auth()

    if (!session?.user ) return null

    // Fetch the user from the database
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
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
