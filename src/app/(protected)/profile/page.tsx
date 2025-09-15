import { getCurrentUser } from "@/src/actions/user/getUser";
import Profile from "./Profile";
import { redirect } from "next/navigation";
import { Button } from "@/src/components/ui/button";
import Link from "next/link";
import { logout } from "@/src/actions/auth/logout"

export default async function ProfilePage() {
  const user = await getCurrentUser()
  
  if (!user) {
    redirect('/unauthorized')
  }
  
  return (
    <div className="space-y-6 flex flex-col sm:w-1/2 mx-auto mt-10">
      <Profile user={user}/>
      <div className="flex mt-10 space-x-2 justify-center">
        <form action={logout} className="w-1/2 sm:w-1/3">
          <Button type="submit" variant="outline" className="w-full">
            Cerrar Sesión
          </Button>
        </form>
        <Link href="/profile/edit" className="w-1/2 sm:w-1/3">
          <Button className="w-full">
            Editar Perfil
          </Button>
        </Link>
      </div>
    </div>
  )
}