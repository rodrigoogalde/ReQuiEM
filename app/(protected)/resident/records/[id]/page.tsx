import { getRecordByID } from "@/actions/record/getByID";
import { updateStatus } from "@/actions/record/updateStatus";
import PastRecord from "@/components/records/PastRecord";
import { redirect } from "next/navigation";

export default async function Page(props: {params: Promise<{id: string}>}) {
  const { id } = await props.params;
  const record = await getRecordByID((await props.params).id)

  if (!record) {
    return <div>No se encontró el registro</div>;
  }

  if (record.status === "corrected") {
    updateStatus(id);
  }

  if (record.status === "uncompleted") {
    redirect(`/resident/complete-record/${record._id}`); 
  }

  return(
    <div className="flex flex-col items-center">
      <PastRecord record={record} side="resident" />
    </div>
  )
}
