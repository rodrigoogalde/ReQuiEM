
import { updateStatus } from "@/actions/record/updateStatus";
import PastRecord from "@/components/records/PastRecord";
import { RecordStatus } from "@/generated/prisma";
import prisma from "@/lib/prisma";
import { redirect } from "next/navigation";

export default async function Page(props: {params: Promise<{id: string}>}) {
  const { id } = await props.params;
  const record = await prisma.record.findUnique({
    where: { id: id },
    include: {
      surgery: true,
      respondent: true,
      reviewer: true
    }
  });

  if (!record) {
    return <div>No se encontró el registro</div>;
  }

  if (record.status === RecordStatus.COMPLETED) {
    updateStatus(id);
  }

  if (record.status === RecordStatus.UNCOMPLETED) {
    redirect(`/resident/records/${record.id}/complete`);
  }

  return(
    <div className="flex flex-col items-center">
      <PastRecord record={record} />
    </div>
  )
}
