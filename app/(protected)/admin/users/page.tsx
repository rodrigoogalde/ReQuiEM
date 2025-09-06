
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import prisma from "@/lib/prisma";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Edit } from "lucide-react";
import { Head } from "@/components/head/Head";
import { Delete } from "@/components/tables/Delete";

export default async function Page() {
  const users = await prisma.user.findMany({ include: { profiles: true } });

  return (
    <>
      <Head
        title="Panel de Usuarios"
        description="Aquí puedes ver, editar y crear nuevos usuarios."
        components={[
          <Link href="/admin/user/new" key="new-user-link">
            <Button>
              Crear nuevo usuario
            </Button>
          </Link>,
        ]}
      />

      <Table className="w-full">
        <TableHeader>
          <TableRow>
            <TableHead>Nombre</TableHead>
            <TableHead>Email</TableHead>
            <TableHead>Perfiles</TableHead>
            <TableHead>Acciones</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {users.map((user) => (
            <TableRow key={user.id.toString()}>
              <TableCell>{user.name || "Sin nombre"}</TableCell>
              <TableCell>{user.email || "Sin email"}</TableCell>
              <TableCell>{user.profiles.map(profile => profile.name).join(", ") || "Sin perfil"}</TableCell>
              <TableCell className="flex items-center">
                <Link href={`users/edit/${user.id}`}>
                  <Button size="icon" variant="outline" className="mr-2">
                    <Edit />
                  </Button>
                </Link>
                <Delete
                  itemId={user.id.toString()}
                  deleteAction={async () => {
                    //TODO: Mover a actions/user/delete.ts
                    'use server'
                    await prisma.user.delete({
                      where: { id: user.id },
                    })
                  }}
                  title="Eliminar usuario"
                  description="¿Estás seguro de que deseas eliminar este usuario? Esta acción no se puede deshacer."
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