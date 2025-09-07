"use client"

import * as React from "react"
import {
  LifeBuoy,
  BookOpen,
  Bot,
  Send,
  Settings2,
  Paperclip,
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
          url: "#",
        },
        {
          title: "Perfiles",
          url: "#",
        },
        {
          title: "Áreas",
          url: "#",
        },
        {
          title: "Cirugias",
          url: "#",
        },
        {
          title: "Registros",
          url: "#",
        },
      ],
    },
  ],
  navFooter: [
    {
      title: "Ayuda",
      url: "#",
      icon: LifeBuoy,
    },
    {
      title: "Ayudanos a mejorar!",
      url: "#",
      icon: Send,
    },
  ],
}

export function AppSidebar({
    user,
    children,
    ...props
}: React.ComponentProps<typeof Sidebar> & { user: User | null}) {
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
                    </div>
                </header>
                {children}
            </SidebarInset>
        </SidebarProvider>
    )
}
