import {
    Table,
    TableBody,
    TableCaption,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
  } from "@/src/components/ui/table"
import { Button } from "@/src/components/ui/button";
import Link from "next/link";
import { Edit} from "lucide-react";
import { deleteArea } from "@/src/actions/area/delete";
import { Head } from "@/src/components/head/Head";
import { Delete } from "@/src/components/tables/Delete";
import prisma from "@/src/lib/prisma";
  
export default async function Page() {
    const areas = await prisma.area.findMany();

    return (
        <>
        <Head
            title="Panel de áreas"
            description="Aquí puedes ver, editar y crear nuevas áreas"
            components={[
                <Link href={"/admin/areas/new"} key={"new-area-link"}>
                    <Button>
                        Crear nueva área
                    </Button>
                </Link>
            ]}
        />
        <Table className="w-full">
            <TableHeader>
                <TableRow>
                    <TableHead>Nombre</TableHead>
                    <TableHead>Descripcion</TableHead>
                    <TableHead>Acciones</TableHead>
                </TableRow>
            </TableHeader>  
            <TableBody>
                {areas.map((area) => (
                    <TableRow key={area.id}>
                        <TableCell>{area.name}</TableCell>
                        <TableCell>{area.description}</TableCell>
                        <TableCell className="flex items-center">
                            <Link href={`/admin/areas/edit/${area.id}`}>
                                <Button size='icon' variant='outline' className="mr-2">
                                    <Edit />
                                </Button>
                            </Link>
                            <Delete 
                                itemId={area.id} 
                                deleteAction={deleteArea} 
                                title="Eliminar área"
                                description="¿Estás seguro de que deseas eliminar esta área? Esta acción no se puede deshacer."
                            /> 
                        </TableCell>
                    </TableRow>
                ))
                }
            </TableBody>
            <TableCaption>
                Areas disponibles
            </TableCaption>
        </Table> 
        </>
    )
}
