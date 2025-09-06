import { AreaForm } from "../../areaForm"
import prisma from "@/lib/prisma";


export default async function Page(props: {params: Promise<{id: string}>}) {
    const params = await props.params;

    // TODO: Mover a actions/area/getById.ts
    const area = await prisma.area.findUnique({
        where: { id: params.id },
    });

    if (!area) {
        return <div>No se encontró el área</div>
    }

    return (
        <div className="flex flex-col gap-6 min-h-svh w-full justify-center max-w-lg mx-auto md:p-10">
            <h1 className="text-2xl font-bold">Editar Área</h1>
            <AreaForm area={JSON.parse(JSON.stringify(area))}/>
        </div>
    )
}