
import { Head } from "@/components/head/Head";
import { getAllRecords } from "@/actions/record/getAll";
import { DataTable } from "@/components/records/RecordsDataTable";
import { columns } from "@/components/records/RecordsTableColumn";

export default async function Page() {
  const records = await getAllRecords();
  const data = records.map((r) => ({
    id: r._id.toString(),
    resident: r.resident.user.name || "Sin nombre",
    email: r.resident.user.email || "Sin email",
    surgery: r.surgery.name,
    patientId: r.patientId,
    createdAt: new Date(r.createdAt),
  }));

  return (
    <>
      <Head
        title="Panel de Registros"
        description="Aquí puedes ver y borrar registros de residentes"
        components={[]}
      />

      <DataTable data={data} columns={columns} />
    </>
  );
}