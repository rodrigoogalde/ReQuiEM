import { getRecordByID } from "@/src/actions/record/getByID";
import PastRecord from "@/src/components/records/PastRecord";
import { getCurrentUser } from "@/src/actions/user/getUser";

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

  return(
    <div className="flex flex-col items-center">
      <PastRecord record={record} currentUser={currentUser}/>
    </div>
  )
}