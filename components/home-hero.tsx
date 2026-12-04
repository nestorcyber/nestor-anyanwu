"use client"

import { useEffect, useRef } from "react"
import Image from "next/image"
import {
  gsap,
  registerGsapPlugins,
  prefersReducedMotion,
  MOTION_EASE,
} from "@/lib/motion/gsap"

export default function HomeHero() {
  const sectionRef = useRef<HTMLElement>(null)
  const bgRef = useRef<HTMLDivElement>(null)
  const headlineRef = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    const section = sectionRef.current
    if (!section || prefersReducedMotion()) return

    registerGsapPlugins()

    const mm = gsap.matchMedia()
    mm.add(
      {
        isDesktop: "(min-width: 1024px)",
        isMobile: "(max-width: 1023px)",
      },
      (context) => {
        const { isDesktop } = context.conditions || {}

        const tl = gsap.timeline({ defaults: { ease: MOTION_EASE.reveal } })

        if (bgRef.current) {
          tl.fromTo(
            bgRef.current,
            { scale: isDesktop ? 1.07 : 1.04 },
            { scale: 1, duration: isDesktop ? 1.25 : 0.9, ease: MOTION_EASE.smooth },
            0
          )
        }

        if (headlineRef.current) {
          tl.from(
            headlineRef.current,
            {
              y: isDesktop ? 30 : 18,
              opacity: 0,
              duration: isDesktop ? 0.9 : 0.65,
              clearProps: "transform,opacity",
            },
            0.12
          )
        }

        // Subtle desktop-only parallax scrub on background portrait
        if (isDesktop && bgRef.current) {
          gsap.to(bgRef.current, {
            yPercent: 10,
            ease: "none",
            scrollTrigger: {
              trigger: section,
              start: "top top",
              end: "bottom top",
              scrub: true,
            },
          })
        }
      },
      section
    )

    return () => {
      mm.revert()
    }
  }, [])

  return (
    <section
      ref={sectionRef}
      className="relative w-full h-screen min-h-screen h-[100dvh] min-h-[100dvh] flex flex-col justify-end overflow-hidden bg-slate-950"
    >
      {/* Background image - edge to edge */}
      <div ref={bgRef} className="absolute inset-0 w-full h-full will-change-transform">
        <Image
          src="https://res.cloudinary.com/z3wgqisj/image/upload/v1785966490/nestor/hero/Hero_dnkxet.jpg"
          alt="Nestor Anyanwu"
          fill
          sizes="100vw"
          priority
          fetchPriority="high"
          className="object-cover object-[70%_20%] sm:object-[70%_20%] md:object-[68%_20%] lg:object-[65%_20%]"
        />
      </div>

      {/* Overlay gradient - clear subject portrait, strong contrast for bottom typography */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/40 to-transparent sm:from-black/85 sm:via-black/35 sm:to-transparent" />

      {/* Content in Lower Third with Center-Left Alignment */}
      <div className="relative z-10 w-full site-container pb-8 sm:pb-14 md:pb-20 lg:pb-24">
        <div className="max-w-3xl text-left">
          <h1
            ref={headlineRef}
            className="font-sans text-2xl sm:text-4xl md:text-6xl lg:text-7xl font-extrabold text-white mb-0 leading-[1.1] tracking-tight [text-shadow:_0_2px_12px_rgba(0,0,0,0.85)]"
          >
            A Journey of Innovation & Purpose
          </h1>
        </div>
      </div>
    </section>
  )
}
