'use server'

import { RecordStatus } from "@/src/generated/prisma";
import { StepsRecordForm } from "../../stepsForm"
import prisma from "@/src/lib/prisma";

export default async function EditRecord(props: {params: Promise<{id: string}>}) {
    const params = await props.params;
    const record = await prisma.record.findUnique({
        where: { id: params.id },
        include: {
            surgery: true,
            respondent: true,
            reviewer: true
        }
    })


    if (!record){
        return <div>No se encontró el registro</div>
    }

    if (record.status !== RecordStatus.UNCOMPLETED) {
        return <div>El registro ya se completó</div>
    }

    return (
        <div className="flex flex-col w-full justify-center max-w-lg mx-auto md:p-10 px-4">
            <h1 className="text-2xl font-bold text-center">Completar Registro</h1>
            <StepsRecordForm record={JSON.parse(JSON.stringify(record))} />
        </div>
    )
}