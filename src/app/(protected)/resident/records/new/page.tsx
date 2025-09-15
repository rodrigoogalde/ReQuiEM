'use server'

import { getSurgeries } from "@/src/actions/surgery/getSurgeries"
import RecordForm from "../recordForm"
import { Suspense } from "react"
import Loading from "@/src/app/loading"
import { getCurrentUser } from "@/src/actions/user/getUser"
import prisma from "@/src/lib/prisma"


export default async function NewRecord() {
    const surgeries = await getSurgeries()
    const respondent = await getCurrentUser()

    const respondentAreaIds = respondent?.profiles?.map(profile => profile.areaId) || []
    const reviewers = await prisma.user.findMany({
        where: {
            profiles: {
                some: {
                    type: "TEACHER",
                    areaId: {
                        in: respondentAreaIds
                    }
                }
            }
        }
    })

    return (
        <Suspense fallback={<Loading />}>
            <div className="flex flex-col w-full justify-center max-w-lg mx-auto md:p-10">
                <h1 className="text-2xl font-bold text-center">Nuevo Registro</h1>
                <RecordForm
                    surgeries={JSON.parse(JSON.stringify(surgeries))}
                    respondent={JSON.parse(JSON.stringify(respondent))}
                    reviewers={JSON.parse(JSON.stringify(reviewers))}
                />
            </div>
        </Suspense>
    )
}