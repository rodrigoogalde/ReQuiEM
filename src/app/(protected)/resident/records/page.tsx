"use server";

import { getRecordsByCurrentUser } from "@/src/actions/record/getByUser";
import ResidentRecordsClient from "@/src/components/records/ResidentClient";

export default async function RecordsPage() {
  const records = await getRecordsByCurrentUser("resident");
  const serializableRecords = JSON.parse(JSON.stringify(records || []));

  return <ResidentRecordsClient records={serializableRecords} />
}
