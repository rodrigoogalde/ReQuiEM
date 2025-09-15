"use client"

import * as React from "react"
import {
  ArrowLeft,
} from "lucide-react"

import { NavHead } from "./nav-head"
import { NavMain } from "@/src/components/sidebar/nav-main"
import { NavUser } from "@/src/components/sidebar/nav-user"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarInset,
  SidebarTrigger,
  SidebarProvider
} from "@/src/components/ui/sidebar"
import { NavFooter } from "./nav-footer"
import { useRouter } from "next/navigation";
import { Button } from "../ui/button"
import { config } from "./sidebar-config"
import { UserWithProfiles } from "@/src/types/user"
import Link from "next/link"

export function AppSidebar({
    user,
    children,
    ...props
}: React.ComponentProps<typeof Sidebar> & { user: UserWithProfiles | null}) {
    const router = useRouter();
    return (
        <SidebarProvider>
            <Sidebar collapsible="icon" variant="inset" {...props}>
                <SidebarHeader>
                    <NavHead />
                </SidebarHeader>
                <SidebarContent>
                    { !user && <Button asChild><Link href="/login">Iniciar sesión</Link></Button> }
                    { user && <NavMain items={config.navMain} user={user} /> }
                    <NavFooter items={config.navFooter} className="mt-auto" />
                </SidebarContent>
                <SidebarFooter>
                    { user && <NavUser user={user} /> }
                </SidebarFooter>
            </Sidebar>
            <SidebarInset>
                <header className="flex h-16 shrink-0 items-center gap-2 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12">
                    <div className="flex items-center gap-2 px-4">
                        <SidebarTrigger className="-ml-1" />
                        <Button variant="link" onClick={() => router.back()}><ArrowLeft size={10} />Volver</Button>
                    </div>
                </header>
                {children}
            </SidebarInset>
        </SidebarProvider>
    )
}
