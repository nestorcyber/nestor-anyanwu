"use client"

import React, { useEffect, useRef } from "react"
import {
  gsap,
  registerGsapPlugins,
  prefersReducedMotion,
  MOTION_EASE,
  MOTION_DURATION,
  MOTION_STAGGER,
} from "@/lib/motion/gsap"

export interface StaggerGroupProps {
  children: React.ReactNode
  className?: string
  stagger?: number
  delay?: number
  duration?: number
  y?: number
  start?: string
  selector?: string
}

export default function StaggerGroup({
  children,
  className,
  stagger = MOTION_STAGGER.normal,
  delay = 0,
  duration = MOTION_DURATION.normal,
  y = 22,
  start = "top 86%",
  selector = "[data-stagger-item]",
}: StaggerGroupProps) {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const container = containerRef.current
    if (!container || prefersReducedMotion()) return

    registerGsapPlugins()

    const mm = gsap.matchMedia()
    mm.add(
      {
        isDesktop: "(min-width: 768px)",
        isMobile: "(max-width: 767px)",
      },
      (context) => {
        const { isMobile } = context.conditions || {}
        const explicitTargets = container.querySelectorAll(selector)
        const targets =
          explicitTargets.length > 0 ? Array.from(explicitTargets) : Array.from(container.children)

        if (!targets.length) return

        gsap.from(targets, {
          opacity: 0,
          y: isMobile ? Math.round(y * 0.6) : y,
          duration: isMobile ? Math.min(duration, 0.5) : duration,
          delay,
          stagger: isMobile ? Math.min(stagger, 0.05) : stagger,
          ease: MOTION_EASE.reveal,
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: container,
            start,
            once: true,
          },
        })
      },
      container
    )

    return () => {
      mm.revert()
    }
  }, [stagger, delay, duration, y, start, selector])

  return (
    <div ref={containerRef} className={className}>
      {children}
    </div>
  )
}
