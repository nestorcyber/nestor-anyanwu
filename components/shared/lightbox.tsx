"use client"

import { useEffect, useRef } from "react"
import { useSmoothScroll } from "@/components/motion"

interface LightboxProps {
  open: boolean
  onClose: () => void
  ariaLabel: string
  onPrev?: () => void
  onNext?: () => void
  className?: string
  children: React.ReactNode
}

export default function Lightbox({
  open,
  onClose,
  ariaLabel,
  onPrev,
  onNext,
  className = "",
  children,
}: LightboxProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const { stop, start } = useSmoothScroll()

  useEffect(() => {
    if (!open) return

    const previousFocus = document.activeElement as HTMLElement | null
    document.body.style.overflow = "hidden"
    stop()

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose()
        return
      }
      if (e.key === "ArrowLeft" && onPrev) {
        onPrev()
        return
      }
      if (e.key === "ArrowRight" && onNext) {
        onNext()
        return
      }
      if (e.key === "Tab" && containerRef.current) {
        const focusables = Array.from(
          containerRef.current.querySelectorAll<HTMLElement>(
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

    window.addEventListener("keydown", handleKeyDown)
    requestAnimationFrame(() => {
      const firstBtn = containerRef.current?.querySelector<HTMLElement>("button:not([disabled]), a[href]")
      firstBtn?.focus()
    })

    return () => {
      document.body.style.overflow = ""
      start()
      window.removeEventListener("keydown", handleKeyDown)
      if (previousFocus && typeof previousFocus.focus === "function") {
        previousFocus.focus()
      }
    }
  }, [open, onClose, onPrev, onNext, stop, start])

  if (!open) return null

  return (
    <div
      ref={containerRef}
      role="dialog"
      aria-modal="true"
      aria-label={ariaLabel}
      data-lenis-prevent
      className={`fixed inset-0 z-50 flex items-center justify-center bg-black/95 backdrop-blur-md p-4 sm:p-6 md:p-10 ${className}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      {children}
    </div>
  )
}
