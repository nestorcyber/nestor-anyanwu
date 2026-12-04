"use client"

import React, { useEffect, useRef } from "react"
import {
  gsap,
  registerGsapPlugins,
  prefersReducedMotion,
  MOTION_EASE,
  MOTION_DURATION,
} from "@/lib/motion/gsap"

export type RevealVariant = "fade-up" | "fade-in" | "slide-left" | "slide-right" | "scale-in"

export interface ScrollRevealProps {
  children: React.ReactNode
  variant?: RevealVariant
  delay?: number
  duration?: number
  distance?: number
  start?: string
  className?: string
  as?: "div" | "section" | "article" | "header" | "footer"
}

export default function ScrollReveal({
  children,
  variant = "fade-up",
  delay = 0,
  duration = MOTION_DURATION.normal,
  distance = 24,
  start = "top 88%",
  className,
  as = "div",
}: ScrollRevealProps) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el || prefersReducedMotion()) return

    registerGsapPlugins()

    const mm = gsap.matchMedia()
    mm.add(
      {
        isDesktop: "(min-width: 768px)",
        isMobile: "(max-width: 767px)",
      },
      (context) => {
        const { isMobile } = context.conditions || {}
        const d = isMobile ? Math.round(distance * 0.6) : distance
        const dur = isMobile ? Math.min(duration, 0.5) : duration

        const fromVars: gsap.TweenVars = {
          opacity: 0,
          duration: dur,
          delay,
          ease: MOTION_EASE.reveal,
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: el,
            start,
            once: true,
          },
        }

        switch (variant) {
          case "fade-up":
            fromVars.y = d
            break
          case "slide-left":
            fromVars.x = d
            break
          case "slide-right":
            fromVars.x = -d
            break
          case "scale-in":
            fromVars.scale = 0.96
            fromVars.y = Math.round(d * 0.5)
            break
          case "fade-in":
          default:
            break
        }

        gsap.from(el, fromVars)
      },
      el
    )

    return () => {
      mm.revert()
    }
  }, [variant, delay, duration, distance, start])

  const Component = as as React.ElementType

  return (
    <Component ref={ref} className={className}>
      {children}
    </Component>
  )
}
