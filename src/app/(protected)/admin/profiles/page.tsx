
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/src/components/ui/table";
import prisma from "@/src/lib/prisma";
import { Button } from "@/src/components/ui/button";
import Link from "next/link";
import { Edit } from "lucide-react";
import { Head } from "@/src/components/head/Head";
import { Delete } from "@/src/components/tables/Delete";
import { PROFILE_TYPE_LABELS } from "@/src/types/profile";
import { deleteProfile } from "@/src/actions/profile/delete";

export default async function Page() {
  const profiles = await prisma.profile.findMany({ include: { area: true } });

  return (
    <>
      <Head
        title="Panel de Perfiles"
        description="Aquí puedes ver, editar y crear nuevos perfiles, un perfil es un conjunto de permisos que se asignan a un usuario."
        components={[
          <Link href="/admin/profiles/new" key="new-profile-link">
            <Button>
              Crear nuevo perfil
            </Button>
          </Link>,
        ]}
      />

      <Table className="w-full">
        <TableHeader>
          <TableRow>
            <TableHead>Nombre</TableHead>
            <TableHead>Tipo</TableHead>
            <TableHead>Área</TableHead>
            <TableHead>Acciones</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {profiles.map((profile) => (
            <TableRow key={profile.id.toString()}>
              <TableCell>{profile.name || "Sin nombre"}</TableCell>
              <TableCell>{PROFILE_TYPE_LABELS[profile.type] || "Sin tipo"}</TableCell>
              <TableCell>{profile.area.name || "Sin área"}</TableCell>
              <TableCell className="flex items-center">
                <Link href={`profiles/edit/${profile.id}`}>
                  <Button size="icon" variant="outline" className="mr-2">
                    <Edit />
                  </Button>
                </Link>
                <Delete
                  itemId={profile.id}
                  deleteAction={deleteProfile}
                  title="Eliminar perfil"
                  description="¿Estás seguro de que deseas eliminar este perfil? Esta acción no se puede deshacer."
                />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
        <TableCaption>Residentes disponibles</TableCaption>
      </Table>
    </>
  );
}
