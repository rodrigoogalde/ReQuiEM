'use server'

import type { User } from "@/src/generated/prisma"
import prisma from "@/src/lib/prisma"

// 2) Server Action para crear un usuario
export async function updateUser(formData: FormData) : Promise<User> {
  const profilesIds = JSON.parse(String(formData.get("profilesIds"))) as string[];


  const user = await prisma.user.update({
    where: { id: String(formData.get("id")) },
    data: {
      name: String(formData.get("name")),
      admin: formData.get("admin") === "true",
      email: String(formData.get("email")),
      profiles: {
        set: profilesIds.map(id => ({ id }))
      }
    }
  })

  // 6) Retornar objeto serializable
  return JSON.parse(JSON.stringify(user))
}

export async function updateMyUser(formData: FormData) : Promise<User> {
  const user = await prisma.user.update({
    where: { id: String(formData.get("id")) },
    data: {
      name: String(formData.get("name")),
      rut: String(formData.get("rut")),
    }
  })

  // 6) Retornar objeto serializable
  return JSON.parse(JSON.stringify(user))
}

