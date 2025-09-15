'use client'

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/src/components/ui/table";
import { useRouter } from "next/navigation"
import { StrAvatar } from "@/src/components/ui/avatar";
import { isTailwindColor } from "@/src/utils/colors";
import { Head } from "@/src/components/head/Head";
import type { AreaPopulated } from "@/src/types/area";

export default function Area({areas} : {areas: AreaPopulated[]}) {
  const router = useRouter();
  return (
    <>
      {areas.map((area: AreaPopulated) => (
        <div key={area.id} className="mb-10">
          <Head
            title={area.name}
            description={area.description}
            components={[]}
          />

          { area.profiles.map((profile) => (
            <div key={profile.id}>
              <h2 className="leading-none font-semibold text-lg px-6 py-2 mb-2 mt-10 sm:mb-0">
                {profile.type === 'TEACHER' ? 'Profesores' : 'Residentes'}
              </h2>
              <Table className="w-full">
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-12"></TableHead>
                    <TableHead>Nombre</TableHead>
                    <TableHead>Email</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {profile.users.map((user) => (
                    <TableRow key={user.id} onClick={() => router.push(`/area/${user.id}`)} className="hover:cursor-pointer hover:bg-muted">
                      <TableCell>
                        <StrAvatar 
                          color={isTailwindColor(user.image) ? user.image : 'gray'}
                          name={user.name || ""} />
                      </TableCell>
                      <TableCell>{user.name || "Sin nombre"}</TableCell>
                      <TableCell>{user.email || "Sin email"}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
            ))}
        </div>
      ))}
    </>
  );
}
