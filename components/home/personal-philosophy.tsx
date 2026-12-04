"use client"

import React, { useState } from "react"
import SectionContainer from "@/components/shared/section-container"
import SectionHeader from "@/components/shared/section-header"
import { StaggerGroup } from "@/components/motion"
import { Code, Users, Shield, BookOpen, Globe, Palette } from "lucide-react"

export default function PersonalPhilosophy() {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null)

  const values = [
    {
      icon: Code,
      title: "Technology Should Solve Real Problems",
      description: "I build software because I believe every line of code is a chance to make someone's life easier, faster, or more dignified. Not for the code, but for the human at the end of it.",
      number: "01",
      color: "#0056D2",
    },
    {
      icon: Users,
      title: "The Next Generation Deserves Mentors",
      description: "I lead because when I was starting out, I needed someone to show me the way. I refuse to let the next generation figure it out alone. With every workshop and every talk, I'm paying it forward.",
      number: "02",
      color: "#0056D2",
    },
    {
      icon: Shield,
      title: "Trust Is the Foundation of Digital Growth",
      description: "I advocate for ethics and privacy because Africa's digital future cannot be built on exploitation. People deserve to know how their data is used, and I intend to make sure they do.",
      number: "03",
      color: "#0056D2",
    },
    {
      icon: BookOpen,
      title: "Curiosity Is a Superpower",
      description: "I keep learning because the moment I stop, I stop growing, and so does everyone around me. I study, write, and teach not just to stay relevant, but to stay useful.",
      number: "04",
      color: "#0056D2",
    },
    {
      icon: Globe,
      title: "Community Is Where Change Begins",
      description: "I invest in communities because the most powerful transformations don't start with governments or corporations; they start with people who care enough to show up for each other.",
      number: "05",
      color: "#0056D2",
    },
    {
      icon: Palette,
      title: "Great Ideas Deserve Great Presentation",
      description: "I design because I've seen brilliant ideas fail due to poor communication. When something looks credible, it gets taken seriously, and serious ideas deserve a serious visual voice.",
      number: "06",
      color: "#0056D2",
    },
  ]

  return (
    <SectionContainer id="philosophy" className="bg-white dark:bg-background">
      <SectionHeader
        badge="Personal Philosophy"
        title="Why I Build & Lead"
        subtitle="Building technology, AI, and leadership to foster an inclusive and collaborative tech ecosystem where everyone and anyone can thrive."
      />

      <StaggerGroup
        stagger={0.07}
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 border border-border/60 divide-y md:divide-y lg:divide-y-0 divide-border/60"
      >
        {values.map((v, idx) => {
          const Icon = v.icon
          const isHovered = hoveredIdx === idx

          return (
            <div
              key={idx}
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              className="relative group flex flex-col items-center text-center p-8 md:p-10 overflow-hidden cursor-default transition-all duration-500"
              style={{
                background: isHovered
                  ? `linear-gradient(160deg, ${v.color}15 0%, transparent 70%)`
                  : "transparent",
              }}
            >
              {/* Animated corner accent */}
              <div
                className="absolute top-0 left-0 h-[2px] transition-all duration-500 ease-out"
                style={{
                  width: isHovered ? "100%" : "0%",
                  backgroundColor: v.color,
                }}
              />

              {/* Background number watermark (SVG vector for WCAG/Lighthouse contrast compliance) */}
              <svg
                aria-hidden="true"
                role="presentation"
                viewBox="0 0 100 80"
                className="absolute bottom-2 right-2 w-28 h-20 select-none pointer-events-none transition-all duration-500 overflow-visible"
                style={{
                  opacity: isHovered ? 0.08 : 0.04,
                  transform: isHovered ? "scale(1.15)" : "scale(1)",
                }}
              >
                <text
                  x="50%"
                  y="75%"
                  textAnchor="middle"
                  fill={v.color}
                  fontSize="70"
                  fontWeight="900"
                  fontFamily="var(--font-heading, inherit)"
                >
                  {v.number}
                </text>
              </svg>

              {/* Icon ring */}
              <div
                className="relative mb-6 w-16 h-16 rounded-2xl flex items-center justify-center transition-all duration-500"
                style={{
                  border: `2px solid ${isHovered ? v.color : "rgba(148,163,184,0.2)"}`,
                  background: isHovered ? `${v.color}15` : "transparent",
                  transform: isHovered ? "rotate(5deg) scale(1.08)" : "rotate(0deg) scale(1)",
                }}
              >
                <Icon
                  className="w-7 h-7 transition-all duration-500"
                  style={{ color: isHovered ? v.color : "var(--muted-foreground)", strokeWidth: 1.5 }}
                />
              </div>

              {/* Title */}
              <h3
                className="text-base sm:text-lg md:text-xl font-extrabold tracking-tight leading-snug mb-3 transition-colors duration-300"
                style={{ color: isHovered ? v.color : "var(--foreground)" }}
              >
                {v.title}
              </h3>

              {/* Accent line */}
              <div
                className="h-[2px] mb-4 transition-all duration-500"
                style={{
                  width: isHovered ? "40px" : "24px",
                  backgroundColor: v.color,
                  opacity: isHovered ? 1 : 0.4,
                }}
              />

              {/* Description */}
              <p className="text-sm sm:text-base text-muted-foreground font-normal leading-relaxed max-w-xs sm:max-w-sm">
                {v.description}
              </p>
            </div>
          )
        })}
      </StaggerGroup>
    </SectionContainer>
  )
}
