'use server'

import { getCurrentUser } from "@/src/actions/user/getUser";
import ResidentSelect from "./residentSelect";
import { RecordsCompleted } from "@/src/components/charts/RecordsCompletedByResident";
import { TotalTypesOfSurgeryForResident } from "@/src/components/charts/TotalTipesOfSurgeryForResident";
import { Head } from "@/src/components/head/Head";
import { Suspense } from "react";
import Loading from "@/src/app/loading";
import StepsCompletedInTime from "@/src/components/charts/StepsCompletedInTime";
import ScaleSummary from "@/src/components/charts/ScaleSummary";
import { DownloadRecordsButton } from "@/src/components/records/DownloadRecordsButton";
import prisma from "@/src/lib/prisma";

export default async function TeacherDashboardPage({
  searchParams,
}: {
  searchParams: Promise < {
    resident: string
  } > ;
}) {
    const user = await getCurrentUser();

    if (!user) {
        return <p className="text-gray-500">Usuario no encontrado.</p>;
    }
    const residentId = (await searchParams).resident || undefined;

    const residents = await prisma.user.findMany({
        where: {
            profiles: {
                some: {
                    type: "RESIDENT",
                    areaId: {
                        in: user.profiles?.map(profile => profile.areaId) || []
                    }
                }
            }
        },
        include: {
            profiles: {
                include: {
                    area: true
                }
            }
        }
        });
    
    const records = await prisma.record.findMany({
        where: {
            respondentId: residentId,
            deleted: false
        },
        include: {
            surgery: true,
            reviewer: true,
            respondent: true
        }
    });

    if (!records || records.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center h-full max-w-4xl mx-auto">
            <Head
                title="Dashboard"
                description="Aquí puedes ver estadísticas y gráficos de los residentes que supervisas"
                components={[
                    <div key="1" className="flex items-center gap-4 justify-center">
                        <ResidentSelect residents={residents} />
                    </div>
                ]}
            />
            <div className="flex flex-col items-center justify-center h-full my-24">
                <h1 className="text-2xl font-bold mb-4">No hay registros</h1>
                <p >No hay registros para el residente seleccionado.</p>
            </div>
            </div>
        );
    }

    return (
        <div className="flex flex-col items-center justify-center h-full max-w-4xl mx-auto mb-20">
            <Head
                title="Dashboard"
                description="Aquí puedes ver estadísticas y gráficos de los residentes que supervisas"
                components={[
                    <DownloadRecordsButton
                        side="teacher"
                        key="1"
                    />,
                    <ResidentSelect key="2" residents={residents} />
                ]}
            />

            <Suspense fallback={<Loading />}>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8 w-full mb-8">
                    <div className="col-span-1 md:col-span-2">
                        <RecordsCompleted records={records} />
                    </div>
                    <div className="col-span-1">
                        <TotalTypesOfSurgeryForResident records={records} />
                    </div>
                    <div className="col-span-1">
                        <ScaleSummary records={records} />
                    </div>
                    <div className="col-span-1 md:col-span-2">
                        <StepsCompletedInTime records={records} />
                    </div>
                </div>
            </Suspense>
        </div>
    );
}