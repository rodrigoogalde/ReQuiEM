'use server'

import type { User } from "@/generated/prisma"
import prisma from "@/lib/prisma"

// 2) Server Action para crear un usuario
export async function updateUser(formData: FormData) : Promise<User> {
  const profilesIds = JSON.parse(String(formData.get("profilesIds"))) as string[];


  const user = await prisma.user.update({
    where: { id: String(formData.get("id")) },
    data: {
      name: String(formData.get("name")),
      email: String(formData.get("email")),
      profiles: {
        set: profilesIds.map(id => ({ id }))
      }
    }
  })

  // 6) Retornar objeto serializable
  return JSON.parse(JSON.stringify(user))
}

