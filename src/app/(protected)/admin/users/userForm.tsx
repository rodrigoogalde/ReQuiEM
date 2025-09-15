'use client'

import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { useRouter } from 'next/navigation'
import { Button } from '@/src/components/ui/button'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/src/components/ui/form'
import { Input } from '@/src/components/ui/input'
import { toast } from 'sonner'
import type { Prisma, Profile } from '@/src/generated/prisma'
import { MultiSelect } from '@/src/components/ui/multi-select'
import { updateUser } from '@/src/actions/user/update'
import { createUser } from '@/src/actions/user/create'
import { Checkbox } from '@/src/components/ui/checkbox'

export type UserWithProfiles = Prisma.UserGetPayload<{ include: { profiles: true } }>;

const userFormSchema = z.object({
  name:  z.string().min(1, 'El nombre es requerido'),
  email: z.string().min(1, 'El email es requerido').email('El email no es válido'),
  profiles: z.array(z.string()).min(1, 'El perfil es requerido'),
  admin: z.boolean().optional(),
})

type UserFormValues = z.infer<typeof userFormSchema>
type Props = { user?: UserWithProfiles, profiles: Profile[] }

export function UserForm({ user, profiles }: Props) {
  const router = useRouter()
  const form = useForm<UserFormValues>({
    resolver: zodResolver(userFormSchema),
    defaultValues: { 
      name: user?.name || '', 
      email: user?.email || '', 
      profiles: user?.profiles.map(profile => profile.id) || [],
      admin: user?.admin || false,
    },
  })

  // Enviar formulario
  async function onSubmit(values: UserFormValues) {
    try {
      const formData = new FormData()
      formData.append('name', values.name)
      formData.append('email', values.email);
      formData.append('profilesIds', JSON.stringify(values.profiles));
      formData.append('admin', JSON.stringify(values.admin));

      if (user) {
        formData.append('id', user.id)
        await updateUser(formData)
        toast.success('Usuario actualizado correctamente')
      } else {
        await createUser(formData)
        toast.success('Usuario creado correctamente')
      }

      router.refresh()
      router.push('/admin/users');
    } catch (err) {
      console.error('Error en formulario usuario:', err)
      toast.error('Ocurrió un error al guardar')
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 max-w-lg">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Nombre del Usuario</FormLabel>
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
              <FormLabel>Email</FormLabel>
              <FormControl>
                <Input placeholder="ejemplo@correo.com" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Tipo de perfil */}
        <FormField
          control={form.control}
          name="profiles"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Tipo de Perfil</FormLabel>
                <FormControl>
                    <MultiSelect
                        options={profiles.map(profile => ({
                            label: profile.name,
                            value: profile.id
                        }))}
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                        placeholder="Selecciona uno o más perfiles"
                    />
                </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="admin"
          render={({ field }) => (
            <FormItem className="flex flex-row items-start space-x-3 space-y-0">
              <FormControl>
                <Checkbox checked={field.value} onCheckedChange={field.onChange} />
              </FormControl>
              <FormLabel>Administrador</FormLabel>
            </FormItem>
          )}
        />

        <div className="flex justify-end">
          <Button type="submit" isLoading={form.formState.isSubmitting}>
            {user ? 'Actualizar Usuario' : 'Crear Usuario'}
          </Button>
        </div>
      </form>
    </Form>
  )
}