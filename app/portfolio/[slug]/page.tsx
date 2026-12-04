import Image from 'next/image'
import { notFound } from 'next/navigation'
import { getPortfolioProjectBySlug, getPortfolioProjects } from '@/lib/content'
import { Markdown } from '@/lib/content/markdown'
import Footer from '@/components/footer'
import SectionContainer from '@/components/shared/section-container'
import { ExternalLink, Github, Calendar } from 'lucide-react'
import type { Metadata } from 'next'
import JsonLd from '@/components/seo/json-ld'
import {
  SITE_IDENTITY,
  buildBreadcrumbJsonLd,
  buildPageMetadata,
  buildProjectJsonLd,
} from '@/lib/seo'

interface Props {
  params: Promise<{ slug: string }>
}

export const revalidate = 3600

export async function generateStaticParams() {
  const projects = await getPortfolioProjects()
  return projects.map((project) => ({
    slug: project.slug,
  }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const project = await getPortfolioProjectBySlug(slug)
  if (!project) return { title: 'Project Not Found', robots: { index: false, follow: true } }

  const rawDesc =
    project.shortDescription ||
    `Explore ${project.title}, a ${project.category || 'software engineering'} project by Nestor Anyanwu (Nestor Cyber).`
  const description = rawDesc.toLowerCase().includes('nestor')
    ? rawDesc
    : `${rawDesc} — Built by Nestor Anyanwu (Nestor Cyber).`

  return buildPageMetadata({
    title: project.title,
    description,
    path: `/portfolio/${project.slug}`,
    image: project.coverImage,
    imageAlt: `${project.title} — Nestor Anyanwu (Nestor Cyber)`,
    type: 'article',
    keywords: [
      ...(project.technologies || []),
      project.category || 'Software Engineering',
    ],
  })
}

export default async function PortfolioDetailPage({ params }: Props) {
  const { slug } = await params
  const project = await getPortfolioProjectBySlug(slug)

  if (!project) {
    notFound()
  }

  const projectPath = `/portfolio/${project.slug}`

  return (
    <>
      <JsonLd
        id="schema-org-project"
        data={buildProjectJsonLd({
          title: project.title,
          description: project.shortDescription || project.title,
          path: projectPath,
          image: project.coverImage,
          dateCreated: project.completionDate,
          category: project.category,
          technologies: project.technologies,
        })}
      />
      <JsonLd
        id="schema-org-breadcrumb"
        data={buildBreadcrumbJsonLd([
          { name: SITE_IDENTITY.name, path: '/' },
          { name: 'Portfolio', path: '/portfolio' },
          { name: project.title, path: projectPath },
        ])}
      />
      <main className="min-h-screen bg-background text-foreground pt-0 pb-16">
      <SectionContainer className="py-4 sm:py-6 md:py-8">
        {/* Header */}
        <div className="space-y-3 max-w-4xl mb-8">
          <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight text-foreground">
            {project.title}
          </h1>
          <p className="text-base md:text-lg text-muted-foreground font-light leading-relaxed">
            {project.shortDescription}
          </p>
        </div>

        {/* Project Cover */}
        <div className="relative w-full h-[300px] sm:h-[380px] md:h-[450px] mb-8 sm:mb-10 rounded-2xl overflow-hidden border border-border">
          <Image
            src={project.coverImage}
            alt={project.title}
            fill
            className="object-cover"
            priority
          />
        </div>

        {/* Details Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Main Content */}
          <div className="lg:col-span-8 space-y-6 text-foreground leading-relaxed font-light">
            <h2 className="text-xl font-bold uppercase tracking-wide text-foreground border-b border-border/40 pb-3">
              Case Study & Overview
            </h2>
            <div className="text-muted-foreground text-base">
              <Markdown content={project.fullDescription} />
            </div>
          </div>

          {/* Sidebar Meta */}
          <aside className="lg:col-span-4 space-y-6 p-6 border border-border bg-card/40">
            <h3 className="text-xs font-bold uppercase tracking-widest text-foreground border-b border-border/40 pb-3">
              Project Information
            </h3>

            {project.client && (
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground block mb-1">
                  Client / Organization
                </span>
                <span className="text-sm font-semibold text-foreground">{project.client}</span>
              </div>
            )}

            {project.role && (
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground block mb-1">
                  My Role
                </span>
                <span className="text-sm font-semibold text-foreground">{project.role}</span>
              </div>
            )}

            {project.completionDate && (
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground block mb-1">
                  Completion Date
                </span>
                <span className="text-sm font-semibold text-foreground flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-accent" />
                  {project.completionDate}
                </span>
              </div>
            )}

            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground block mb-2">
                Tech Stack
              </span>
              <div className="flex flex-wrap gap-1.5">
                {project.technologies.map((tech) => (
                  <span
                    key={tech}
                    className="text-[11px] font-mono px-2 py-0.5 border border-border/60 bg-muted/30 text-foreground"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            {/* Links */}
            <div className="pt-4 border-t border-border/40 space-y-2">
              {project.liveUrl && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full flex items-center justify-center gap-2 text-xs font-bold uppercase tracking-widest bg-accent text-white py-3 hover:bg-accent/90 transition-colors"
                >
                  <span>View Live Demo</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
              {project.githubUrl && (
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full flex items-center justify-center gap-2 text-xs font-bold uppercase tracking-widest border border-foreground/40 text-foreground py-3 hover:border-accent hover:text-accent transition-colors"
                >
                  <Github className="w-3.5 h-3.5" />
                  <span>GitHub Repository</span>
                </a>
              )}
            </div>
          </aside>
        </div>
      </SectionContainer>
      </main>
      <Footer />
    </>
  )
}
