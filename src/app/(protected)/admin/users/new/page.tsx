import prisma from "@/src/lib/prisma";
import { UserForm } from "../userForm";


export default async function NewUserPage() {
  const profiles = await prisma.profile.findMany();
  return (
    <div className="flex flex-col gap-6 w-full max-w-lg mx-auto md:p-10">
      <h1 className="text-2xl font-bold">Crear nuevo usuario</h1>
      <UserForm profiles={JSON.parse(JSON.stringify(profiles))} />
    </div>
  )
}