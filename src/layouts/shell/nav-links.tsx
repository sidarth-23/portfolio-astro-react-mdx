import {
  SidebarGroup,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/react"
import { isActiveLink } from "@/lib/utils"

import type { ReactNode } from "react"

export function NavLinks({
  items,
  currentPath,
}: {
  items: {
    title: string
    url: string
    icon: ReactNode
  }[]
  currentPath: string
}) {
  return (
    <SidebarGroup>
      <SidebarMenu className="gap-1.5">
        {items.map((item) => (
          <SidebarMenuItem key={item.title}>
            <SidebarMenuButton
              asChild
              tooltip={item.title}
              className="sidebar-nav-link h-10 gap-3 rounded-xl text-sidebar-foreground/80 transition-colors duration-150 hover:bg-sidebar-accent/60 hover:text-sidebar-foreground data-[active=true]:bg-sidebar-accent data-[active=true]:font-medium data-[active=true]:text-sidebar-accent-foreground data-[active=true]:shadow-[inset_0_0_0_1px_var(--sidebar-border)]"
              isActive={isActiveLink(currentPath, item.url)}
            >
              <a href={item.url}>
                {item.icon}
                <span>{item.title}</span>
              </a>
            </SidebarMenuButton>
          </SidebarMenuItem>
        ))}
      </SidebarMenu>
    </SidebarGroup>
  )
}
