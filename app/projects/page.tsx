import { Metadata } from "next"
import ProjectLibrary from "@/components/portfolio/project-library"
import Footer from "@/components/footer"
import PortfolioCTA from "@/components/portfolio/portfolio-cta"
import { getProjectItems } from "@/lib/content"
import JsonLd from "@/components/seo/json-ld"
import { SITE_IDENTITY, buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo"

export const revalidate = 3600

export const metadata: Metadata = buildPageMetadata({
  title: "Projects & Scalable Software Deliverables",
  description:
    "Browse production web applications, AI integrations, scalable software solutions, and product design systems built by Nestor Anyanwu (Nestor Cyber), Tech Advocate, AI Generalist, and Software Engineer.",
  path: "/projects",
  keywords: [
    "Tech Advocate",
    "AI Generalist",
    "Software Engineer",
    "IT Consulting",
    "Developer Relations",
    "Community Building",
    "Technology Volunteering",
    "Scalable Software Solutions",
    "Artificial Intelligence",
    "Web Development",
    "Product Development",
    "Design Systems",
    "Software Projects",
  ],
})

export default async function ProjectsPage() {
  const projects = await getProjectItems()

  return (
    <div className="min-h-screen bg-background flex flex-col w-full">
      <JsonLd
        id="schema-org-breadcrumb"
        data={buildBreadcrumbJsonLd([
          { name: SITE_IDENTITY.name, path: "/" },
          { name: "Portfolio", path: "/portfolio" },
          { name: "Projects", path: "/projects" },
        ])}
      />
      {/* Main Full-Width Content Column */}
      <main className="flex-1 w-full min-w-0 flex flex-col justify-between overflow-x-hidden">
        <div>
          {/* Top Page Banner */}
          <div className="w-full bg-card/40 border-b border-border/70 pt-18 sm:pt-20 md:pt-22 pb-8 md:pb-10">
            <div className="site-container space-y-3">
              <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-foreground tracking-tight font-heading leading-[1.15]">
                All Projects &amp; Deliverables
              </h1>
              <p className="text-sm sm:text-base text-muted-foreground font-normal leading-relaxed max-w-3xl">
                A collection of live websites, software apps, brand designs, and tech projects I&apos;ve built.
              </p>
            </div>
          </div>

          {/* Project Library Filterable Grid */}
          <div className="site-container py-8">
            <ProjectLibrary projects={projects} />
          </div>

          <PortfolioCTA
            title="Need Production-Ready Software or Web Development?"
            description="From architecture design and full-stack development to deployment, let's build scalable digital solutions that deliver measurable value."
            buttonText="Discuss Your Project"
            buttonHref="/contact"
          />
        </div>

        {/* Global Footer */}
        <Footer />
      </main>
    </div>
  )
}
