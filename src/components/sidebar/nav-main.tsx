"use client"

import { ChevronRight, type LucideIcon } from "lucide-react"
import { useState, useEffect } from "react"
import Link from "next/link"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/src/components/ui/collapsible"
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from "@/src/components/ui/sidebar"
import { UserWithProfiles } from "@/src/types/user"

export function NavMain({
  user,
  items,
}: {
  user: UserWithProfiles
  items: {
    title: string
    url: string
    icon?: LucideIcon
    isActive?: boolean
    showFor?: string[]
    items?: {
      title: string
      url: string
    }[]
  }[]
}) {
  const [openItems, setOpenItems] = useState<string[]>([])

  // Load state from localStorage on mount
  useEffect(() => {
    const savedOpenItems = localStorage.getItem("nav-main-open-items")
    if (savedOpenItems) {
      setOpenItems(JSON.parse(savedOpenItems))
    } else {
      // Initialize with currently active items
      const activeItems = items
        .filter((item) => item.isActive)
        .map((item) => item.title)
      setOpenItems(activeItems)
    }
  }, [items])

  // Save state to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem("nav-main-open-items", JSON.stringify(openItems))
  }, [openItems])

  const handleOpenChange = (itemTitle: string, isOpen: boolean) => {
    setOpenItems((prev) =>
      isOpen
        ? [...prev.filter((title) => title !== itemTitle), itemTitle]
        : prev.filter((title) => title !== itemTitle)
    )
  }

  return (

    <SidebarGroup>
      <SidebarGroupLabel>Plataforma</SidebarGroupLabel>
      <SidebarMenu>
        {items
          .filter((item) => {
            // Si no hay restricción de perfiles, mostramos el ítem
            if (!item.showFor) return true;

            // Si el ítem está restringido a 'ADMIN', verificamos si el usuario es admin
            if (item.showFor?.includes('ADMIN')) return user.admin;
            
            // Miramos si el usuario tiene algún perfil que coincida con los tipos en showFor
            return user.profiles?.some(profile => 
              item.showFor?.includes(profile.type)
            ) || false;
          })
          .map((item) => (

            <Collapsible
              key={item.title}
              asChild
              open={openItems.includes(item.title)}
              onOpenChange={(isOpen) => handleOpenChange(item.title, isOpen)}
              className="group/collapsible"
            >
              <SidebarMenuItem>
                <CollapsibleTrigger asChild>
                  <Link href={item.url}>
                    <SidebarMenuButton tooltip={item.title}>
                      {item.icon && <item.icon />}
                      <span>{item.title}</span>
                      { item?.items && <ChevronRight className="ml-auto transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90" /> }
                    </SidebarMenuButton>
                  </Link>

                </CollapsibleTrigger>
                <CollapsibleContent>
                  <SidebarMenuSub>
                    {item.items?.map((subItem) => (
                      <SidebarMenuSubItem key={subItem.title}>
                        <SidebarMenuSubButton asChild>
                          <a href={subItem.url}>
                            <span>{subItem.title}</span>
                          </a>
                        </SidebarMenuSubButton>
                      </SidebarMenuSubItem>
                    ))}
                  </SidebarMenuSub>
                </CollapsibleContent>
              </SidebarMenuItem>
            </Collapsible>
          ))}
      </SidebarMenu>
    </SidebarGroup>
  )
}
