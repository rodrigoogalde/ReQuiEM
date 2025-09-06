import prisma from "@/lib/prisma";
import { ProfileForm } from "../profileForm";


export default async function NewProfilePage() {
  const areas = await prisma.area.findMany();
  return (
    <div className="flex flex-col gap-6 min-h-svh w-full justify-center max-w-lg mx-auto md:p-10">
      <h1 className="text-2xl font-bold">Crear nuevo perfil</h1>
      <ProfileForm areas={JSON.parse(JSON.stringify(areas))}/>
    </div>
  )
}