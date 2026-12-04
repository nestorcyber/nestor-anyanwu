"use client"

import React, { useEffect, useRef } from "react"
import {
  gsap,
  registerGsapPlugins,
  prefersReducedMotion,
  MOTION_EASE,
  MOTION_DURATION,
} from "@/lib/motion/gsap"

export interface ImageRevealProps {
  children: React.ReactNode
  className?: string
  delay?: number
  duration?: number
  /** Enable subtle desktop-only vertical parallax scrub */
  parallax?: boolean
  parallaxAmount?: number
}

export default function ImageReveal({
  children,
  className,
  delay = 0,
  duration = MOTION_DURATION.slow,
  parallax = false,
  parallaxAmount = 24,
}: ImageRevealProps) {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const container = containerRef.current
    if (!container || prefersReducedMotion()) return

    registerGsapPlugins()

    const mm = gsap.matchMedia()
    mm.add(
      {
        isDesktop: "(min-width: 1024px)",
        isMobile: "(max-width: 1023px)",
      },
      (context) => {
        const { isDesktop } = context.conditions || {}

        gsap.from(container, {
          clipPath: "inset(6% 0% 0% 0% round 5px)",
          opacity: 0,
          y: isDesktop ? 20 : 12,
          duration: isDesktop ? duration : Math.min(duration, 0.6),
          delay,
          ease: MOTION_EASE.reveal,
          clearProps: "clipPath,transform,opacity",
          scrollTrigger: {
            trigger: container,
            start: "top 88%",
            once: true,
          },
        })

        if (parallax && isDesktop) {
          const mediaTarget = container.querySelector("img") || container.firstElementChild
          if (mediaTarget) {
            gsap.fromTo(
              mediaTarget,
              { y: -parallaxAmount / 2 },
              {
                y: parallaxAmount / 2,
                ease: "none",
                scrollTrigger: {
                  trigger: container,
                  start: "top bottom",
                  end: "bottom top",
                  scrub: true,
                },
              }
            )
          }
        }
      },
      container
    )

    return () => {
      mm.revert()
    }
  }, [delay, duration, parallax, parallaxAmount])

  return (
    <div ref={containerRef} className={className}>
      {children}
    </div>
  )
}
