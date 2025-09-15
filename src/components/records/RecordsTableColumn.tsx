"use client"
 
import { ColumnDef } from "@tanstack/react-table"
import { ArrowUpDown } from "lucide-react"
import { Button } from "@/src/components/ui/button"
import { Delete } from "../tables/Delete"
import { deleteRecord } from "@/src/actions/record/delete"

export type Record = {
  id: string;
  resident: string;
  email: string;
  surgery: string;
  patientId: string;
  createdAt: Date;
}
 
export const columns: ColumnDef<Record>[] = [
    {
        header: "Residente",
        accessorKey: "resident",
        filterFn: "includesString",
    },
    {
        accessorKey: "email",
        filterFn: "includesString",
        header: ({ column }) => {
        return (
            <Button
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
            >
                Email
                <ArrowUpDown className="ml-2 h-4 w-4" />
            </Button>
        )
        },
    },
    {
        header: "Cirugía",
        accessorKey: "surgery",
        filterFn: "includesString",
    },
    {
        header: "Id Paciente",
        accessorKey: "patientId",
    },
    {
        header: "Fecha de Creación",
        accessorKey: "createdAt",
        cell: ({ getValue }) =>
            (getValue<Date>() as Date).toLocaleDateString("es-ES"),
    },
    {
    id: "delete",
    cell: ({ row }) => {
      return (
        <Delete itemId={row.original.id} deleteAction={deleteRecord} title="Eliminar registro"
          description="¿Estás seguro de que deseas eliminar este registro? Esta acción no se puede deshacer."
        />
      )
    }
    },
]