'use server'

import prisma from "@/src/lib/prisma"
import type { Area } from "@/src/generated/prisma"

export async function getAllAreas(): Promise<Area[]> {
  const areas = await prisma.area.findMany({})
  // Convert to JSON-serializable format

  return JSON.parse(JSON.stringify(areas))
}
