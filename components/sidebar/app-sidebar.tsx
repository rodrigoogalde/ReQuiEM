"use client"

import * as React from "react"
import {
  LifeBuoy,
  BookOpen,
  Bot,
  Send,
  Settings2,
  Paperclip,
  ArrowLeft,
} from "lucide-react"

import { NavHead } from "./nav-head"
import { NavMain } from "@/components/sidebar/nav-main"
import { NavUser } from "@/components/sidebar/nav-user"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
  SidebarInset,
  SidebarTrigger,
  SidebarProvider
} from "@/components/ui/sidebar"
import { NavFooter } from "./nav-footer"
import { User } from "@/generated/prisma"
import { useRouter } from "next/navigation";
import { Button } from "../ui/button"

// This is sample data.
const data = {
  user: {
    name: "shadcn",
    email: "m@example.com",
    avatar: "/avatars/shadcn.jpg",
  },
  navMain: [
    {
      title: "Mis Registros",
      url: "#",
      icon: Paperclip,
      isActive: true,
      items: [
        {
          title: "Todos",
          url: "#",
        },
        {
          title: "Nuevo Registro",
          url: "#",
        },
        {
          title: "Analitica",
          url: "#",
        },
      ],
    },
    {
      title: "Mi Área",
      url: "#",
      icon: Bot,
      items: [
        {
          title: "Genesis",
          url: "#",
        },
        {
          title: "Explorer",
          url: "#",
        },
        {
          title: "Quantum",
          url: "#",
        },
      ],
    },
    {
      title: "Reportes",
      url: "#",
      icon: BookOpen,
      items: [
        {
          title: "Exportadores",
          url: "#",
        },
        {
          title: "Dashboards",
          url: "#",
        },
      ],
    },
    {
      title: "Administrador",
      url: "#",
      icon: Settings2,
      items: [
        {
          title: "Usuarios",
          url: "/admin/users",
        },
        {
          title: "Perfiles",
          url: "/admin/profiles",
        },
        {
          title: "Áreas",
          url: "/admin/areas",
        },
        {
          title: "Cirugias",
          url: "/admin/surgeries",
        },
        {
          title: "Registros",
          url: "/admin/records",
        },
      ],
    },
  ],
  navFooter: [
    {
      title: "Ayuda",
      url: "/contact",
      icon: LifeBuoy,
    },
    {
      title: "Ayudanos a mejorar!",
      url: "/contact",
      icon: Send,
    },
  ],
}

export function AppSidebar({
    user,
    children,
    ...props
}: React.ComponentProps<typeof Sidebar> & { user: User | null}) {
    const router = useRouter();
    return (
        <SidebarProvider>
            <Sidebar collapsible="icon" {...props}>
                <SidebarHeader>
                    <NavHead />
                </SidebarHeader>
                <SidebarContent>
                    <NavMain items={data.navMain} />
                    <NavFooter items={data.navFooter} className="mt-auto" />
                </SidebarContent>
                <SidebarFooter>
                    <NavUser user={user} />
                </SidebarFooter>
                <SidebarRail />
            </Sidebar>
            <SidebarInset>
                <header className="flex h-16 shrink-0 items-center gap-2 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12">
                    <div className="flex items-center gap-2 px-4">
                        <SidebarTrigger className="-ml-1" />
                        <Button variant="link" onClick={() => router.back()}><ArrowLeft className="h-2 w-2" />Volver</Button>
                    </div>
                </header>
                {children}
            </SidebarInset>
        </SidebarProvider>
    )
}
