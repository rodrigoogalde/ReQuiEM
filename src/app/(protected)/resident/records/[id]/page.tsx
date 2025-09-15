
import { updateStatus } from "@/src/actions/record/updateStatus";
import PastRecord from "@/src/components/records/PastRecord";
import { RecordStatus } from "@/src/generated/prisma";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/src/actions/user/getUser";
import { getRecordByID } from "@/src/actions/record/getByID";

export default async function Page(props: {params: Promise<{id: string}>}) {
  const { id } = await props.params;
  const currentUser = await getCurrentUser();
  const record = await getRecordByID(id);

  if (!record) {
    return <div>No se encontró el registro</div>;
  }

  if (!currentUser) {
    return <div>No se encontró el usuario</div>;
  }

  if (record.status === RecordStatus.COMPLETED) {
    updateStatus(id);
  }

  if (record.status === RecordStatus.UNCOMPLETED) {
    redirect(`/resident/records/${record.id}/complete`);
  }

  return(
    <div className="flex flex-col items-center">
      <PastRecord record={record} currentUser={currentUser} />
    </div>
  )
}
