"use client"

import { useEffect, useState } from "react"
import Script from "next/script"

export const COOKIE_CONSENT_KEY = "nestor_cookie_consent_v1"
export const COOKIE_CONSENT_EVENT = "nestor:cookie-consent-changed"

const VALID_GA_ID_RE = /^G-[A-Z0-9]+$/i

function hasAnalyticsConsent(): boolean {
  if (typeof window === "undefined") return false
  try {
    return window.localStorage.getItem(COOKIE_CONSENT_KEY) === "accepted"
  } catch {
    return false
  }
}

// Consent- and env-gated GA4 component: only renders when NEXT_PUBLIC_GA_ID is valid AND user opted in
export default function GoogleAnalytics() {
  const gaId = process.env.NEXT_PUBLIC_GA_ID?.trim()
  const [allowed, setAllowed] = useState(false)

  useEffect(() => {
    setAllowed(hasAnalyticsConsent())
    const onConsentChange = () => setAllowed(hasAnalyticsConsent())
    window.addEventListener(COOKIE_CONSENT_EVENT, onConsentChange)
    window.addEventListener("storage", onConsentChange)
    return () => {
      window.removeEventListener(COOKIE_CONSENT_EVENT, onConsentChange)
      window.removeEventListener("storage", onConsentChange)
    }
  }, [])

  if (!gaId || !VALID_GA_ID_RE.test(gaId) || !allowed) return null

  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`}
        strategy="lazyOnload"
      />
      <Script id="google-analytics" strategy="lazyOnload">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('config', '${gaId}', {
            page_path: window.location.pathname,
            cookie_flags: 'SameSite=Lax;Secure'
          });
        `}
      </Script>
    </>
  )
}
