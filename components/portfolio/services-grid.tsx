import React from "react"
import type { ServiceItem } from "@/lib/content"
import { Code, Globe, Layout, Palette, Briefcase, Zap, Shield, Users, Sparkles } from "lucide-react"
import { ScrollReveal, StaggerGroup } from "@/components/motion"

export default function ServicesGrid(_props?: { services?: ServiceItem[] }) {
  const getIcon = (iconName?: string) => {
    const iconClass = "w-7 h-7 text-white transition-transform group-hover:scale-110"
    switch (iconName) {
      case "Code":
        return <Code className={iconClass} />
      case "Globe":
        return <Globe className={iconClass} />
      case "Layout":
        return <Layout className={iconClass} />
      case "Palette":
        return <Palette className={iconClass} />
      case "Briefcase":
        return <Briefcase className={iconClass} />
      case "Zap":
        return <Zap className={iconClass} />
      case "Shield":
        return <Shield className={iconClass} />
      case "Users":
        return <Users className={iconClass} />
      default:
        return <Sparkles className={iconClass} />
    }
  }

  // 6 Core Pillars integrating Technology, Design, Community Building, Volunteering, Impact, AI, IT Consulting, DevRel, Software Engineering, Web Development
  const CORE_SERVICES: ServiceItem[] = [
    {
      id: "software-engineering",
      title: "Software Engineering",
      description:
        "Building production-grade web applications, robust APIs, and custom software architectures tailored for performance, high throughput, and long-term enterprise maintainability.",
      iconName: "Code",
      ctaText: "Start a Project",
      ctaHref: "/contact",
    },
    {
      id: "web-development",
      title: "Web Development",
      description:
        "Crafting responsive, high-performance web platforms and digital interfaces using Next.js, React, and modern TypeScript. Fast, secure, accessible, and optimized for conversion.",
      iconName: "Globe",
      ctaText: "Start a Project",
      ctaHref: "/contact",
    },
    {
      id: "ai-workflows",
      title: "AI Workflows & Automation",
      description:
        "Designing intelligent AI-assisted workflows, data integration pipelines, and custom digital tools that eliminate operational bottlenecks and dramatically accelerate business velocity.",
      iconName: "Zap",
      ctaText: "Start a Project",
      ctaHref: "/contact",
    },
    {
      id: "brand-design",
      title: "Brand Systems & Design",
      description:
        "Engineering cohesive visual design systems, UI/UX frameworks, digital assets, and marketing collateral with precise typography and visual hierarchy that command brand authority.",
      iconName: "Palette",
      ctaText: "Start a Project",
      ctaHref: "/contact",
    },
    {
      id: "it-consulting",
      title: "IT Advisory & Consulting",
      description:
        "Providing strategic technology audits, system architecture advisory, and infrastructure consulting to guide startups and enterprise organizations toward optimal stack decisions.",
      iconName: "Shield",
      ctaText: "Book Consultation",
      ctaHref: "/contact",
    },
    {
      id: "devrel-community",
      title: "DevRel & Community Impact",
      description:
        "Driving developer advocacy, technical workshops, hands-on volunteering, and high-impact ecosystem programs that mentor talent and foster thriving engineering communities.",
      iconName: "Users",
      ctaText: "Partner Up",
      ctaHref: "/contact",
    },
  ]

  const getSublabel = (id: string) => {
    switch (id) {
      case "software-engineering":
        return "Scalable Systems & APIs"
      case "web-development":
        return "Modern Full-Stack Platforms"
      case "ai-workflows":
        return "Machine Intelligence & Automation"
      case "brand-design":
        return "Visual Hierarchy & Identity"
      case "it-consulting":
        return "Strategic Tech Architecture"
      case "devrel-community":
        return "Ecosystems & Tech Leadership"
      default:
        return "Technology Solutions"
    }
  }

  return (
    <section id="services" className="w-full min-h-[calc(100svh-4rem)] md:min-h-[640px] h-auto py-16 md:py-24 border-b border-border/70 bg-slate-50/60 dark:bg-card/30 flex flex-col justify-center">
      <div className="container-webflow space-y-10">
        
        {/* Centered Section Header */}
        <ScrollReveal className="text-center flex flex-col items-center justify-center space-y-3 mx-auto max-w-3xl pb-2">
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-foreground tracking-tight font-heading">
            Services &amp; <span className="text-[#0056D2]">Expertise</span>
          </h2>
          <p className="text-sm sm:text-base text-muted-foreground font-normal leading-relaxed text-center max-w-2xl">
            Comprehensive full-stack engineering, AI automation, visual design systems, IT consulting, and developer ecosystem leadership engineered for measurable impact.
          </p>
          <div className="w-14 h-1 bg-[#0056D2] rounded-2xl mt-1" />
        </ScrollReveal>

        {/* 6 Services Grid */}
        <StaggerGroup stagger={0.07} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {CORE_SERVICES.map((service) => {
            const sublabel = getSublabel(service.id || "")
            return (
              <div
                key={service.id}
                className="p-7 sm:p-8 bg-card border border-border/70 rounded-2xl flex flex-col justify-between hover:border-[#0056D2] elevated-card-shadow hover:scale-[1.02] hover:z-10 transform-gpu transition-all duration-300 ease-out group min-h-[340px] sm:min-h-[360px]"
              >
                <div>
                  {/* Dark Rounded Squircle Icon Badge */}
                  <div className="w-14 h-14 bg-[#020617] dark:bg-secondary text-white rounded-2xl flex items-center justify-center p-3.5 shadow-md border border-[#1E293B] mb-6 group-hover:scale-105 group-hover:bg-[#0056D2] transition-all duration-300">
                    {getIcon(service.iconName)}
                  </div>

                  {/* Main Card Heading */}
                  <h3 className="text-xl sm:text-2xl font-extrabold text-foreground font-heading tracking-tight leading-snug group-hover:text-[#0056D2] transition-colors mb-1.5">
                    {service.title}
                  </h3>

                  {/* Sub-label Tagline */}
                  <p className="text-xs font-mono font-semibold text-slate-500 dark:text-muted-foreground tracking-wider mb-4">
                    {sublabel}
                  </p>

                  {/* Body Description */}
                  <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed font-normal">
                    {service.description}
                  </p>
                </div>
              </div>
            )
          })}
        </StaggerGroup>

      </div>
    </section>
  )
}
