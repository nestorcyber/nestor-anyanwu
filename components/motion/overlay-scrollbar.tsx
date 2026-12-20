"use client"

import React, { useCallback, useEffect, useRef, useState } from "react"
import { usePathname } from "next/navigation"
import { useSmoothScroll } from "@/components/motion/smooth-scroll-provider"

const TRACK_PADDING = 10
const MIN_THUMB_HEIGHT = 44
const MAX_THUMB_HEIGHT = 160
const IDLE_HIDE_MS = 1100

export default function OverlayScrollbar() {
  const pathname = usePathname()
  const { lenis, scrollTo } = useSmoothScroll()

  const trackRef = useRef<HTMLDivElement>(null)
  const thumbRef = useRef<HTMLDivElement>(null)
  const hideTimerRef = useRef<number | null>(null)
  const metricsRef = useRef({
    maxScroll: 0,
    trackHeight: 0,
    thumbHeight: MIN_THUMB_HEIGHT,
  })
  const dragStateRef = useRef<{
    active: boolean
    startY: number
    startScroll: number
  }>({ active: false, startY: 0, startScroll: 0 })

  const [isVisible, setIsVisible] = useState(false)
  const [isHovered, setIsHovered] = useState(false)
  const [isDragging, setIsDragging] = useState(false)
  const [isScrollable, setIsScrollable] = useState(false)

  const clearHideTimer = useCallback(() => {
    if (hideTimerRef.current !== null) {
      window.clearTimeout(hideTimerRef.current)
      hideTimerRef.current = null
    }
  }, [])

  const scheduleHide = useCallback(() => {
    clearHideTimer()
    hideTimerRef.current = window.setTimeout(() => {
      setIsVisible(false)
    }, IDLE_HIDE_MS)
  }, [clearHideTimer])

  const reveal = useCallback(() => {
    setIsVisible(true)
    if (!dragStateRef.current.active) {
      scheduleHide()
    }
  }, [scheduleHide])

  const updateThumbPosition = useCallback(
    (explicitScrollY?: number) => {
      const docEl = document.documentElement
      const scrollHeight = docEl.scrollHeight
      const clientHeight = window.innerHeight
      const maxScroll = Math.max(0, scrollHeight - clientHeight)

      const scrollable = maxScroll > 4
      setIsScrollable((prev) => (prev === scrollable ? prev : scrollable))

      if (!scrollable || !trackRef.current || !thumbRef.current) return

      const trackHeight = trackRef.current.clientHeight
      if (trackHeight <= 0) return

      const ratio = clientHeight / scrollHeight
      const thumbHeight = Math.min(
        MAX_THUMB_HEIGHT,
        Math.max(MIN_THUMB_HEIGHT, Math.round(trackHeight * ratio))
      )

      metricsRef.current = { maxScroll, trackHeight, thumbHeight }

      const currentScroll =
        typeof explicitScrollY === "number"
          ? explicitScrollY
          : lenis
            ? lenis.scroll
            : window.scrollY

      const progress = maxScroll > 0 ? Math.min(1, Math.max(0, currentScroll / maxScroll)) : 0
      const maxThumbOffset = Math.max(0, trackHeight - thumbHeight)
      const thumbOffset = progress * maxThumbOffset

      thumbRef.current.style.height = `${thumbHeight}px`
      thumbRef.current.style.transform = `translate3d(0, ${thumbOffset}px, 0)`
    },
    [lenis]
  )

  // Toggle native scrollbar hiding on public routes (restores cleanly on unmount / /admin)
  useEffect(() => {
    const html = document.documentElement
    html.classList.add("overlay-scrollbar-active")
    return () => {
      html.classList.remove("overlay-scrollbar-active")
    }
  }, [])

  // Subscribe to Lenis scroll (or native scroll), resize, and document height changes
  useEffect(() => {
    updateThumbPosition()

    const handleNativeScroll = () => {
      updateThumbPosition(window.scrollY)
      reveal()
    }

    const handleLenisScroll = (instance: { scroll: number }) => {
      updateThumbPosition(instance.scroll)
      reveal()
    }

    const handleResize = () => {
      updateThumbPosition()
    }

    if (lenis) {
      lenis.on("scroll", handleLenisScroll)
    } else {
      window.addEventListener("scroll", handleNativeScroll, { passive: true })
    }

    window.addEventListener("resize", handleResize, { passive: true })

    const resizeObserver = new ResizeObserver(() => {
      updateThumbPosition()
    })
    resizeObserver.observe(document.documentElement)
    if (document.body) {
      resizeObserver.observe(document.body)
    }

    return () => {
      clearHideTimer()
      if (lenis) {
        lenis.off("scroll", handleLenisScroll)
      } else {
        window.removeEventListener("scroll", handleNativeScroll)
      }
      window.removeEventListener("resize", handleResize)
      resizeObserver.disconnect()
    }
  }, [lenis, updateThumbPosition, reveal, clearHideTimer])

  // Recalculate metrics after route changes
  useEffect(() => {
    const raf = window.requestAnimationFrame(() => updateThumbPosition(0))
    const timer = window.setTimeout(() => updateThumbPosition(), 300)
    return () => {
      window.cancelAnimationFrame(raf)
      window.clearTimeout(timer)
    }
  }, [pathname, updateThumbPosition])

  // Keep visible while hovered or dragging
  useEffect(() => {
    if (isHovered || isDragging) {
      clearHideTimer()
      setIsVisible(true)
    } else if (isVisible) {
      scheduleHide()
    }
  }, [isHovered, isDragging, isVisible, clearHideTimer, scheduleHide])

  const handleThumbPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.stopPropagation()

    const currentScroll = lenis ? lenis.scroll : window.scrollY
    dragStateRef.current = {
      active: true,
      startY: e.clientY,
      startScroll: currentScroll,
    }
    setIsDragging(true)
    clearHideTimer()
    e.currentTarget.setPointerCapture(e.pointerId)
    document.body.style.userSelect = "none"
  }

  const handleThumbPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStateRef.current.active) return

    const { maxScroll, trackHeight, thumbHeight } = metricsRef.current
    const maxThumbOffset = Math.max(1, trackHeight - thumbHeight)
    const deltaY = e.clientY - dragStateRef.current.startY
    const deltaScroll = (deltaY / maxThumbOffset) * maxScroll
    const nextScroll = Math.min(maxScroll, Math.max(0, dragStateRef.current.startScroll + deltaScroll))

    if (lenis) {
      lenis.scrollTo(nextScroll, { immediate: true })
    } else {
      window.scrollTo(0, nextScroll)
    }
    updateThumbPosition(nextScroll)
  }

  const endDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStateRef.current.active) return
    dragStateRef.current.active = false
    setIsDragging(false)
    document.body.style.userSelect = ""
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId)
    }
  }

  const handleTrackClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === thumbRef.current || !trackRef.current) return

    const rect = trackRef.current.getBoundingClientRect()
    const { maxScroll, trackHeight, thumbHeight } = metricsRef.current
    const clickY = e.clientY - rect.top - thumbHeight / 2
    const maxThumbOffset = Math.max(1, trackHeight - thumbHeight)
    const ratio = Math.min(1, Math.max(0, clickY / maxThumbOffset))
    const targetScroll = ratio * maxScroll

    scrollTo(targetScroll, { offset: 0, duration: 0.7 })
    reveal()
  }

  const showBar = isScrollable && (isVisible || isHovered || isDragging)

  return (
    <div
      aria-hidden="true"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="hidden md:flex fixed top-0 right-0 bottom-0 z-[60] w-5 justify-end pr-1.5 pointer-events-auto select-none"
      style={{
        paddingTop: TRACK_PADDING,
        paddingBottom: TRACK_PADDING,
      }}
    >
      {/* Floating Track */}
      <div
        ref={trackRef}
        onClick={handleTrackClick}
        className={`relative h-full w-2.5 rounded-2xl transition-all duration-300 cursor-pointer ${
          showBar ? "opacity-100" : "opacity-0 pointer-events-none"
        } ${
          isHovered || isDragging
            ? "bg-slate-900/10 dark:bg-white/10 backdrop-blur-xs"
            : "bg-transparent"
        }`}
      >
        {/* Draggable Floating Thumb */}
        <div
          ref={thumbRef}
          onPointerDown={handleThumbPointerDown}
          onPointerMove={handleThumbPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          className={`absolute top-0 right-0 rounded-2xl transition-[width,background-color,box-shadow] duration-200 will-change-transform ${
            isDragging
              ? "w-2.5 bg-[#0044a8] shadow-[0_0_12px_rgba(0,86,210,0.45)] cursor-grabbing"
              : isHovered
                ? "w-2.5 bg-[#0056D2] shadow-[0_0_10px_rgba(0,86,210,0.35)] cursor-grab"
                : "w-1.5 bg-slate-900/45 dark:bg-slate-200/45 ring-1 ring-white/25 dark:ring-black/30 cursor-grab"
          }`}
        />
      </div>
    </div>
  )
}
