
import { Head } from "@/src/components/head/Head";
import { getAllRecords } from "@/src/actions/record/getAll";
import { DataTable } from "@/src/components/records/RecordsDataTable";
import { columns } from "@/src/components/records/RecordsTableColumn";

export default async function Page() {
  const records = await getAllRecords();
  const data = records.map((r) => ({
    id: r.id,
    resident: r.respondent.name || "Sin nombre",
    email: r.respondent.email || "Sin email",
    surgery: r.surgery.name,
    patientId: r.patientId,
    createdAt: r.createdAt,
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