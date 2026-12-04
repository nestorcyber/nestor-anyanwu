"use client"

import React, { useState } from "react"
import { AnimatePresence, motion } from "framer-motion"
import ProjectCard from "@/components/shared/project-card"
import type { ProjectItem } from "@/lib/content"
import { FolderKanban } from "lucide-react"
import { MOTION_EASE } from "@/lib/motion/gsap"

export default function ProjectLibrary({
  projects,
  showTitleHeader = false,
}: {
  projects: ProjectItem[]
  showTitleHeader?: boolean
}) {
  const [activeCategory, setActiveCategory] = useState<string>("All")

  const defaultCategories = ["All", "Software", "Web", "Design", "Branding", "Automation", "Open Source"]
  const dynamicCategories = Array.from(
    new Set(projects.map((p) => p.category).filter((c): c is string => Boolean(c)))
  )
  const categories = Array.from(new Set([...defaultCategories, ...dynamicCategories]))

  const filteredProjects = activeCategory === "All"
    ? projects
    : projects.filter((p) => p.category === activeCategory)

  return (
    <div className="w-full space-y-8">
      {/* Optional Section Header */}
      {showTitleHeader && (
        <div className="flex items-center gap-3 border-b border-border/60 pb-4">
          <div className="w-9 h-9 rounded-2xl bg-accent/10 text-accent flex items-center justify-center font-bold">
            <FolderKanban className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-foreground tracking-tight">Projects & Deliverables</h2>
            <p className="text-xs text-muted-foreground">Complete index of production builds, web infrastructure, brand systems, and engineering projects.</p>
          </div>
        </div>
      )}

      {/* Filter Category Buttons with Shared Active Indicator */}
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter projects by category">
        {categories.map((cat) => {
          const isActive = activeCategory === cat
          return (
            <motion.button
              key={cat}
              type="button"
              role="tab"
              aria-selected={isActive}
              whileTap={{ scale: 0.96 }}
              onClick={() => setActiveCategory(cat)}
              className={`relative px-4 py-2 text-xs font-semibold rounded-2xl border transition-colors cursor-pointer ${
                isActive
                  ? "text-white border-[#0056D2] font-bold"
                  : "bg-secondary/70 text-muted-foreground border-border/80 hover:bg-secondary hover:text-foreground"
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="project-category-active"
                  transition={{ type: "spring", stiffness: 420, damping: 32 }}
                  className="absolute inset-0 bg-[#0056D2] rounded-2xl shadow-xs -z-0"
                  aria-hidden="true"
                />
              )}
              <span className="relative z-10">{cat}</span>
            </motion.button>
          )
        })}
      </div>

      {/* Filtered Grid Container with Smooth Layout Transitions */}
      {filteredProjects.length > 0 ? (
        <motion.div
          layout
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 items-stretch pt-2"
        >
          <AnimatePresence mode="popLayout">
            {filteredProjects.map((project, idx) => (
              <motion.div
                key={project.id || project.slug || idx}
                layout
                initial={{ opacity: 0, y: 16, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{
                  duration: 0.3,
                  delay: Math.min(idx * 0.04, 0.24),
                  ease: MOTION_EASE.framer,
                }}
                className="h-full"
              >
                <ProjectCard
                  index={idx}
                  title={project.title}
                  category={project.category || "DEVELOPMENT"}
                  description={project.description}
                  technologies={project.technologies}
                  link={project.slug ? `/portfolio/${project.slug}` : project.links.caseStudy || project.links.demo}
                  image={project.image}
                  role={project.role}
                />
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="p-8 text-center border border-dashed border-border rounded-2xl text-xs text-muted-foreground"
        >
          No projects found in this category.
        </motion.div>
      )}
    </div>
  )
}
