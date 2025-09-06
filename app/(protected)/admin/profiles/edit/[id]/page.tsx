import prisma from '@/lib/prisma';
import { ProfileForm } from '../../profileForm';

export default async function Page(props: {params: Promise<{id: string}>}) {
    const params = await props.params;
    const areas = await prisma.area.findMany();
    const profile = await prisma.profile.findUnique({
        where: { id: params.id },
    });
    
    return (
      <div className="flex flex-col gap-6 min-h-screen w-full justify-center max-w-lg mx-auto p-6">
        <h1 className="text-2xl font-bold">Editar Perfil</h1>
        <ProfileForm profile={JSON.parse(JSON.stringify(profile))} areas={JSON.parse(JSON.stringify(areas))}/>
      </div>
    );
  }