import { getCurrentUser } from "@/src/actions/user/getUser";
import { redirect } from "next/navigation";

export default async function Layout({ children }: { children: React.ReactNode }) {

  const user = await getCurrentUser();

  if (!user?.admin) {
    redirect('/unauthorized');
  }

  return <div>{children}</div>;
}
