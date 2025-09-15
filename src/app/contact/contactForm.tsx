'use client'

import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { Button } from "@/src/components/ui/button"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/src/components/ui/form"
import { Input } from "@/src/components/ui/input"
import { toast } from "sonner"
import { Textarea } from "@/src/components/ui/textarea"

export const ContactFormSchema = z.object({
    name: z.string().min(1, { message: "El nombre es requerido" }),
    email: z.string().min(1, { message: "El correo electrónico es requerido" }).email({ message: "Correo electrónico inválido" }),
    message: z.string().min(1, { message: "El mensaje es requerido" }),
})

export type ContactFormValues = z.infer<typeof ContactFormSchema>

export function ContactForm() {

    const form = useForm<ContactFormValues>({
      resolver: zodResolver(ContactFormSchema),
      defaultValues: {
        name: "",
        email: "",
        message: "",
      },
    })


  const onSubmit = async (data: ContactFormValues) => {
    try {
        // Send mail
        toast.success("Mensaje enviado correctamente a " + data.email)
        form.reset()
        
    } catch (error) {
        // Handle error
        console.error("Error sending contact message:", error)
        toast.error("Error enviando el mensaje")
    }
  }

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="space-y-8"
      >
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Nombre</FormLabel>
              <FormControl>
                <Input placeholder="Juan Pérez" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Correo Electrónico</FormLabel>
              <FormControl>
                <Input placeholder="juanperez@example.com" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="message"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Mensaje</FormLabel>
              <FormControl>
                <Textarea placeholder="Escribe tu mensaje aquí" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" isLoading={form.formState.isSubmitting}>Enviar</Button>
      </form>
    </Form>
  )

}