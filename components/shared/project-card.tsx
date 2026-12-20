"use client"

import React from "react"
import Link from "next/link"
import Image from "next/image"
import { motion } from "framer-motion"
import { ArrowUpRight, Sparkles } from "lucide-react"
import {
  FOLDER_THEMES,
  FolderTabSlope,
  formatCategoryLabel,
  type FolderTheme,
} from "@/components/shared/folder-theme"

export { FOLDER_THEMES, FolderTabSlope, formatCategoryLabel, type FolderTheme }

export interface ProjectCardProps {
  title: string
  category: string
  description: string
  technologies?: string[]
  link?: string
  image?: string
  role?: string
  date?: string
  variant?: "default" | "folder-tab"
  index?: number
}

export default function ProjectCard({
  title,
  category,
  link,
  image,
  index = 0,
}: ProjectCardProps) {
  const theme = FOLDER_THEMES[index % FOLDER_THEMES.length]
  const categoryLabel = formatCategoryLabel(category)

  const cardClassName =
    "group relative flex flex-col h-full cursor-pointer transform-gpu transition-shadow duration-300 ease-out hover:z-10 rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0056D2] focus-visible:ring-offset-2"

  const cardBody = (
    <>
      {/* Top Row: Left-Aligned Office-Folder Category Tab */}
      <div className="relative h-[34px] w-full shrink-0">
        <div className="absolute left-0 -bottom-px h-[34px] flex items-end w-fit min-w-[44%] max-w-[78%]">
          <div
            style={{
              backgroundColor: theme.bg,
              color: theme.text,
            }}
            className="relative flex-1 h-[34px] px-3 sm:px-4 rounded-tl-2xl flex items-center justify-center transition-opacity duration-200 group-hover:opacity-95"
          >
            <span className="font-heading text-xs font-bold tracking-tight truncate">
              {categoryLabel}
            </span>
          </div>

          <FolderTabSlope side="right" color={theme.bg} height={34} />
        </div>
      </div>

      {/* Folder Body: Title + Arrow Button Header, Followed by Framed 16:9 Project Image */}
      <article
        style={{ backgroundColor: theme.bg }}
        className="relative flex-1 flex flex-col justify-between rounded-2xl rounded-tl-none overflow-hidden"
      >
        <div
          style={{ color: theme.text }}
          className="px-4 sm:px-5 py-2.5 sm:py-3 flex items-center justify-between gap-3 shrink-0"
        >
          <h3 className="text-base sm:text-lg font-extrabold tracking-tight font-heading truncate min-w-0">
            {title}
          </h3>

          <span
            aria-hidden="true"
            style={{ borderColor: theme.arrowBorder }}
            className="w-8 h-8 rounded-2xl border flex items-center justify-center transition-all duration-300 group-hover:scale-105 group-hover:bg-white/15 shrink-0"
          >
            <ArrowUpRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </span>
        </div>

        <div className="px-2.5 pb-2.5 sm:px-3 sm:pb-3">
          <div className="relative w-full aspect-[16/9] rounded-2xl overflow-hidden bg-slate-950 flex items-center justify-center">
            {image ? (
              <Image
                src={image}
                alt={title}
                fill
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.03]"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-slate-900">
                <Sparkles className="w-8 h-8 text-slate-500" />
              </div>
            )}
          </div>
        </div>
      </article>
    </>
  )

  return (
    <motion.div
      whileHover={{ y: -4 }}
      whileTap={{ scale: 0.985 }}
      transition={{ type: "spring", stiffness: 380, damping: 28 }}
      className="h-full"
    >
      {link ? (
        <Link
          href={link}
          aria-label={`View project details for ${title}`}
          className={cardClassName}
        >
          {cardBody}
        </Link>
      ) : (
        <div aria-label={title} className={cardClassName}>
          {cardBody}
        </div>
      )}
    </motion.div>
  )
}
