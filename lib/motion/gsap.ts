"use client"

import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"

let isRegistered = false

export function registerGsapPlugins() {
  if (typeof window === "undefined" || isRegistered) return
  gsap.registerPlugin(ScrollTrigger)
  ScrollTrigger.config({
    ignoreMobileResize: true,
  })
  isRegistered = true
}

export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches
}

export const MOTION_EASE = {
  /** Refined expo-out curve for entrances and editorial reveals */
  reveal: "power3.out",
  /** Smooth decelerating curve for hero & image settles */
  smooth: "power2.out",
  /** Framer Motion cubic-bezier tuple matching GSAP power3.out */
  framer: [0.22, 1, 0.36, 1] as const,
}

export const MOTION_DURATION = {
  fast: 0.35,
  normal: 0.65,
  slow: 0.85,
  hero: 0.9,
}

export const MOTION_STAGGER = {
  tight: 0.05,
  normal: 0.08,
  relaxed: 0.12,
}

export { gsap, ScrollTrigger }
