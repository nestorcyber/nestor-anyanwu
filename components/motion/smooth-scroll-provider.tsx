"use client"

import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react"
import { usePathname } from "next/navigation"
import Lenis from "lenis"
import { MotionConfig } from "framer-motion"
import { gsap, ScrollTrigger, registerGsapPlugins } from "@/lib/motion/gsap"

interface SmoothScrollContextValue {
  lenis: Lenis | null
  scrollTo: (
    target: string | number | HTMLElement,
    options?: { offset?: number; immediate?: boolean; duration?: number }
  ) => void
  stop: () => void
  start: () => void
}

const SmoothScrollContext = createContext<SmoothScrollContextValue>({
  lenis: null,
  scrollTo: () => {},
  stop: () => {},
  start: () => {},
})

export function useSmoothScroll() {
  return useContext(SmoothScrollContext)
}

const HEADER_SCROLL_OFFSET = -96

export default function SmoothScrollProvider({
  children,
}: {
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const lenisRef = useRef<Lenis | null>(null)
  const [lenisInstance, setLenisInstance] = useState<Lenis | null>(null)

  useEffect(() => {
    if (typeof window === "undefined") return

    registerGsapPlugins()

    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)")
    let tickerCallback: ((time: number) => void) | null = null

    const destroyLenis = () => {
      if (tickerCallback) {
        gsap.ticker.remove(tickerCallback)
        tickerCallback = null
      }
      if (lenisRef.current) {
        lenisRef.current.destroy()
        lenisRef.current = null
        setLenisInstance(null)
      }
    }

    const initLenis = () => {
      destroyLenis()
      if (mediaQuery.matches) {
        return
      }

      const lenis = new Lenis({
        duration: 1.05,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        orientation: "vertical",
        gestureOrientation: "vertical",
        smoothWheel: true,
        wheelMultiplier: 0.95,
        touchMultiplier: 1.2,
        syncTouch: false,
        autoRaf: false,
      })

      lenisRef.current = lenis
      setLenisInstance(lenis)

      lenis.on("scroll", ScrollTrigger.update)

      tickerCallback = (time: number) => {
        lenis.raf(time * 1000)
      }
      gsap.ticker.add(tickerCallback)
      gsap.ticker.lagSmoothing(0)
    }

    initLenis()

    const handleMotionChange = () => {
      initLenis()
      ScrollTrigger.refresh()
    }

    mediaQuery.addEventListener("change", handleMotionChange)

    // Smoothly handle same-page anchor links (#section) with fixed-header offset
    const handleAnchorClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null
      const anchor = target?.closest("a[href]") as HTMLAnchorElement | null
      if (!anchor) return

      const rawHref = anchor.getAttribute("href")
      if (!rawHref || !rawHref.startsWith("#") || rawHref === "#") return

      const destination = document.querySelector(rawHref) as HTMLElement | null
      if (!destination) return

      event.preventDefault()

      if (lenisRef.current) {
        lenisRef.current.scrollTo(destination, {
          offset: HEADER_SCROLL_OFFSET,
          duration: 1.0,
        })
      } else {
        const top =
          destination.getBoundingClientRect().top + window.scrollY + HEADER_SCROLL_OFFSET
        window.scrollTo({ top: Math.max(0, top), behavior: "auto" })
      }

      if (window.history.replaceState) {
        window.history.replaceState(null, "", rawHref)
      }
    }

    document.addEventListener("click", handleAnchorClick)

    return () => {
      mediaQuery.removeEventListener("change", handleMotionChange)
      document.removeEventListener("click", handleAnchorClick)
      destroyLenis()
      gsap.ticker.lagSmoothing(500, 33)
    }
  }, [])

  // Handle route changes: reset scroll or honor hash, then refresh ScrollTrigger measurements
  useEffect(() => {
    if (typeof window === "undefined") return

    registerGsapPlugins()

    const hash = window.location.hash
    if (hash && hash.length > 1) {
      const el = document.querySelector(hash) as HTMLElement | null
      if (el) {
        if (lenisRef.current) {
          lenisRef.current.scrollTo(el, { offset: HEADER_SCROLL_OFFSET, immediate: false })
        } else {
          const top = el.getBoundingClientRect().top + window.scrollY + HEADER_SCROLL_OFFSET
          window.scrollTo({ top: Math.max(0, top), behavior: "auto" })
        }
      }
    } else if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { immediate: true })
    } else {
      window.scrollTo(0, 0)
    }

    // Refresh ScrollTrigger after the new route paints
    const rafId = window.requestAnimationFrame(() => {
      ScrollTrigger.refresh()
    })
    const timerId = window.setTimeout(() => {
      ScrollTrigger.refresh()
    }, 250)

    return () => {
      window.cancelAnimationFrame(rafId)
      window.clearTimeout(timerId)
    }
  }, [pathname])

  const scrollTo = useCallback(
    (
      target: string | number | HTMLElement,
      options?: { offset?: number; immediate?: boolean; duration?: number }
    ) => {
      const offset = options?.offset ?? HEADER_SCROLL_OFFSET
      if (lenisRef.current) {
        lenisRef.current.scrollTo(target, {
          offset,
          immediate: options?.immediate ?? false,
          duration: options?.duration,
        })
        return
      }

      if (typeof target === "number") {
        window.scrollTo({ top: target, behavior: "auto" })
        return
      }

      const el =
        typeof target === "string"
          ? (document.querySelector(target) as HTMLElement | null)
          : target
      if (el) {
        const top = el.getBoundingClientRect().top + window.scrollY + offset
        window.scrollTo({ top: Math.max(0, top), behavior: "auto" })
      }
    },
    []
  )

  const stop = useCallback(() => {
    lenisRef.current?.stop()
  }, [])

  const start = useCallback(() => {
    lenisRef.current?.start()
  }, [])

  const contextValue = useMemo(
    () => ({ lenis: lenisInstance, scrollTo, stop, start }),
    [lenisInstance, scrollTo, stop, start]
  )

  return (
    <SmoothScrollContext.Provider value={contextValue}>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </SmoothScrollContext.Provider>
  )
}
