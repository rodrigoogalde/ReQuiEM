import { ProfileType } from "@/generated/prisma"
import {
  LifeBuoy,
  BookOpen,
  Bot,
  Send,
  Settings2,
  Paperclip,
} from "lucide-react"

export const config = {
  navMain: [
    {
        title: "Mis Registros",
        url: "#",
        icon: Paperclip,
        isActive: true,
        showFor: [ProfileType.RESIDENT],
        items: [
            {
            title: "Todos",
            url: "/resident/records",
            },
            {
            title: "Nuevo Registro",
            url: "/resident/records/new",
            },
            {
            title: "Analitica",
            url: "/resident/dashboard",
            },
        ],
    },
    {
        title: "Mi Área",
        url: "/area",
        icon: Bot,
        showFor: [ProfileType.RESIDENT, ProfileType.TEACHER],
    },
    {
      title: "Reportes",
      url: "#",
      icon: BookOpen,
      showFor: [ProfileType.TEACHER],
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
        showFor: ['ADMIN'],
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