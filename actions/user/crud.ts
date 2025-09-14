'use server'

import { User, Prisma } from '@/generated/prisma'
import prisma from '@/lib/prisma'
import { BaseCRUD } from '../base'

// Type definitions for User CRUD operations
type UserCreateInput = Prisma.UserCreateInput
type UserUpdateInput = Prisma.UserUpdateInput
type UserWhereInput = Prisma.UserWhereInput

// User-specific filter interface
export interface UserFilter {
  name?: string
  email?: string
  admin?: boolean
  deleted?: boolean
  rut?: string
  // Operator-based filters
  name__contains?: string
  email__contains?: string
  createdAt__gte?: Date
  createdAt__lte?: Date
}

/**
 * User CRUD operations extending BaseCRUD
 */
export class UserCRUD extends BaseCRUD<User, UserCreateInput, UserUpdateInput, UserWhereInput> {
  constructor() {
    super('User', prisma.user)
  }

  /**
   * Get user by email
   */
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

  /**
   * Get user by RUT
   */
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

  /**
   * Get admin users
   */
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

  /**
   * Search users by name or email
   */
  async search(searchTerm: string, includeDeleted: boolean = false) {
    // For complex OR conditions, we can use Prisma's OR operator directly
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

  /**
   * Get active users (not deleted)
   */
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

  /**
   * Create user with validation
   */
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

  /**
   * Update user
   */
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

  /**
   * Assign profile to user
   */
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

  /**
   * Remove profile from user
   */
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

// Export a singleton instance
export const userCRUD = new UserCRUD()
