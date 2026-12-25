"use client"

import { useState, useEffect } from "react"
import { usePathname } from "next/navigation"
import { X, Sun, Moon, Menu, ArrowRight } from "lucide-react"
import Link from "next/link"
import { useTheme } from "next-themes"
import { AnimatePresence, motion } from "framer-motion"
import { useSmoothScroll } from "@/components/motion"
import { MOTION_EASE } from "@/lib/motion/gsap"

/**
 * Bottom-to-top cubic-bezier rolling text hover animation.
 * Current text exits up (-100%), duplicate clone enters smoothly from below.
 */
function RollingText({
  text,
  duplicateClassName = "text-[#0056D2]",
}: {
  text: string
  duplicateClassName?: string
}) {
  return (
    <span className="relative inline-flex flex-col h-[1.3em] overflow-hidden select-none">
      <span className="inline-block transition-transform duration-300 ease-[cubic-bezier(0.25,1,0.5,1)] group-hover:-translate-y-full">
        {text}
      </span>
      <span
        className={`inline-block absolute top-full left-0 transition-transform duration-300 ease-[cubic-bezier(0.25,1,0.5,1)] group-hover:-translate-y-full ${duplicateClassName}`}
        aria-hidden="true"
      >
        {text}
      </span>
    </span>
  )
}

function AppearanceModeRow({
  isDark,
  onToggle,
  className = "",
}: {
  isDark: boolean
  onToggle: () => void
  className?: string
}) {
  return (
    <div className={`items-center justify-between ${className}`}>
      <span className="text-xs font-mono font-bold text-muted-foreground">
        Appearance Mode
      </span>
      <motion.button
        type="button"
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.96 }}
        onClick={onToggle}
        className="px-4 py-2 rounded-2xl border border-border/80 bg-card text-foreground font-bold text-xs flex items-center gap-2.5 shadow-2xs hover:border-[#0056D2] transition-colors cursor-pointer"
        aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      >
        {isDark ? (
          <>
            <Sun size={15} className="text-amber-400" />
            <span>Light Mode</span>
          </>
        ) : (
          <>
            <Moon size={15} className="text-slate-700" />
            <span>Dark Mode</span>
          </>
        )}
      </motion.button>
    </div>
  )
}

