"use client"

import React from "react"
import { usePathname } from "next/navigation"
import { motion } from "framer-motion"
import { MOTION_EASE } from "@/lib/motion/gsap"

export default function PageTransition({
  children,
}: {
  children: React.ReactNode
}) {
  const pathname = usePathname()

  return (
    <motion.div
      key={pathname}
      initial={{ opacity: 0.94 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.24, ease: MOTION_EASE.framer }}
    >
      {children}
    </motion.div>
  )
}
