
import { RecordsCompleted } from "@/src/components/charts/RecordsCompletedByResident";
import ScaleSummary from "@/src/components/charts/ScaleSummary";
import { TotalTypesOfSurgeryForResident } from "@/src/components/charts/TotalTipesOfSurgeryForResident";
import { DownloadRecordsButton } from "@/src/components/records/DownloadRecordsButton";
import StepsCompletedInTime from "@/src/components/charts/StepsCompletedInTime";
import { Head } from "@/src/components/head/Head";
import { getCurrentUser } from "@/src/actions/user/getUser";
import prisma from "@/src/lib/prisma";

export default async function DashboardPage() {
  const user = await getCurrentUser();

  if (!user) {
    return <p className="text-gray-500">Usuario no encontrado.</p>;
  }

  const records = await prisma.record.findMany({
    where: {
      respondentId: user.id,
      deleted: false
    },
    include: {
      surgery: true,
      respondent: true,
      reviewer: true
    },
  });

  if (!records || records.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full">
        <h1 className="text-2xl font-bold mb-4">No hay registros</h1>
        <p className="text-gray-500">Crear un nuevo registro y podras ver estadísticas aquí.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8 items-center justify-center h-full max-w-4xl mx-auto mb-20">
      <Head
        title="Dashboard"
        description="Aquí puedes ver estadísticas y gráficos de tu desempeño como residente"
        components={[
          <DownloadRecordsButton
            side="resident"
            key="1"
          />
        ]}
      />


      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8 w-full mb-8">
        <div className="col-span-1 md:col-span-2">
          <RecordsCompleted records={records} />
        </div>
        <div className="col-span-1">
          <TotalTypesOfSurgeryForResident records={records} />
        </div>
        <div className="col-span-1">
          <ScaleSummary records={records} />
        </div>
        <div className="col-span-1 md:col-span-2">
          <StepsCompletedInTime records={records} />
        </div>
      </div>

      {/* <DownloadRecordsButton side="resident" className="fixed bottom-10 right-10 sm:hidden"/> */}
    </div> 
  );
}