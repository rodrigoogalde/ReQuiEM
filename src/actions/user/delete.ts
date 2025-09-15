'use server'

import type { User } from "@/src/generated/prisma"
import prisma from "@/src/lib/prisma"

// 2) Server Action para crear un usuario
export async function deleteUser(id: string) : Promise<User> {

  const user = await prisma.user.update({
    where: { id: id },
    data: { deleted: true }
  })

  // 6) Retornar objeto serializable
  return JSON.parse(JSON.stringify(user))
}
