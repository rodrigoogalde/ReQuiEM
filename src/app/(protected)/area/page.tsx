'use server'

import Area from "./Area"
import { getArea } from "@/src/actions/area/getByUser"
import { redirect } from "next/navigation"

export default async function AreaPage() {
  const areas = await getArea()
  if(!areas) redirect('/unauthorized')

  return <Area areas={JSON.parse(JSON.stringify(areas))}/>
}