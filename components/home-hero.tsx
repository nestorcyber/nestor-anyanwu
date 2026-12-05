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
  const subtitleRef = useRef<HTMLParagraphElement>(null)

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

        if (subtitleRef.current) {
          tl.from(
            subtitleRef.current,
            {
              y: isDesktop ? 22 : 14,
              opacity: 0,
              duration: isDesktop ? 0.85 : 0.6,
              clearProps: "transform,opacity",
            },
            0.24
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
      className="relative w-full h-screen min-h-screen h-[100dvh] min-h-[100dvh] flex flex-col justify-center overflow-hidden bg-slate-950"
    >
      {/* Background image - edge to edge */}
      <div ref={bgRef} className="absolute inset-0 w-full h-full will-change-transform">
        <Image
          src="https://res.cloudinary.com/z3wgqisj/image/upload/v1785966490/nestor/hero/Hero_dnkxet.jpg"
          alt="Nestor Anyanwu — Software Engineer, AI Enthusiast, Ingenious Designer & Tech Advocate"
          fill
          sizes="100vw"
          priority
          fetchPriority="high"
          className="object-cover object-[70%_20%] sm:object-[70%_20%] md:object-[68%_20%] lg:object-[65%_20%]"
        />
      </div>

      {/* Overlay gradient - clear subject portrait on the right, strong contrast for mid-left typography */}
      <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/45 to-transparent sm:from-black/75 sm:via-black/35 sm:to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/25" />

      {/* Content in Vertical Middle with Editorial Left Inset */}
      <div className="relative z-10 w-full site-container pt-14 md:pt-16">
        <div className="max-w-xl lg:max-w-2xl md:pl-8 lg:pl-14 text-left space-y-4 sm:space-y-5">
          <h1
            ref={headlineRef}
            className="font-sans text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold text-white leading-[1.12] tracking-tight [text-shadow:_0_2px_12px_rgba(0,0,0,0.85)]"
          >
            A Journey of Innovation &amp; Purpose
          </h1>
          <p
            ref={subtitleRef}
            className="font-sans text-sm sm:text-base md:text-lg text-white/90 font-normal leading-relaxed max-w-lg [text-shadow:_0_1px_8px_rgba(0,0,0,0.8)]"
          >
            Nestor Anyanwu is a Software Engineer, AI Enthusiast, Ingenious Designer, and Tech
            Advocate driving innovation across industries using technology, design, and product
            development. He builds highly scalable solutions, provides IT consulting, and advances
            developer relations, community building, volunteering all to build a collaborative tech
            ecosystems.
          </p>
        </div>
      </div>
    </section>
  )
}
