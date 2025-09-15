import { getUser } from "@/src/actions/user/getUser";
import Profile from "../../profile/Profile";
import { redirect } from "next/navigation";

export default async function ProfilePage(props: {params: Promise<{id: string}>}) {
  const params = await props.params;
  const user = await getUser(params.id)
  if (!user) {
    redirect("/area");
  }

  return (
    <div className="space-y-6 flex flex-col sm:w-1/2 mx-auto mt-10">
      <Profile user={user}/> 
    </div>
  )
}