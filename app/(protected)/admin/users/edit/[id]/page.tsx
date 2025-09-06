import prisma from "@/lib/prisma";
import { UserForm } from "../../userForm";


export default async function EditUserPage(props: {params: Promise<{id: string}>}) {
    const params = await props.params;
    const profiles = await prisma.profile.findMany();
    const user = await prisma.user.findUnique({
        where: { id: params.id },
        include: { profiles: true },
    });
    if (!user) {
        return <div>No se encontró el usuario</div>
    }
    
    return (
        <div className="flex flex-col gap-6 min-h-svh w-full justify-center max-w-lg mx-auto md:p-10">
        <h1 className="text-2xl font-bold">Editar usuario</h1>
        <UserForm user={user} profiles={JSON.parse(JSON.stringify(profiles))} />
        </div>
    )
}