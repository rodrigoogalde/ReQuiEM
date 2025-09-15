'use server'

import { Profile, ProfileType, Prisma } from '@/src/generated/prisma'
import prisma from '@/src/lib/prisma'
import { BaseCRUD } from '../base'

// Type definitions for Profile CRUD operations
type ProfileCreateInput = Prisma.ProfileCreateInput
type ProfileUpdateInput = Prisma.ProfileUpdateInput
type ProfileWhereInput = Prisma.ProfileWhereInput

// Profile-specific filter interface
export interface ProfileFilter {
  name?: string
  type?: ProfileType
  areaId?: string
  deleted?: boolean
  // Operator-based filters
  name__contains?: string
  name__startsWith?: string
  createdAt__gte?: Date
  createdAt__lte?: Date
}

/**
 * Profile CRUD operations extending BaseCRUD
 */
export class ProfileCRUD extends BaseCRUD<Profile, ProfileCreateInput, ProfileUpdateInput, ProfileWhereInput> {
  constructor() {
    super('Profile', prisma.profile)
  }

  /**
   * Get profiles by area
   */
  async getByArea(areaId: string, includeDeleted: boolean = false) {
    const filters: ProfileFilter = {
      areaId,
      ...(includeDeleted ? {} : { deleted: false })
    }
    
    return this.getAll(filters, {
      include: {
        area: true,
        users: true
      },
      orderBy: { name: 'asc' }
    })
  }

  /**
   * Get profiles by type
   */
  async getByType(type: ProfileType, includeDeleted: boolean = false) {
    const filters: ProfileFilter = {
      type,
      ...(includeDeleted ? {} : { deleted: false })
    }
    
    return this.getAll(filters, {
      include: {
        area: true,
        users: true
      },
      orderBy: { name: 'asc' }
    })
  }

  /**
   * Search profiles by name
   */
  async searchByName(searchTerm: string, includeDeleted: boolean = false) {
    const filters: ProfileFilter = {
      name__contains: searchTerm,
      ...(includeDeleted ? {} : { deleted: false })
    }
    
    return this.getAll(filters, {
      include: {
        area: true,
        users: true
      },
      orderBy: { name: 'asc' }
    })
  }

  /**
   * Get active profiles (not deleted)
   */
  async getActive() {
    return this.getAll({ deleted: false }, {
      include: {
        area: true,
        users: true
      },
      orderBy: { name: 'asc' }
    })
  }

  /**
   * Create profile with validation
   */
  async createProfile(data: {
    name: string
    type: ProfileType
    areaId: string
  }) {
    return this.create({
      name: data.name,
      type: data.type,
      area: {
        connect: { id: data.areaId }
      }
    }, {
      include: {
        area: true,
        users: true
      }
    })
  }

  /**
   * Update profile
   */
  async updateProfile(id: string, data: Partial<{
    name: string
    type: ProfileType
    areaId: string
  }>) {
    const updateData: ProfileUpdateInput = {}
    
    if (data.name) updateData.name = data.name
    if (data.type) updateData.type = data.type
    if (data.areaId) {
      updateData.area = {
        connect: { id: data.areaId }
      }
    }

    return this.update(id, updateData, {
      include: {
        area: true,
        users: true
      }
    })
  }
}

// Export a singleton instance
export const profileCRUD = new ProfileCRUD()
