import * as React from "react"

import {
  SidebarProvider,
  SidebarInset,
  TooltipProvider,
} from "@/components/ui/react"
import type { Locale } from "@/i18n/config"
import { AppSidebar } from "@/layouts/shell/app-sidebar"
import { Footer } from "@/layouts/shell/footer"
import { SiteHeader } from "@/layouts/shell/site-header"

export function AppShell({
  children,
  currentPath,
  avatarSrc,
  avatarSrcSet,
  pageTitle,
  locale = "en",
}: {
  children: React.ReactNode
  currentPath: string
  avatarSrc: string
  avatarSrcSet?: string
  pageTitle?: string
  locale?: Locale
}) {
  return (
    <TooltipProvider>
      <SidebarProvider>
        <AppSidebar
          currentPath={currentPath}
          avatarSrc={avatarSrc}
          avatarSrcSet={avatarSrcSet}
          locale={locale}
        />
        <SidebarInset className="min-w-0">
          <SiteHeader
            currentPath={currentPath}
            pageTitle={pageTitle}
            locale={locale}
          />
          <div className="flex-1">{children}</div>
          <Footer currentPath={currentPath} locale={locale} />
        </SidebarInset>
      </SidebarProvider>
    </TooltipProvider>
  )
}
