"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { COOKIE_CONSENT_EVENT, COOKIE_CONSENT_KEY } from "./google-analytics"

export default function CookieConsentBanner() {
  const pathname = usePathname()
  const [visible, setVisible] = useState(false)

  const gaEnabled = Boolean(process.env.NEXT_PUBLIC_GA_ID?.trim())
  const isAdmin = pathname?.startsWith("/admin")

  useEffect(() => {
    if (!gaEnabled || isAdmin) {
      setVisible(false)
      return
    }
    try {
      const saved = window.localStorage.getItem(COOKIE_CONSENT_KEY)
      setVisible(saved !== "accepted" && saved !== "declined")
    } catch {
      setVisible(false)
    }
  }, [gaEnabled, isAdmin])

  const handleChoice = (choice: "accepted" | "declined") => {
    try {
      window.localStorage.setItem(COOKIE_CONSENT_KEY, choice)
    } catch {
      // Ignore storage errors in private browsing modes
    }
    window.dispatchEvent(new Event(COOKIE_CONSENT_EVENT))
    setVisible(false)
  }

  if (!visible || isAdmin || !gaEnabled) return null

  return (
    <aside
      role="region"
      aria-label="Cookie and analytics preferences"
      className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-6 sm:max-w-md z-50 rounded-2xl border border-border bg-card/95 backdrop-blur-md p-4 shadow-xl"
    >
      <div className="space-y-3">
        <p className="text-xs sm:text-sm text-foreground leading-relaxed">
          This site uses optional analytics cookies to understand traffic and improve content. See our{" "}
          <Link href="/privacy" className="text-[#0056D2] dark:text-[#60A5FA] font-semibold underline underline-offset-2">
            Privacy Policy
          </Link>{" "}
          and{" "}
          <Link href="/cookies" className="text-[#0056D2] dark:text-[#60A5FA] font-semibold underline underline-offset-2">
            Cookie Notice
          </Link>
          .
        </p>
        <div className="flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={() => handleChoice("declined")}
            className="text-xs font-bold uppercase tracking-wider px-4 py-2 rounded-2xl border border-border text-foreground hover:bg-muted transition-colors cursor-pointer"
          >
            Decline
          </button>
          <button
            type="button"
            onClick={() => handleChoice("accepted")}
            className="text-xs font-bold uppercase tracking-wider px-4 py-2 rounded-2xl bg-[#0056D2] hover:bg-[#0044a8] text-white transition-colors cursor-pointer"
          >
            Accept
          </button>
        </div>
      </div>
    </aside>
  )
}
