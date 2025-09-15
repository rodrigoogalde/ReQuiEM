'use client'

import { Button } from "@/src/components/ui/button"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/src/components/ui/form"
import { Input } from "@/src/components/ui/input"
import { z } from "zod"
import { useRouter } from "next/navigation"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { formatRut, validateRut } from "@/src/utils/rut"
import { updateMyUser } from "@/src/actions/user/update"
import { User } from "@/src/generated/prisma"

const userSchema = z.object({
    name: z.string().min(1, "Ingresa tu nombre"),
    rut: z.string().refine((rut) => validateRut(rut), {
        message: "RUT ingresado no es válido",
    }),
})

export default function EditProfile({user} : {user: User}) {
  const router = useRouter()
  const form = useForm<z.infer<typeof userSchema>>({
      resolver: zodResolver(userSchema),
      defaultValues: {
          name: user.name || "",
          rut: user.rut || "",
      },
  })

  async function onSubmit(data: z.infer<typeof userSchema>) {
    const formData = new FormData()

    formData.append("id", user.id)
    formData.append("name", data.name)
    formData.append("rut", data.rut)

    try {
      await updateMyUser(formData)
      // toast.success("Cambios Relaizados Correctamente")
      router.push("/profile")
      // console.log("DATA:", data)
    } catch (error) {
      console.error("Error creating record:", error)
    }
  }

  return (
    <Form {...form}>
      <h1 className="text-2xl font-bold text-center mt-4">Editar Perfil</h1>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8 flex flex-col w-full max-w-sm mx-auto justify-center md:p-10 mt-6">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Nombre</FormLabel>
              <FormControl>
                <Input
                  placeholder="Nombre"
                  {...field}
                  onChange={(e) => {field.onChange(e.target.value)}}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="rut"
          render={({ field }) => (
            <FormItem>
              <FormLabel>RUT</FormLabel>
              <FormControl>
                <Input
                  placeholder="11.222.333-4"
                  {...field}
                  onChange={(e) => {
                    const formattedRut = formatRut(e.target.value);
                    field.onChange(formattedRut);
                  }}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormItem>
          <FormLabel>Email</FormLabel>
            <Input
              value={user.email}
              disabled
            />
        </FormItem>

        <Button type="submit" className="w-1/2 flex ml-auto mt-4" isLoading={form.formState.isSubmitting}>
          Guardar Cambios
        </Button>
      </form>
    </Form>
  )
}