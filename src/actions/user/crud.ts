'use server'

import { User, Prisma } from '@/src/generated/prisma'
import prisma from '@/src/lib/prisma'
import { BaseCRUD } from '../base'

type UserCreateInput = Prisma.UserCreateInput
type UserUpdateInput = Prisma.UserUpdateInput
type UserWhereInput = Prisma.UserWhereInput

interface UserFilter {
  name?: string
  email?: string
  admin?: boolean
  deleted?: boolean
  rut?: string
  createdAt__gte?: Date
  createdAt__lte?: Date
}

class UserCRUD extends BaseCRUD<User, UserCreateInput, UserUpdateInput, UserWhereInput> {
  constructor() {
    super('User', prisma.user)
  }

  async getByEmail(email: string) {
    return this.getOne({ email }, {
      include: {
        profiles: {
          include: {
            area: true
          }
        },
        accounts: true,
        sessions: true
      }
    })
  }

  async getByRut(rut: string) {
    return this.getOne({ rut }, {
      include: {
        profiles: {
          include: {
            area: true
          }
        }
      }
    })
  }

  async getAdmins(includeDeleted: boolean = false) {
    const filters: UserFilter = {
      admin: true,
      ...(includeDeleted ? {} : { deleted: false })
    }
    
    return this.getAll(filters, {
      include: {
        profiles: {
          include: {
            area: true
          }
        }
      },
      orderBy: { name: 'asc' }
    })
  }

  async search(searchTerm: string, includeDeleted: boolean = false) {
    const whereConditions = {
      OR: [
        { name: { contains: searchTerm, mode: 'insensitive' as const } },
        { email: { contains: searchTerm, mode: 'insensitive' as const } }
      ],
      ...(includeDeleted ? {} : { deleted: false })
    }
    
    return this.getAll(whereConditions, {
      include: {
        profiles: {
          include: {
            area: true
          }
        }
      },
      orderBy: { name: 'asc' }
    })
  }

  async getActive() {
    return this.getAll({ deleted: false }, {
      include: {
        profiles: {
          include: {
            area: true
          }
        }
      },
      orderBy: { name: 'asc' }
    })
  }

  async createUser(data: {
    name: string
    email: string
    rut?: string
    admin?: boolean
    image?: string
  }) {
    return this.create({
      name: data.name,
      email: data.email,
      rut: data.rut,
      admin: data.admin || false,
      image: data.image
    }, {
      include: {
        profiles: {
          include: {
            area: true
          }
        }
      }
    })
  }

  async updateUser(id: string, data: Partial<{
    name: string
    email: string
    rut: string
    admin: boolean
    image: string
  }>) {
    const updateData: UserUpdateInput = {}
    
    if (data.name !== undefined) updateData.name = data.name
    if (data.email !== undefined) updateData.email = data.email
    if (data.rut !== undefined) updateData.rut = data.rut
    if (data.admin !== undefined) updateData.admin = data.admin
    if (data.image !== undefined) updateData.image = data.image

    return this.update(id, updateData, {
      include: {
        profiles: {
          include: {
            area: true
          }
        }
      }
    })
  }

  async assignProfile(userId: string, profileId: string) {
    return this.update(userId, {
      profiles: {
        connect: { id: profileId }
      }
    }, {
      include: {
        profiles: {
          include: {
            area: true
          }
        }
      }
    })
  }

  async removeProfile(userId: string, profileId: string) {
    return this.update(userId, {
      profiles: {
        disconnect: { id: profileId }
      }
    }, {
      include: {
        profiles: {
          include: {
            area: true
          }
        }
      }
    })
  }
}

export const userCRUD = new UserCRUD()
