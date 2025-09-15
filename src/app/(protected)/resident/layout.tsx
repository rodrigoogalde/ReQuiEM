import { redirect } from "next/navigation";
import { getCurrentUser } from "@/src/actions/user/getUser";
import { ProfileType } from "@/src/generated/prisma";

export default async function Layout({ children }: { children: React.ReactNode }) {

  const user = await getCurrentUser();

  if (!user?.profiles.some((profile) => profile.type === ProfileType.RESIDENT)) {
    redirect("/unauthorized"); 
  }

  return <div>{children}</div>;
}
