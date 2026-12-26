"use client"

import { usePathname } from "next/navigation"
import Navigation from "@/components/navigation"
import { SmoothScrollProvider, PageTransition, OverlayScrollbar } from "@/components/motion"

export default function SiteShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  if (pathname?.startsWith("/admin")) {
    return <>{children}</>
  }

  const fullBleedRoutes = [
    "/",
    "/about",
    "/portfolio",
    "/community",
    "/journal",
    "/contact",
    "/gallery",
    "/community/gallery",
    "/certifications",
    "/memberships",
    "/experience",
    "/projects",
    "/search",
    "/privacy",
    "/terms",
    "/cookies",
  ]
  const isFullBleed =
    fullBleedRoutes.includes(pathname || "") ||
    Boolean(pathname?.startsWith("/journal/")) ||
    Boolean(pathname?.startsWith("/community/")) ||
    Boolean(pathname?.startsWith("/portfolio/"))

  return (
    <SmoothScrollProvider>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:px-4 focus:py-2.5 focus:rounded-2xl focus:bg-[#0056D2] focus:text-white focus:text-xs focus:font-bold focus:uppercase focus:tracking-wider focus:shadow-lg focus:outline-none focus:ring-2 focus:ring-white"
      >
        Skip to main content
      </a>
      <Navigation />
      <OverlayScrollbar />
      <PageTransition>
        <div id="main-content" tabIndex={-1} className={`${isFullBleed ? "pt-0" : "pt-20 sm:pt-24"} outline-none`}>
          {children}
        </div>
      </PageTransition>
    </SmoothScrollProvider>
  )
}
