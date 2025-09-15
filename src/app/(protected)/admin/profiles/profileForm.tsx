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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/src/components/ui/select"
import { Alert, AlertDescription } from '@/src/components/ui/alert'
import { Input } from '@/src/components/ui/input'
import { toast } from 'sonner'
import { Area } from '@/src/generated/prisma'
import { Profile } from '@/src/generated/prisma'
import { PROFILE_TYPE_LABELS_RESIDENT_TEACHER } from '@/src/types/profile'
import { createProfile } from '@/src/actions/profile/create'
import { updateProfile } from '@/src/actions/profile/update'


// Esquema Zod para validar email y lista de profesores
const profileFormSchema = z.object({
  name:  z.string().min(1, 'El nombre es requerido'),
  type: z.string().min(1, 'El tipo es requerido'),
  area: z.string().min(1, 'El area es requerida'),
})

type ProfileFormValues = z.infer<typeof profileFormSchema>
type Props = { profile?: Profile, areas: Area[] }

export function ProfileForm({ profile, areas }: Props) {
  const router = useRouter()
  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: { 
      name: profile?.name || '', 
      type: profile?.type || '', 
      area: profile?.areaId || '' 
    },
  })

  // Enviar formulario
  async function onSubmit(values: ProfileFormValues) {
    try {
      const formData = new FormData()
      formData.append('name', values.name)
      formData.append('type', values.type);
      formData.append('areaId', values.area);

      if (profile) {
        formData.append('profileId', profile.id)
        await updateProfile(formData)
        toast.success('Perfil actualizado correctamente')
      } else {
        await createProfile(formData)
        toast.success('Perfil creado correctamente')
      }

      router.refresh()
      router.push('/admin/profiles')
    } catch (err) {
      console.error('Error en formulario perfil:', err)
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
              <FormLabel>Nombre del Perfil</FormLabel>
              <FormControl>
                <Input placeholder="Profesor de Urologia" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        {/* Tipo de perfil */}
        <FormField
          control={form.control}
          name="type"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Tipo de Perfil</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Selecciona un tipo de perfil" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {Object.entries(PROFILE_TYPE_LABELS_RESIDENT_TEACHER).map(([value, label]) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />


        <FormField
            control={form.control}
            name="area"
            render={({ field }) => (
                <FormItem>
                    <FormLabel>Area</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                            <SelectTrigger className="w-full">
                                <SelectValue placeholder="Selecciona un Area" />
                            </SelectTrigger>
                        </FormControl>

                        <SelectContent>
                            {areas.length > 0 ? (
                                areas.map((area) => (
                                    <SelectItem
                                        check={false}
                                        key={area.id}
                                        value={area.id}
                                    >
                                        {area.name}
                                    </SelectItem>
                                ))
                            ) : (
                                <Alert>
                                    <AlertDescription>
                                        No se encontraron áreas.
                                    </AlertDescription>
                                </Alert>
                            )}
                        </SelectContent>
                    </Select>
                </FormItem>
            )}
        />

        <div className="flex justify-end">
          <Button type="submit" isLoading={form.formState.isSubmitting}>
            {profile ? 'Actualizar Perfil' : 'Crear Perfil'}
          </Button>
        </div>
      </form>
    </Form>
  )
}