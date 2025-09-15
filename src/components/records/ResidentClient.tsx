"use client";

import { useState } from "react";
import RecordCard from "@/src/components/cards/record-card";
import { RecordsFilterInput, RecordsFilterSelect } from "@/src/components/filters/RecordsFilters";
import { Head } from "../head/Head";
import { isISurgery } from "@/src/utils/validation";
import { Button } from "@/src/components/ui/button";
import { PlusIcon } from "lucide-react";
import Link from "next/link";

import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationPrevious,
  PaginationNext,
  PaginationEllipsis,
} from "@/src/components/ui/pagination";
import { RECORD_STATUS_LABELS, type RecordPopulated } from "@/src/types/record";


const statusLabels = {
  ALL: "Todos",
  ...RECORD_STATUS_LABELS,
};

const PAGE_SIZE = 12;

export default function ResidentRecordsClient({ records }: { records: RecordPopulated[] }) {
  const [searchSurgery, setSearchSurgery] = useState("");
  const [searchTeacher, setSearchTeacher] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  if (!records || records.length === 0) {
    return (
      <div className=" flex flex-col relative">
        <div className="leading-none text-center pt-10">No tienes registros todavía</div>
        <Link href="/resident/records/new">
          <Button className="fixed bottom-20 right-20" >
            <PlusIcon className="mr-2" />
            Crear Registro
          </Button>
        </Link>
      </div>
    )
  }

  const filteredRecords = records.filter((r) => {
    const validSurgery = isISurgery(r.surgery) && typeof r.surgery.name === "string";
    const validTeacher = r.reviewer && typeof r.reviewer.name === "string";

    if (validSurgery && validTeacher) {
      const matchesSearch = r.surgery.name.toLowerCase().includes(searchSurgery.toLowerCase());
      const matchesTeacher = r.reviewer.name.toLowerCase().includes(searchTeacher.toLowerCase());
      const matchesStatus = statusFilter === "ALL" || statusFilter === "" || r.status === statusFilter;
      return matchesSearch && matchesTeacher && matchesStatus;
    }
    return true;
  });

  const totalPages = Math.ceil(filteredRecords.length / PAGE_SIZE);
  const pageRecords = filteredRecords.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  function getPages(current: number, total: number) {
    if (total <= 5) return Array.from({ length: total }, (_, i) => i + 1);
    if (current <= 3) return [1, 2, 3, 4, "...", total];
    if (current >= total - 2) return [1, "...", total - 3, total - 2, total - 1, total];
    return [1, "...", current - 1, current, current + 1, "...", total];
  }

  const pages = getPages(currentPage, totalPages);

  return (
    <div className="bg-background flex flex-col relative">
      <Head
        title="Tus Registros"
        description="Aquí puedes ver y crear nuevos registros"
        components={[
          <div key="1" className="flex flex-row gap-2 sm:gap-4">
            <RecordsFilterInput
              search={searchSurgery}
              setSearch={setSearchSurgery}
              searchPlaceholder="Buscar por cirugía..."
            />
            <RecordsFilterInput
              search={searchTeacher}
              setSearch={setSearchTeacher}
              searchPlaceholder="Buscar por profesor..."
            />
          </div>,
          <div key="2" className="w-1/2 sm:w-full">
            <RecordsFilterSelect
              statusFilter={statusFilter}
              setStatusFilter={setStatusFilter}
              statusLabels={statusLabels}
            />
          </div>,
          <Link href="/resident/records/new" key="3">
            <Button className="hidden sm:flex" >
              <PlusIcon/>
              Crear Registro
            </Button>
          </Link>
        ]}
      />
      <div className="p-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:h-125 content-start">
        {pageRecords.map((r) => (
          <Link key={r.id} href={`/resident/records/${r.id}`}>
            <RecordCard
              record={r}
            />
          </Link>
        ))}
      </div>

      {/* PAGINACIÓN */}
      {totalPages > 1 && (
        <Pagination className="mt-8 mb-30">
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious
                href="#"
                onClick={e => {
                  e.preventDefault();
                  setCurrentPage(p => Math.max(1, p - 1));
                }}
                aria-disabled={currentPage === 1}
                tabIndex={currentPage === 1 ? -1 : 0}
              />
            </PaginationItem>
            {pages.map((p, i) =>
              p === "..." ? (
                <PaginationItem key={`ellipsis-${i}`}>
                  <PaginationEllipsis />
                </PaginationItem>
              ) : (
                <PaginationItem key={p}>
                  <PaginationLink
                    href="#"
                    isActive={Number(p) === currentPage}
                    onClick={e => {
                      e.preventDefault();
                      setCurrentPage(Number(p));
                    }}
                  >
                    {p}
                  </PaginationLink>
                </PaginationItem>
              )
            )}
            <PaginationItem>
              <PaginationNext
                href="#"
                onClick={e => {
                  e.preventDefault();
                  setCurrentPage(p => Math.min(totalPages, p + 1));
                }}
                aria-disabled={currentPage === totalPages}
                tabIndex={currentPage === totalPages ? -1 : 0}
              />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      )}

      <Link href="/resident/records/new" className="">
        <Button className="fixed bottom-10 right-10 sm:hidden" >
          <PlusIcon className=""/>
          Crear Registro
        </Button>
      </Link>
    </div>
  );
}
