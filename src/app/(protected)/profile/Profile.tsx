import { StrAvatar } from "@/src/components/ui/avatar"
import { Label } from "@/src/components/ui/label"
import type { UserWithProfiles } from "@/src/types/user"
import { PROFILE_TYPE_LABELS } from "@/src/types/profile"

export default async function Profile({user} : {user: UserWithProfiles}) {
  
  return (
    <div className="sm:space-x-6 flex flex-col sm:flex-row w-full mx-auto items-center sm:items-start">
      <StrAvatar color={'gray'} name={user.name} className="size-20 text-4xl mb-6"/>
      <div className="space-y-8 flex-col">
        <Label className="text-2xl justify-center sm:justify-start">{user.name}</Label>

        <div className="flex flex-row text-lg">
          <div className="space-y-1 mr-2 sm:mr-6">
            <Label className="font-semibold text-base justify-start">Rut:</Label>
            <Label className="font-semibold text-base justify-start">Email:</Label>
            <Label className="font-semibold text-base justify-start">Teléfono móvil:</Label>
            <Label className="font-semibold text-base justify-start">Fecha de nacimiento:</Label>
          </div>

          <div className="space-y-1">
            <div className="text-base">{user.rut || <p className="text-muted-foreground">No disponible</p>}</div>
            <div className="text-base">{user.email || <p className="text-muted-foreground">No disponible</p>}</div>
          </div>
        </div>
        { 
          user.profiles && user.profiles.length > 0 && user.profiles.map((profile, index) => (
            <div key={index} className="flex">
              <p className="font-semibold mr-1">{PROFILE_TYPE_LABELS[profile.type]}</p> del área <p className="font-semibold ml-1">{profile.area.name}</p>
            </div>
          ))
        }
      </div>
    </div>
  )
}