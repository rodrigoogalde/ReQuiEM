// @/src/components/teacher/TeacherDashboardClient.tsx
"use client";

import { useState, useEffect } from "react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/src/components/ui/select";
import { useSearchParams, useRouter } from 'next/navigation'
import type { User } from "@/src/generated/prisma";

export default function ResidentSelect({ residents }: { residents: User[] }) {
  const searchParams = useSearchParams()
  const router = useRouter();
  const initialId = searchParams.get("resident") || residents[0]?.id;
  const [selectedId, setSelectedId] = useState<string>(initialId);

  useEffect(() => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("resident", selectedId);
    router.replace(`?${params.toString()}`);
  }, [router, searchParams, selectedId]);

  if (residents.length === 0) {
    return <p>No residents available.</p>;
  }

  return (
    <Select onValueChange={(value) => setSelectedId(value)} defaultValue={selectedId}>
      <SelectTrigger>
        <SelectValue placeholder="Seleciona un residente" />
      </SelectTrigger>
      <SelectContent>
        {residents.map((resident) => (
          <SelectItem value={resident.id.toString()} key={resident.id.toString()}>
            {resident.name || "Sin nombre"}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
