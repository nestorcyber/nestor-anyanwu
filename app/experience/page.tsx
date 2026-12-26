import { Metadata } from "next"
import Link from "next/link"
import Footer from "@/components/footer"
import PortfolioCTA from "@/components/portfolio/portfolio-cta"
import ExperienceClient from "@/components/experience/experience-client"
import { getJourneyItems } from "@/lib/content"
import { ArrowUpRight, Briefcase } from "lucide-react"
import JsonLd from "@/components/seo/json-ld"
import { SITE_IDENTITY, buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo"

export const revalidate = 3600

export const metadata: Metadata = buildPageMetadata({
  title: "Experience & Career Journey",
  description:
    "Explore the career journey of Nestor Anyanwu (Nestor Cyber) across tech advocacy, AI generalist work, software engineering, IT consulting, developer relations (DevRel), community building, volunteering, and product development.",
  path: "/experience",
  keywords: [
    "Experience",
    "Tech Advocate",
    "AI Generalist",
    "Software Engineer",
    "IT Consulting",
    "Developer Relations",
    "Community Building",
    "Technology Volunteering",
    "Product Development",
    "NACOS",
    "GDG Owerri",
  ],
})

export default async function ExperiencePage() {
  const journeyTimeline = await getJourneyItems()

  return (
    <div className="min-h-screen bg-background flex flex-col w-full">
      <JsonLd
        id="schema-org-breadcrumb"
        data={buildBreadcrumbJsonLd([
          { name: SITE_IDENTITY.name, path: "/" },
          { name: "Experience", path: "/experience" },
        ])}
      />
      {/* Main Full-Width Content Column */}
      <main className="flex-1 w-full min-w-0 flex flex-col justify-between overflow-x-hidden">
        <div>
          {/* Top Hero Section matching Certifications Standard */}
          <div className="w-full bg-card/40 border-b border-border/70 pt-18 sm:pt-20 md:pt-22 pb-8 md:pb-10">
            <div className="site-container space-y-4">
              
              {/* Left-Aligned Heading with Briefcase Icon Beside Text */}
              <div className="space-y-3">
                <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold text-foreground tracking-tight font-heading leading-[1.18]">
                  Career <span className="text-[#0056D2]">Roadmap</span>{" "}
                  <span className="inline-flex items-center gap-2 sm:gap-3 whitespace-nowrap">
                    &amp; Experience
                    <span className="inline-flex items-center justify-center text-[#0056D2] w-6 h-6 sm:w-8 sm:h-8 md:w-10 md:h-10 shrink-0 drop-shadow-[0_4px_12px_rgba(0,86,210,0.3)] align-middle">
                      <Briefcase className="w-full h-full" />
                    </span>
                  </span>
                </h1>

                {/* Subtitle / Description */}
                <p className="text-sm sm:text-base md:text-lg text-muted-foreground font-normal leading-relaxed max-w-3xl">
                  A timeline of my software engineering roles, IT consulting work, tech advocacy, and community leadership.
                </p>
              </div>

            </div>
          </div>

          {/* Interactive Filterable Timeline Content */}
          <ExperienceClient initialItems={journeyTimeline} />

          {/* Explore More Navigation */}
          <section className="w-full border-t border-border/70 bg-card/30 py-12 md:py-16">
            <div className="site-container space-y-6">
              <div className="space-y-2">
                <h2 className="text-2xl sm:text-3xl font-extrabold text-foreground tracking-tight font-heading">
                  Explore <span className="text-[#0056D2]">More</span>
                </h2>
                <p className="text-sm sm:text-base text-muted-foreground max-w-2xl">
                  Continue exploring my verified certifications, professional memberships, shipped projects, and community impact.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  {
                    title: "Certifications",
                    description:
                      "Verified licenses, technical accreditations, and professional credentials.",
                    href: "/certifications",
                  },
                  {
                    title: "Memberships",
                    description:
                      "Industry councils, computing societies, and professional affiliations.",
                    href: "/memberships",
                  },
                  {
                    title: "Projects",
                    description:
                      "Software applications, web platforms, AI tools, and design deliverables.",
                    href: "/projects",
                  },
                  {
                    title: "Community",
                    description:
                      "Developer relations, volunteering, mentorship, and campus tech advocacy.",
                    href: "/community",
                  },
                ].map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="group rounded-2xl border border-border bg-card p-6 flex flex-col justify-between gap-2 hover:border-[#0056D2]/50 transition-colors"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="text-base font-bold text-foreground font-heading group-hover:text-[#0056D2] dark:group-hover:text-[#60A5FA] transition-colors">
                        {item.title}
                      </h3>
                      <ArrowUpRight className="w-4 h-4 text-muted-foreground group-hover:text-[#0056D2] dark:group-hover:text-[#60A5FA] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0 mt-0.5" />
                    </div>
                    <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                      {item.description}
                    </p>
                  </Link>
                ))}
              </div>
            </div>
          </section>

          {/* Experience CTA */}
          <PortfolioCTA
            title="Ready to Add Proven Technical Leadership to Your Team?"
            description="Explore engineering advisory, full-stack software development, or ICT leadership engagements tailored to your organization's roadmap."
            buttonText="Get In Touch"
            buttonHref="/contact"
          />
        </div>

        {/* Global Footer */}
        <Footer />
      </main>
    </div>
  )
}
