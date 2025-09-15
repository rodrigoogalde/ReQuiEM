'use server'

import type { User } from "@/src/generated/prisma"
import prisma from "@/src/lib/prisma"

// 2) Server Action para crear un usuario
export async function createUser(formData: FormData) : Promise<User> {
  const profilesIds = JSON.parse(String(formData.get("profilesIds"))) as string[];


  const user = await prisma.user.create({
    data: {
      name: String(formData.get("name")),
      email: String(formData.get("email")),
      admin: formData.get("admin") === "true",
      profiles: {
        connect: profilesIds.map(id => ({ id }))
      }
    }
  })

  // 6) Retornar objeto serializable
  return JSON.parse(JSON.stringify(user))
}
