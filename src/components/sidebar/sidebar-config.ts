import { ProfileType } from "@/src/generated/prisma"
import {
  LifeBuoy,
  BookOpen,
  Stethoscope,
  Send,
  Settings2,
  Paperclip,
  Book,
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
        title: "Registros por revisar",
        url: "#",
        icon: Book,
        isActive: true,
        showFor: [ProfileType.TEACHER],
        items: [
            {
            title: "Todos",
            url: "/teacher/records",
            },
            {
            title: "Analitica",
            url: "/teacher/dashboard",
            },
        ],
    },
    {
        title: "Mi Área",
        url: "/area",
        icon: Stethoscope,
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
          url: "/teacher/dashboard",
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