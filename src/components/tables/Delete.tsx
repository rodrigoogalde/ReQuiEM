'use client'

import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
} from "@/src/components/ui/dialog"
import { Button } from "@/src/components/ui/button"
import { Trash2Icon } from "lucide-react"
import { useForm } from "react-hook-form"
import { toast } from "sonner"
import * as React from "react";
import { useRouter } from "next/navigation";

type DeleteProps = {
  itemId: string
  deleteAction: (id: string) => Promise<unknown>
  title?: string
  description?: string
  redirectUrl?: string
}

type FormValues = {
  itemId: string
}

export function Delete({
  itemId,
  deleteAction,
  title = "Eliminar elemento",
  description = "¿Estás seguro de que deseas eliminar este elemento? Esta acción no se puede deshacer.",
  redirectUrl = ""
}: DeleteProps) {
    const [open, setOpen] = React.useState(false);
    const { handleSubmit, register, reset, formState } = useForm<FormValues>({
        defaultValues: { itemId }
    })
    const router = useRouter()


    const onSubmit = async (values: FormValues) => {
        try {
            await deleteAction(values.itemId)
            toast.success("Eliminado correctamente")
            setOpen(false)
            reset()
            router.push(redirectUrl)
        } catch (err) {
            toast.error("Error al eliminar")
            console.error(err)
        }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button size="icon" variant="outline">
            <Trash2Icon />
          </Button>
        </DialogTrigger>
        <DialogContent>
            <form onSubmit={handleSubmit(onSubmit)}>
                <DialogHeader>
                    <DialogTitle>{title}</DialogTitle>
                    <DialogDescription>{description}</DialogDescription>
                </DialogHeader>
                <input type="hidden" {...register("itemId")} />
                <DialogFooter className="flex flex-row justify-between">
                    <DialogClose asChild>
                        <Button variant="outline" disabled={formState.isSubmitting}>
                            Cancelar
                        </Button>
                    </DialogClose>
                    <Button type="submit" variant="destructive" isLoading={formState.isSubmitting}>
                        Eliminar
                    </Button>
                </DialogFooter>
            </form>
        </DialogContent>
    </Dialog>
  )
}