export default function Navigation() {
  const pathname = usePathname()
  const { stop: stopScroll, start: startScroll } = useSmoothScroll()
  const [isOpen, setIsOpen] = useState(false)
  const [mounted, setMounted] = useState(false)
  const { theme, setTheme, resolvedTheme } = useTheme()
  const isDark = (resolvedTheme || theme) === "dark"

  useEffect(() => {
    setMounted(true)
  }, [])

  // Lock body & Lenis scroll + handle Escape key + focus trap when drawer is open
  useEffect(() => {
    const previousFocus = isOpen ? (document.activeElement as HTMLElement | null) : null
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return
      if (e.key === "Escape") {
        setIsOpen(false)
        return
      }
      if (e.key === "Tab") {
        const drawer = document.getElementById("main-drawer")
        if (!drawer) return
        const focusables = Array.from(
          drawer.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
        ).filter((el) => el.offsetParent !== null)
        if (focusables.length === 0) return
        const first = focusables[0]
        const last = focusables[focusables.length - 1]
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault()
          last.focus()
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault()
          first.focus()
        }
      }
    }

    if (isOpen) {
      document.body.style.overflow = "hidden"
      stopScroll()
      window.addEventListener("keydown", handleKeyDown)
      requestAnimationFrame(() => {
        const drawer = document.getElementById("main-drawer")
        const firstFocusable = drawer?.querySelector<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
        firstFocusable?.focus()
      })
    } else {
      document.body.style.overflow = ""
      startScroll()
    }

    return () => {
      document.body.style.overflow = ""
      startScroll()
      window.removeEventListener("keydown", handleKeyDown)
      if (previousFocus && typeof previousFocus.focus === "function") {
        previousFocus.focus()
      }
    }
  }, [isOpen, stopScroll, startScroll])

  // Desktop header inline links
  const desktopNavItems = [
    { label: "About", href: "/about" },
    { label: "Portfolio", href: "/portfolio" },
    { label: "Community", href: "/community" },
    { label: "Journal", href: "/journal" },
  ]

  // Desktop drawer links
  const desktopDrawerItems = [
    { label: "Gallery", href: "/gallery" },
  ]

  // Mobile drawer links (All site links)
  const mobileDrawerItems = [
    { label: "Home", href: "/" },
    { label: "About", href: "/about" },
    { label: "Portfolio", href: "/portfolio" },
    { label: "Community", href: "/community" },
    { label: "Journal", href: "/journal" },
    { label: "Gallery", href: "/gallery" },
    { label: "Contact", href: "/contact" },
  ]

  return (
    <>
      {/* Dimmed Backdrop when Drawer is Open */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            key="nav-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22, ease: MOTION_EASE.framer }}
            onClick={() => setIsOpen(false)}
            aria-hidden="true"
            className="fixed inset-0 z-40 bg-black/50 backdrop-blur-xs"
          />
        )}
      </AnimatePresence>

      {/* ─── TOP SCREEN NOTCH HEADER + DYNAMIC DROPDOWN DRAWER ─── */}
      <header className="fixed top-0 left-1/2 -translate-x-1/2 z-50 w-[74%] sm:w-[86%] md:w-[90%] max-w-3xl">
        {/* Top Notch Bar (Flush to viewport top with straight sides and rounded bottom corners) */}
        <div className="relative z-50 bg-white dark:bg-[#020617] border-x border-b border-slate-200/90 dark:border-[#1E293B] shadow-xl rounded-b-2xl rounded-t-none px-3.5 sm:px-6 py-2 sm:py-2.5 flex items-center justify-between gap-2 sm:gap-5">
          {/* LEFT: Brand Wordmark */}
          <Link
            href="/"
            onClick={() => setIsOpen(false)}
            className="group flex items-center shrink-0 select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0056D2] rounded-2xl px-1 py-0.5"
            aria-label="Nestor Anyanwu - Home"
          >
            <motion.span
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              transition={{ type: "spring", stiffness: 450, damping: 24 }}
              className="font-heading text-base sm:text-lg font-extrabold tracking-tight whitespace-nowrap text-foreground group-hover:text-[#0056D2] dark:group-hover:text-[#60A5FA] transition-colors duration-200"
            >
              Nestor Anyanwu
            </motion.span>
          </Link>

          {/* CENTER: Desktop Navigation Links (Title Case and bold) */}
          <nav className="hidden md:flex items-center gap-1 lg:gap-2" aria-label="Primary navigation">
            {desktopNavItems.map((item) => {
              const isActive =
                item.href === "/"
                  ? pathname === "/"
                  : pathname === item.href || pathname?.startsWith(`${item.href}/`)

              return (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={() => setIsOpen(false)}
                  aria-current={isActive ? "page" : undefined}
                  className={`group relative px-3 py-1.5 text-[13px] lg:text-sm font-bold transition-colors duration-200 rounded-2xl ${
                    isActive
                      ? "text-[#0056D2] dark:text-[#60A5FA]"
                      : "text-foreground hover:text-[#0056D2] dark:hover:text-[#60A5FA]"
                  }`}
                >
                  <RollingText
                    text={item.label}
                    duplicateClassName={isActive ? "text-[#0044a8]" : "text-[#0056D2]"}
                  />
                </Link>
              )
            })}
          </nav>

          {/* RIGHT SIDE: Menu Toggle + Contact Button (Last on Desktop Navbar) */}
          <div className="flex items-center gap-2">
            <motion.button
              type="button"
              whileTap={{ scale: 0.92 }}
              onClick={() => setIsOpen(!isOpen)}
              className={`p-2 sm:p-2.5 rounded-2xl transition-colors cursor-pointer select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0056D2] flex items-center justify-center ${
                isOpen
                  ? "bg-secondary text-foreground hover:text-[#0056D2]"
                  : "text-foreground hover:text-[#0056D2] hover:bg-secondary/80"
              }`}
              aria-label={isOpen ? "Close menu" : "Open menu"}
              aria-expanded={isOpen}
              aria-controls="main-drawer"
            >
              {isOpen ? (
                <X size={20} className="stroke-[2.2] text-current" />
              ) : (
                <Menu size={20} className="stroke-[2.2] text-current" />
              )}
            </motion.button>

            <Link
              href="/contact"
              onClick={() => setIsOpen(false)}
              aria-current={pathname === "/contact" ? "page" : undefined}
              className="hidden md:inline-flex items-center justify-center px-4 py-1.5 rounded-2xl bg-[#0056D2] hover:bg-[#0044a8] text-white text-[13px] lg:text-sm font-bold transition-colors duration-200 shadow-xs shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0056D2] focus-visible:ring-offset-2"
            >
              Contact
            </Link>
          </div>
        </div>

        {/* ─── DYNAMIC DROPDOWN DRAWER OPENING FROM UNDER THE BAR ─── */}
        <AnimatePresence>
          {isOpen && (
            <motion.div
              key="main-drawer"
              id="main-drawer"
              role="dialog"
              aria-modal="true"
              aria-label="Navigation drawer"
              data-lenis-prevent
              initial={{ opacity: 0, y: -12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.98 }}
              transition={{ duration: 0.26, ease: MOTION_EASE.framer }}
              className="absolute top-full left-0 right-0 mt-2.5 z-40 origin-top bg-white/95 dark:bg-[#020617]/95 backdrop-blur-xl border border-slate-200/90 dark:border-[#1E293B] shadow-2xl rounded-2xl overflow-hidden max-h-[calc(100dvh-6.5rem)] overflow-y-auto"
            >
              {/* Drawer Content Container */}
              <div className="px-5 sm:px-6 md:px-8 py-5 flex flex-col">
                {/* DESKTOP VIEW: Appearance Mode Switch BEFORE Gallery & Contact */}
                {mounted && (
                  <AppearanceModeRow
                    isDark={isDark}
                    onToggle={() => setTheme(isDark ? "light" : "dark")}
                    className="hidden md:flex pb-4 mb-2 border-b border-border/40"
                  />
                )}

                {/* DESKTOP DRAWER LINKS LIST: ONLY GALLERY & CONTACT */}
                <nav className="hidden md:flex flex-col divide-y divide-border/30" aria-label="Secondary desktop navigation">
                  {desktopDrawerItems.map((item, idx) => {
                    const isActive = pathname === item.href || pathname?.startsWith(`${item.href}/`)

                    return (
                      <motion.div
                        key={item.label}
                        initial={{ opacity: 0, x: -8 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.22, delay: 0.04 * idx, ease: MOTION_EASE.framer }}
                      >
                        <Link
                          href={item.href}
                          onClick={() => setIsOpen(false)}
                          aria-current={isActive ? "page" : undefined}
                          className={`group flex items-center justify-between py-3.5 font-bold text-xl lg:text-2xl tracking-tight transition-colors cursor-pointer ${
                            isActive
                              ? "text-[#0056D2] dark:text-[#60A5FA]"
                              : "text-foreground hover:text-[#0056D2] dark:hover:text-[#60A5FA]"
                          }`}
                        >
                          <RollingText
                            text={item.label}
                            duplicateClassName={isActive ? "text-[#0044a8]" : "text-[#0056D2]"}
                          />
                          <ArrowRight
                            size={20}
                            className={`transition-all ${
                              isActive
                                ? "text-[#0056D2]"
                                : "text-muted-foreground group-hover:text-[#0056D2] group-hover:translate-x-1"
                            }`}
                          />
                        </Link>
                      </motion.div>
                    )
                  })}
                </nav>

                {/* MOBILE DRAWER LINKS LIST: ALL SITE LINKS */}
                <nav className="flex md:hidden flex-col divide-y divide-border/25" aria-label="Mobile navigation">
                  {mobileDrawerItems.map((item, idx) => {
                    const isActive =
                      item.href === "/"
                        ? pathname === "/"
                        : pathname === item.href || pathname?.startsWith(`${item.href}/`)

                    return (
                      <motion.div
                        key={item.label}
                        initial={{ opacity: 0, x: -6 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.2, delay: 0.025 * idx, ease: MOTION_EASE.framer }}
                      >
                        <Link
                          href={item.href}
                          onClick={() => setIsOpen(false)}
                          aria-current={isActive ? "page" : undefined}
                          className={`flex items-center justify-between py-2.5 text-sm font-bold transition-colors cursor-pointer ${
                            isActive
                              ? "text-[#0056D2] dark:text-[#60A5FA]"
                              : "text-foreground hover:text-[#0056D2] dark:hover:text-[#60A5FA]"
                          }`}
                        >
                          <span>{item.label}</span>
                          <ArrowRight
                            size={16}
                            className={isActive ? "text-[#0056D2]" : "text-muted-foreground"}
                          />
                        </Link>
                      </motion.div>
                    )
                  })}
                </nav>

                {/* MOBILE VIEW: Appearance Mode Switch AFTER mobile nav links */}
                {mounted && (
                  <AppearanceModeRow
                    isDark={isDark}
                    onToggle={() => setTheme(isDark ? "light" : "dark")}
                    className="flex md:hidden pt-4 mt-2 border-t border-border/40"
                  />
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>
    </>
  )
}
