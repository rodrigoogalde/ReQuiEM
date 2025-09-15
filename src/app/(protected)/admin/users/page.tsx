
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
import { deleteUser } from "@/src/actions/user/delete";

export default async function Page() {
  const users = await prisma.user.findMany({ include: { profiles: true } });

  return (
    <>
      <Head
        title="Panel de Usuarios"
        description="Aquí puedes ver, editar y crear nuevos usuarios."
        components={[
          <Link href="/admin/users/new" key="new-user-link">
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
                  deleteAction={deleteUser}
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