import Link from 'next/link'
import Image from 'next/image'
import { notFound, redirect } from 'next/navigation'
import { ExternalLink } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { requireAdmin } from '@/lib/supabase/admin'
import { PageHeader } from '@/components/admin/field'
import JournalForm from '@/components/admin/journal-form'
import PortfolioForm from '@/components/admin/portfolio-form'
import CommunityForm from '@/components/admin/community-form'
import JourneyForm from '@/components/admin/journey-form'
import SkillsManager from '@/components/admin/skills-manager'
import SortableList, { SortableItem } from '@/components/admin/sortable-list'
import {
  CertificationForm,
  GalleryForm,
  ServiceForm,
  SettingsForm,
  StatForm,
  BrandForm,
} from '@/components/admin/simple-crud-forms'
import {
  getCertifications,
  getCommunityEntries,
  getGalleryImages,
  getAllMediaImages,
  isImageInCategory,
  getJournalArticles,
  getJourneyItems,
  getPortfolioProjects,
  getPortfolioStats,
  getSkillGroups,
  getBrandPartners,
} from '@/lib/content'
import { servicesList as fallbackServices } from '@/lib/data'
import { getMembershipImage } from '@/components/shared/membership-card'

export const dynamic = 'force-dynamic'

function formatDate(dateStr?: string): string {
  if (!dateStr) return '—'
  try {
    const d = new Date(dateStr)
    if (isNaN(d.getTime())) return String(dateStr)
    const currentYear = new Date().getFullYear()
    return d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: d.getFullYear() === currentYear ? undefined : 'numeric',
    })
  } catch {
    return String(dateStr)
  }
}

interface Props {
  params: Promise<{ slug?: string[] }>
}

export default async function AdminCatchAllPage({ params }: Props) {
  const auth = await requireAdmin()
  if (!auth.ok) {
    redirect('/admin/login')
  }
  const { slug = [] } = await params
  const supabase = await createClient()

  // 1. Root /admin Overview
  if (slug.length === 0) {
    const count = async (table: string, filter?: object) => {
      let query = supabase.from(table as any).select('*', { count: 'exact', head: true })
      if (filter) {
        Object.entries(filter).forEach(([k, v]) => {
          query = query.eq(k, v)
        })
      }
      const { count } = await query
      return count ?? 0
    }

    const [journalTotal, portfolioTotal, communityTotal, galleryTotal] = await Promise.all([
      count('journal_articles'),
      count('portfolio_projects'),
      count('community_entries'),
      count('gallery_images'),
    ])

    const { data: recentJournal, error: recentJournalError } = await supabase
      .from('journal_articles')
      .select('id, title, slug, draft, category, published_date, updated_at')
      .order('updated_at', { ascending: false })
      .limit(5)

    if (recentJournalError) {
      console.error('[Admin Overview] Failed to load recent journal articles:', recentJournalError.message)
    }

    const { data: recentLogs, error: recentLogsError } = await supabase
      .from('admin_activity_logs')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(5)

    if (recentLogsError) {
      console.error('[Admin Overview] Failed to load recent activity logs:', recentLogsError.message)
    }

    const statCards = [
      {
        label: 'Portfolio Page (Projects)',
        count: portfolioTotal,
        actionLabel: 'Manage Portfolio →',
        href: '/admin/portfolio',
      },
      {
        label: 'Journal Page (Articles)',
        count: journalTotal,
        actionLabel: 'Manage Journal →',
        href: '/admin/journal',
      },
      {
        label: 'Home/About (Advocacy)',
        count: communityTotal,
        actionLabel: 'Manage Community →',
        href: '/admin/community',
      },
      {
        label: 'Gallery & Media Page',
        count: galleryTotal,
        actionLabel: 'Manage Media →',
        href: '/admin/gallery',
      },
    ]

    return (
      <div className="space-y-6">
        {/* Clean Page Header (Reference Style) */}
        <div className="pb-5 border-b border-border/70 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">
              Dashboard Overview
            </h1>
            <p className="text-xs sm:text-sm text-muted-foreground">
              Manage your articles, portfolio projects, community initiatives, and media from one place.
            </p>
          </div>
          <div className="flex items-center gap-2.5 shrink-0">
            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-2xl border border-border bg-background hover:bg-secondary text-foreground transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5 text-muted-foreground" />
              <span>View Website</span>
            </Link>
            <Link
              href="/admin/journal/new"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-2xl bg-[#0056D2] text-white hover:bg-[#0044a8] transition-colors"
            >
              <span>+ New Post</span>
            </Link>
          </div>
        </div>

        {/* Clean 4-Column Summary Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          {statCards.map((card) => (
            <Link
              key={card.label}
              href={card.href}
              className="group bg-white dark:bg-card border border-border/80 hover:border-foreground/25 rounded-2xl p-4 sm:p-5 transition-colors flex flex-col justify-between gap-3"
            >
              <div>
                <p className="text-xs font-medium text-muted-foreground">{card.label}</p>
                <p className="text-2xl sm:text-3xl font-bold text-foreground tracking-tight mt-1.5">
                  {card.count}
                </p>
              </div>
              <span className="text-xs font-medium text-[#0056D2] group-hover:underline">
                {card.actionLabel}
              </span>
            </Link>
          ))}
        </div>

        {/* Clean Quick Links Row */}
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/admin/portfolio/new"
            className="px-3.5 py-1.5 text-xs font-medium rounded-2xl border border-border bg-background hover:bg-secondary text-foreground transition-colors"
          >
            + New Project
          </Link>
          <Link
            href="/admin/community/new"
            className="px-3.5 py-1.5 text-xs font-medium rounded-2xl border border-border bg-background hover:bg-secondary text-foreground transition-colors"
          >
            + New Community Entry
          </Link>
          <Link
            href="/admin/gallery"
            className="px-3.5 py-1.5 text-xs font-medium rounded-2xl border border-border bg-background hover:bg-secondary text-foreground transition-colors"
          >
            Upload Media
          </Link>
          <Link
            href="/admin/settings"
            className="px-3.5 py-1.5 text-xs font-medium rounded-2xl border border-border bg-background hover:bg-secondary text-foreground transition-colors"
          >
            Site Settings
          </Link>
        </div>

        {/* Clean Reference-Style Data Tables */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Recent Journal Posts Table */}
          <div className="lg:col-span-7 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-foreground">Recent Journal Posts</h2>
              <Link href="/admin/journal" className="text-xs font-medium text-[#0056D2] hover:underline">
                View all →
              </Link>
            </div>

            <div className="bg-white dark:bg-card border border-border/80 rounded-2xl overflow-hidden">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50/90 dark:bg-secondary/40 text-muted-foreground font-medium border-b border-border/70">
                  <tr>
                    <th className="px-4 py-3 font-medium">Title</th>
                    <th className="px-4 py-3 font-medium">Category</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                    <th className="px-4 py-3 font-medium text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {recentJournal && recentJournal.length > 0 ? (
                    recentJournal.map((item: any) => (
                      <tr key={item.id} className="hover:bg-slate-50/70 dark:hover:bg-secondary/30 transition-colors">
                        <td className="px-4 py-3 font-medium text-foreground max-w-[220px] truncate">
                          <Link href={`/admin/journal/${item.id}`} className="hover:text-[#0056D2] transition-colors">
                            {item.title}
                          </Link>
                        </td>
                        <td className="px-4 py-3 text-muted-foreground">{item.category}</td>
                        <td className="px-4 py-3">
                          {item.draft ? (
                            <span className="text-amber-600 dark:text-amber-400 font-medium">Draft</span>
                          ) : (
                            <span className="text-emerald-600 dark:text-emerald-400 font-medium">Published</span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <Link
                            href={`/admin/journal/${item.id}`}
                            className="text-xs font-medium text-[#0056D2] hover:underline"
                          >
                            Edit
                          </Link>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={4} className="px-4 py-12 text-center">
                        <p className="text-sm font-semibold text-foreground">No records found</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          Create your first journal post to see it listed here.
                        </p>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Recent Admin Activity Table */}
          <div className="lg:col-span-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-foreground">Recent Activity</h2>
              <Link href="/admin/activity" className="text-xs font-medium text-[#0056D2] hover:underline">
                View logs →
              </Link>
            </div>

            <div className="bg-white dark:bg-card border border-border/80 rounded-2xl overflow-hidden">
              {recentLogs && recentLogs.length > 0 ? (
                <div className="divide-y divide-border/60">
                  {recentLogs.map((log: any) => (
                    <div key={log.id} className="px-4 py-3 text-xs space-y-0.5 hover:bg-slate-50/70 dark:hover:bg-secondary/30 transition-colors">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-medium text-foreground">{log.action}</span>
                        <span className="text-[11px] text-muted-foreground">
                          {new Date(log.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      {log.details ? (
                        <p className="text-[11px] text-muted-foreground truncate">{log.details}</p>
                      ) : null}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="px-4 py-12 text-center">
                  <p className="text-sm font-semibold text-foreground">No activity yet</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Recent edits and publishing events will appear here.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    )
  }

  const section = slug[0]
  const actionOrId = slug[1]

  // 2. Journal
  if (section === 'journal') {
    if (!actionOrId) {
      const { data: dbData } = await supabase
        .from('journal_articles')
        .select('id, title, slug, draft, featured, cover_image, category, tags, published_date, author, updated_at')
        .order('published_date', { ascending: false })
      const fallbackArticles = await getJournalArticles()
      const dbSlugs = new Set((dbData ?? []).map((row) => row.slug))
      const items = [
        ...(dbData ?? []).map((a: any) => ({
          id: a.id,
          title: a.title,
          slug: a.slug,
          draft: a.draft ?? false,
          featured: a.featured ?? false,
          coverImage: a.cover_image,
          category: a.category || 'Technology',
          tags: a.tags || (a.category ? [a.category] : ['Technology']),
          publishedDate: a.published_date || a.updated_at,
          author: a.author || 'Nestor Cyber',
          views: a.views || 0,
        })),
        ...fallbackArticles
          .filter((a) => !dbSlugs.has(a.slug))
          .map((a) => ({
            id: a.slug,
            title: a.title,
            slug: a.slug,
            draft: false,
            featured: a.featured,
            coverImage: a.coverImage,
            category: a.category || 'Technology',
            tags: a.tags || (a.category ? [a.category] : ['Technology']),
            publishedDate: a.publishedDate,
            author: a.author || 'Nestor Cyber',
            views: 3,
          })),
      ]
      return (
        <div className="space-y-6">
          <div className="pb-5 border-b border-border/70 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="space-y-1">
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">Journal Articles</h1>
              <p className="text-xs sm:text-sm text-muted-foreground">
                Write, edit, and publish articles and technical essays.
              </p>
            </div>
            <Link
              href="/admin/journal/new"
              className="inline-flex items-center justify-center px-3.5 py-2 text-xs font-semibold rounded-2xl bg-[#0056D2] text-white hover:bg-[#0044a8] transition-colors shrink-0"
            >
              + New Article
            </Link>
          </div>

          {/* Clean Reference-Style Table */}
          <div className="bg-white dark:bg-card border border-border/80 rounded-2xl overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50/90 dark:bg-secondary/40 text-muted-foreground border-b border-border/70">
                <tr>
                  <th className="px-4 py-3 font-medium">Article</th>
                  <th className="px-4 py-3 font-medium hidden sm:table-cell">Category</th>
                  <th className="px-4 py-3 font-medium hidden md:table-cell">Published</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {items.map((row: any) => {
                  const isDraft = row.draft
                  const title = row.title || '(Untitled)'
                  const formattedDate = row.publishedDate ? formatDate(row.publishedDate) : '—'

                  return (
                    <tr key={row.id} className="hover:bg-slate-50/70 dark:hover:bg-secondary/30 transition-colors">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="relative w-10 h-10 rounded-2xl overflow-hidden bg-secondary shrink-0 border border-border/70">
                            <Image
                              src={row.coverImage || "https://res.cloudinary.com/z3wgqisj/image/upload/v1785954620/nestor/journal/rd2b3dve5ae5qnicxhsj.jpg"}
                              alt={title}
                              fill
                              sizes="40px"
                              className="object-cover"
                            />
                          </div>
                          <div className="min-w-0">
                            <Link
                              href={`/admin/journal/${row.id}`}
                              className="text-sm font-semibold text-foreground hover:text-[#0056D2] transition-colors line-clamp-1"
                            >
                              {title}
                            </Link>
                            <p className="text-[11px] text-muted-foreground truncate">/{row.slug}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-muted-foreground hidden sm:table-cell">
                        {row.category || 'Technology'}
                      </td>
                      <td className="px-4 py-3 text-muted-foreground hidden md:table-cell whitespace-nowrap">
                        {formattedDate}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        {isDraft ? (
                          <span className="text-amber-600 dark:text-amber-400 font-medium">Draft</span>
                        ) : (
                          <span className="text-emerald-600 dark:text-emerald-400 font-medium">Published</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-3">
                          <Link
                            href={`/journal/${row.slug}`}
                            target="_blank"
                            className="text-muted-foreground hover:text-foreground transition-colors"
                            title="View public article"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </Link>
                          <Link
                            href={`/admin/journal/${row.id}`}
                            className="px-3 py-1.5 text-xs font-medium rounded-2xl border border-border bg-background hover:bg-secondary text-foreground transition-colors"
                          >
                            Edit
                          </Link>
                        </div>
                      </td>
                    </tr>
                  )
                })}
                {!items.length ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-14 text-center">
                      <p className="text-sm font-semibold text-foreground">No records found</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        Create a new article to get started.
                      </p>
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>
        </div>
      )
    }
    if (actionOrId === 'new') {
      return (
        <div>
          <PageHeader title="New journal article" />
          <JournalForm />
        </div>
      )
    }
    let data = null
    const { data: byId } = await supabase.from('journal_articles').select('*').eq('id', actionOrId).maybeSingle()
    data = byId
    if (!data) {
      const { data: bySlug } = await supabase.from('journal_articles').select('*').eq('slug', actionOrId).maybeSingle()
      data = bySlug
    }
    if (!data) {
      const all = await getJournalArticles()
      const fb = all.find((a) => a.id === actionOrId || a.slug === actionOrId)
      if (fb) {
        data = {
          id: undefined,
          slug: fb.slug,
          title: fb.title,
          excerpt: fb.excerpt,
          cover_image: fb.coverImage,
          category: fb.category,
          tags: fb.tags,
          featured: fb.featured,
          pinned: fb.pinned,
          published_date: fb.publishedDate,
          last_updated: fb.lastUpdated,
          author: fb.author,
          seo_title: fb.seoTitle,
          seo_description: fb.seoDescription,
          content: fb.content,
          draft: false,
        } as any
      }
    }
    if (!data) notFound()
    return (
      <div>
        <PageHeader title="Edit journal article" />
        <JournalForm initial={data} />
      </div>
    )
  }

  // 3. Portfolio
  if (section === 'portfolio') {
    if (!actionOrId) {
      const { data: dbData } = await supabase
        .from('portfolio_projects')
        .select('id, title, slug, draft, featured, cover_image, category, technologies, client')
        .order('sort_order', { ascending: true })
      const fallbackProjects = await getPortfolioProjects()
      const dbSlugs = new Set((dbData ?? []).map((row) => row.slug))
      const items = [
        ...(dbData ?? []).map((p: any) => ({
          id: p.id,
          title: p.title,
          slug: p.slug,
          draft: p.draft ?? false,
          featured: p.featured ?? false,
          coverImage: p.cover_image,
          category: p.category || 'Portfolio',
          tags: p.technologies || (p.category ? [p.category] : ['Project']),
          client: p.client || 'Nestor Cyber',
        })),
        ...fallbackProjects
          .filter((p) => !dbSlugs.has(p.slug))
          .map((p) => ({
            id: p.slug,
            title: p.title,
            slug: p.slug,
            draft: false,
            featured: p.featured,
            coverImage: p.coverImage,
            category: p.category || 'Portfolio',
            tags: p.technologies || (p.category ? [p.category] : ['Project']),
            client: p.client || 'Nestor Cyber',
          })),
      ]
      const sortableItems: SortableItem[] = items.map((p) => ({
        id: p.id,
        title: p.title,
        subtitle: p.client,
        dateLabel: `/${p.slug}`,
        badge: p.draft ? 'Draft' : 'Published',
        image: p.coverImage || 'https://res.cloudinary.com/z3wgqisj/image/upload/v1787837175/nestor/gallery/tech-nexus-team.jpg',
        tags: Array.isArray(p.tags) ? p.tags : [p.category],
        editUrl: `/admin/portfolio/${p.id}`,
        viewUrl: `/portfolio/${p.slug}`,
      }))

      return (
        <div className="space-y-6">
          <div className="pb-5 border-b border-border/70 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="space-y-1">
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">Projects &amp; Portfolio</h1>
              <p className="text-xs sm:text-sm text-muted-foreground">
                Manage, edit, and reorder your portfolio deliverables and case studies.
              </p>
            </div>
            <Link
              href="/admin/portfolio/new"
              className="inline-flex items-center justify-center px-3.5 py-2 text-xs font-semibold rounded-2xl bg-[#0056D2] text-white hover:bg-[#0044a8] transition-colors shrink-0"
            >
              + New Project
            </Link>
          </div>

          <SortableList initialItems={sortableItems} table="portfolio_projects" emptyMessage="No projects added yet." />
        </div>
      )
    }
    if (actionOrId === 'new') {
      return (
        <div>
          <PageHeader title="New portfolio project" />
          <PortfolioForm />
        </div>
      )
    }
    let data = null
    const { data: byId } = await supabase.from('portfolio_projects').select('*').eq('id', actionOrId).maybeSingle()
    data = byId
    if (!data) {
      const { data: bySlug } = await supabase.from('portfolio_projects').select('*').eq('slug', actionOrId).maybeSingle()
      data = bySlug
    }
    if (!data) {
      const all = await getPortfolioProjects()
      const fb = all.find((p) => p.id === actionOrId || p.slug === actionOrId)
      if (fb) {
        data = {
          id: undefined,
          slug: fb.slug,
          title: fb.title,
          short_description: fb.shortDescription,
          full_description: fb.fullDescription,
          cover_image: fb.coverImage,
          gallery: fb.gallery,
          category: fb.category,
          technologies: fb.technologies,
          status: fb.status,
          client: fb.client,
          role: fb.role,
          github_url: fb.githubUrl,
          live_url: fb.liveUrl,
          case_study_url: fb.caseStudyUrl,
          featured: fb.featured,
          completion_date: fb.completionDate,
          draft: false,
          sort_order: 0,
        } as any
      }
    }
    if (!data) notFound()
    return (
      <div>
        <PageHeader title="Edit portfolio project" />
        <PortfolioForm initial={data} />
      </div>
    )
  }

  // 4. Community
  if (section === 'community') {
    if (!actionOrId) {
      const { data: dbData } = await supabase
        .from('community_entries')
        .select('id, organization, role, slug, draft, featured, cover_image, tags')
        .order('sort_order', { ascending: true })
      
      let items: any[] = []
      if (dbData && dbData.length > 0) {
        items = dbData.map((e: any) => ({
          id: e.id,
          title: e.organization,
          subTitle: e.role || 'Community Leader',
          slug: e.slug,
          draft: e.draft ?? false,
          featured: e.featured ?? false,
          coverImage: e.cover_image,
          tags: e.tags || ['Community'],
        }))
      } else {
        const fallbackEntries = await getCommunityEntries()
        items = fallbackEntries.map((e) => ({
          id: e.slug,
          title: e.organization,
          subTitle: e.role || 'Community Leader',
          slug: e.slug,
          draft: false,
          featured: e.featured,
          coverImage: e.coverImage,
          tags: e.tags || ['Community'],
        }))
      }
      const sortableItems: SortableItem[] = items.map((row) => ({
        id: row.id,
        title: row.title || '(Untitled)',
        subtitle: row.subTitle,
        dateLabel: `/${row.slug}`,
        badge: row.draft ? 'Draft' : 'Published',
        image: row.coverImage || 'https://res.cloudinary.com/z3wgqisj/image/upload/v1787837146/nestor/gallery/gida-team-moment.jpg',
        tags: Array.isArray(row.tags) ? row.tags : ['Community'],
        editUrl: `/admin/community/${row.id}`,
        viewUrl: `/community/roadmap`,
      }))

      return (
        <div className="space-y-6">
          <div className="pb-5 border-b border-border/70 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="space-y-1">
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">Community &amp; Advocacy</h1>
              <p className="text-xs sm:text-sm text-muted-foreground">
                Manage, edit, and reorder community leadership initiatives and volunteer programs.
              </p>
            </div>
            <Link
              href="/admin/community/new"
              className="inline-flex items-center justify-center px-3.5 py-2 text-xs font-semibold rounded-2xl bg-[#0056D2] text-white hover:bg-[#0044a8] transition-colors shrink-0"
            >
              + New Community Entry
            </Link>
          </div>

          <SortableList initialItems={sortableItems} table="community_entries" emptyMessage="No community entries added yet." />
        </div>
      )
    }
    if (actionOrId === 'new') {
      return (
        <div>
          <PageHeader title="New community entry" />
          <CommunityForm />
        </div>
      )
    }
    let data = null
    const { data: byId } = await supabase.from('community_entries').select('*').eq('id', actionOrId).maybeSingle()
    data = byId
    if (!data) {
      const { data: bySlug } = await supabase.from('community_entries').select('*').eq('slug', actionOrId).maybeSingle()
      data = bySlug
    }
    if (!data) {
      const all = await getCommunityEntries()
      const fb = all.find((e) => e.id === actionOrId || e.slug === actionOrId)
      if (fb) {
        data = {
          id: undefined,
          slug: fb.slug,
          organization: fb.organization,
          role: fb.role,
          duration: fb.duration,
          cover_image: fb.coverImage,
          gallery: fb.gallery,
          achievements: fb.achievements,
          impact_stats: fb.impactStats,
          featured: fb.featured,
          tags: fb.tags,
          description: fb.description,
          draft: false,
          sort_order: 0,
        } as any
      }
    }
    if (!data) notFound()
    return (
      <div>
        <PageHeader title="Edit community entry" />
        <CommunityForm initial={data} />
      </div>
    )
  }

  // 5. Journey / Career Milestones (Work & Career Roadmap Only)
  if (section === 'journey') {
    if (!actionOrId) {
      const { data: dbData } = await supabase
        .from('journey_items')
        .select('id, title, organization, role, date_label, type, details, images')
        .order('sort_order', { ascending: true })
      const fallbackJourney = await getJourneyItems()
      const dbTitles = new Set((dbData ?? []).map((row) => row.title))
      const allItems = [
        ...(dbData ?? []).map((j: any) => ({
          id: j.id,
          title: j.title,
          organization: j.organization,
          dateLabel: j.date_label || '2026',
          type: j.type || 'work',
          details: j.details || [],
          image: (j.images && j.images.length > 0 ? j.images[0] : null) || getMembershipImage({ organization: j.organization, title: j.title }),
          tags: [j.organization, j.type],
        })),
        ...fallbackJourney
          .filter((j) => !dbTitles.has(j.title))
          .map((j) => ({
            id: j.id,
            title: j.title,
            organization: j.organization,
            dateLabel: j.date,
            type: j.type || 'work',
            details: j.details || [],
            image: (j.images && j.images.length > 0 ? j.images[0] : null) || getMembershipImage({ organization: j.organization, title: j.title }),
            tags: [j.organization, j.type],
          })),
      ]

      // Filter for all items tagged with work, milestone, or professional experience
      const items = allItems.filter((j) => {
        const t = (j.type || '').toLowerCase()
        const d = Array.isArray(j.details) ? j.details.map((x: string) => x.toLowerCase()) : []
        const isExplicitWork =
          t === 'work' ||
          t === 'milestone' ||
          d.some((x: string) => x.includes('work') || x.includes('professional') || x.includes('milestone') || x.includes('career'))
        if (isExplicitWork) return true
        return t !== 'volunteer' && t !== 'membership'
      })

      const sortableItems: SortableItem[] = items.map((row) => ({
        id: row.id,
        title: row.title || '(Untitled)',
        subtitle: row.organization,
        dateLabel: row.dateLabel,
        image: row.image,
        badge: (row.type || 'work') === 'work' ? 'Professional Work' : (row.type === 'milestone' ? 'Key Milestone' : 'Career Milestone'),
        tags: row.tags,
        editUrl: `/admin/journey/${row.id}`,
        viewUrl: '/experience',
      }))

      return (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">Career &amp; Professional Milestones</h1>
              <p className="text-xs sm:text-sm text-muted-foreground mt-1">
                Manage career roadmap entries, engineering positions, and drag to reorder.
              </p>
            </div>
            <Link href="/admin/journey/new">
              <button className="px-4 py-2 text-xs font-extrabold rounded-2xl bg-[#0056D2] text-white hover:bg-[#0044a8] transition-colors shadow-xs cursor-pointer">
                + New Career Milestone
              </button>
            </Link>
          </div>

          <SortableList initialItems={sortableItems} table="journey_items" emptyMessage="No career milestones added yet." />
        </div>
      )
    }
    if (actionOrId === 'new') {
      return (
        <div>
          <PageHeader title="New Career Milestone" />
          <JourneyForm initial={{ type: 'work' } as any} />
        </div>
      )
    }
    let data = null
    const { data: byId } = await supabase.from('journey_items').select('*').eq('id', actionOrId).maybeSingle()
    data = byId
    if (!data) {
      const all = await getJourneyItems()
      const fb = all.find((j) => String(j.id) === String(actionOrId))
      if (fb) {
        data = {
          id: undefined,
          title: fb.title,
          organization: fb.organization,
          role: fb.role,
          date_label: fb.date,
          description: fb.description,
          type: fb.type,
          details: fb.details,
          images: fb.images,
          sort_order: 0,
        } as any
      }
    }
    if (!data) notFound()
    return (
      <div>
        <PageHeader title="Edit Career Milestone" />
        <JourneyForm initial={data} />
      </div>
    )
  }

  // 5b. Professional Memberships & Affiliations
  if (section === 'memberships') {
    if (!actionOrId) {
      const { data: dbData } = await supabase
        .from('journey_items')
        .select('id, title, organization, role, date_label, type, details, images')
        .eq('type', 'membership')
        .order('sort_order', { ascending: true })
      const fallbackJourney = await getJourneyItems()
      const dbTitles = new Set((dbData ?? []).map((row) => row.title))
      const items = [
        ...(dbData ?? []).map((j: any) => ({
          id: j.id,
          title: j.title,
          organization: j.organization,
          role: j.role || j.title || 'Member',
          dateLabel: j.date_label || '2025 - Present',
          type: 'membership',
          image: (j.images && j.images.length > 0 ? j.images[0] : null) || getMembershipImage({ organization: j.organization, title: j.title }),
          details: j.details || ['Professional Council'],
        })),
        ...fallbackJourney
          .filter((j) => j.type === 'membership' && !dbTitles.has(j.title))
          .map((j) => ({
            id: j.id,
            title: j.title,
            organization: j.organization,
            role: j.role || j.title || 'Member',
            dateLabel: j.date,
            type: 'membership',
            image: (j.images && j.images.length > 0 ? j.images[0] : null) || getMembershipImage({ organization: j.organization, title: j.title }),
            details: j.details || ['Professional Council'],
          })),
      ]

      const sortableItems: SortableItem[] = items.map((row: any) => {
        const orgName = row.organization || row.title || '(Untitled)'
        const rowImage = row.image || getMembershipImage({ organization: orgName, title: row.title })
        return {
          id: row.id,
          title: orgName,
          subtitle: row.role,
          dateLabel: row.dateLabel,
          image: rowImage,
          badge: 'Accredited Membership',
          tags: Array.isArray(row.details) ? row.details : [],
          editUrl: `/admin/memberships/${row.id}`,
          viewUrl: '/memberships',
        }
      })

      return (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">Professional Memberships &amp; Affiliations</h1>
              <p className="text-xs sm:text-sm text-muted-foreground mt-1">
                Manage accredited memberships, industry councils, and drag to reorder.
              </p>
            </div>
            <Link href="/admin/memberships/new">
              <button className="px-4 py-2 text-xs font-extrabold rounded-2xl bg-[#0056D2] text-white hover:bg-[#0044a8] transition-colors shadow-xs cursor-pointer">
                + New Membership
              </button>
            </Link>
          </div>

          <SortableList initialItems={sortableItems} table="journey_items" emptyMessage="No memberships added yet." />
        </div>
      )
    }
    if (actionOrId === 'new') {
      return (
        <div>
          <PageHeader title="New Professional Membership &amp; Affiliation" />
          <JourneyForm initial={{ type: 'membership' } as any} returnTo="/admin/memberships" />
        </div>
      )
    }
    let data = null
    const { data: byId } = await supabase.from('journey_items').select('*').eq('id', actionOrId).maybeSingle()
    data = byId
    if (!data) {
      const all = await getJourneyItems()
      const fb = all.find((j) => String(j.id) === String(actionOrId))
      if (fb) {
        data = {
          id: undefined,
          title: fb.title,
          organization: fb.organization,
          role: fb.role,
          date_label: fb.date,
          description: fb.description,
          type: 'membership',
          details: fb.details,
          images: fb.images,
          sort_order: 0,
        } as any
      }
    }
    if (!data) notFound()
    return (
      <div>
        <PageHeader title="Edit Professional Membership" />
        <JourneyForm initial={data} returnTo="/admin/memberships" />
      </div>
    )
  }

  // 6. Brand Partners
  if (section === 'brands') {
    if (!actionOrId) {
      const { data: dbData } = await supabase
        .from('brand_partners')
        .select('*')
        .order('sort_order', { ascending: true })
      const fallbackBrands = await getBrandPartners()
      const dbNames = new Set((dbData ?? []).map((row) => row.name))
      const items = [
        ...(dbData ?? []),
        ...fallbackBrands
          .filter((b) => !dbNames.has(b.name))
          .map((b) => ({
            id: b.id,
            name: b.name,
            logo_url: b.logoUrl,
            website_url: b.websiteUrl,
          })),
      ]
      const sortableItems: SortableItem[] = items.map((row) => ({
        id: row.id,
        title: row.name,
        subtitle: row.website_url || undefined,
        image: row.logo_url,
        editUrl: `/admin/brands/${row.id}`,
      }))

      return (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">Brand Partners &amp; Ecosystem</h1>
              <p className="text-xs sm:text-sm text-muted-foreground mt-1">
                Manage, edit, and drag to reorder featured brand partners and logos.
              </p>
            </div>
            <Link href="/admin/brands/new">
              <button className="px-4 py-2 text-xs font-extrabold rounded-2xl bg-[#0056D2] text-white hover:bg-[#0044a8] transition-colors shadow-xs cursor-pointer">
                + Add Brand Partner
              </button>
            </Link>
          </div>

          <SortableList initialItems={sortableItems} table="brand_partners" emptyMessage="No brand partners added yet." />
        </div>
      )
    }
    if (actionOrId === 'new') {
      return (
        <div>
          <PageHeader title="Add brand partner" />
          <BrandForm />
        </div>
      )
    }
    let data = null
    const { data: dbData } = await supabase.from('brand_partners').select('*').eq('id', actionOrId).maybeSingle()
    data = dbData
    if (!data) {
      const fallbackBrands = await getBrandPartners()
      const fb = fallbackBrands.find((b) => b.id === actionOrId)
      if (fb) {
        data = {
          id: undefined,
          name: fb.name,
          logo_url: fb.logoUrl,
          website_url: fb.websiteUrl,
          sort_order: fb.sortOrder || 0,
        } as any
      }
    }
    if (!data) notFound()
    return (
      <div>
        <PageHeader title="Edit brand partner" />
        <BrandForm initial={data} />
      </div>
    )
  }

  // 6.5 Gallery & Media
  if (section === 'gallery') {
    if (!actionOrId) {
      const items = await getAllMediaImages()

      return (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">Media Library & Photos</h1>
              <p className="text-xs sm:text-sm text-muted-foreground mt-1">
                Centralized photo and video management. Select categories to control where each image appears across the website.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Link
                href="/gallery"
                target="_blank"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-2xl bg-card border border-border/80 text-foreground hover:bg-secondary/60 transition-colors shadow-2xs"
              >
                <span>View Live Gallery</span>
                <ExternalLink className="w-3.5 h-3.5 text-muted-foreground" />
              </Link>
              <Link href="/admin/gallery/new">
                <button className="px-4 py-2 text-xs font-extrabold rounded-2xl bg-[#0056D2] text-white hover:bg-[#0044a8] transition-colors shadow-xs cursor-pointer">
                  + Upload New Photo / Video
                </button>
              </Link>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 p-4 rounded-2xl bg-card border border-border text-xs text-muted-foreground">
            <div>
              <span className="font-bold text-foreground">{items.length}</span> total moments
            </div>
            <span className="text-border">•</span>
            <div>
              <span className="font-bold text-foreground">{items.filter((i) => isImageInCategory(i.category, 'gallery')).length}</span> in Gallery
            </div>
            <span className="text-border">•</span>
            <div>
              <span className="font-bold text-foreground">{items.filter((i) => isImageInCategory(i.category, 'volunteering')).length}</span> in Volunteering
            </div>
            <span className="text-border">•</span>
            <div>
              <span className="font-bold text-foreground">{items.filter((i) => i.featured).length}</span> featured
            </div>
            <span className="text-border">•</span>
            <span className="text-[11px] text-muted-foreground/80">
              Assigned categories determine where each image appears automatically on the site.
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {items.map((row: any) => {
              const title = row.title || '(Untitled Moment)'
              const hasGallery = isImageInCategory(row.category, 'gallery')
              const hasVolunteering = isImageInCategory(row.category, 'volunteering')

              return (
                <div
                  key={row.id}
                  className="group bg-card border border-border/80 rounded-2xl overflow-hidden shadow-2xs hover:shadow-md transition-all duration-200 flex flex-col justify-between"
                >
                  <div className="relative aspect-video w-full bg-secondary overflow-hidden flex items-center justify-center">
                    {row.imageUrl ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={row.imageUrl}
                        alt={title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-muted-foreground text-xs">
                        No image
                      </div>
                    )}

                    {row.videoDuration && (
                      <div className="absolute top-2 left-2 z-10 px-2 py-0.5 rounded-2xl bg-[#020617]/80 backdrop-blur-md border border-white/20 text-[10px] font-mono text-white font-semibold flex items-center gap-1">
                        <span>▶</span>
                        <span>{row.videoDuration}</span>
                      </div>
                    )}

                    {row.featured && (
                      <div className="absolute top-2 right-2 z-10 px-2 py-0.5 rounded-2xl bg-amber-500/90 backdrop-blur-md text-[10px] text-white font-bold uppercase tracking-wider">
                        Featured
                      </div>
                    )}

                    <div className="absolute bottom-2 left-2 z-10 flex flex-wrap gap-1">
                      {hasGallery && (
                        <span className="px-1.5 py-0.5 rounded-2xl bg-[#0056D2]/90 backdrop-blur-sm text-[9px] font-mono font-bold text-white shadow-xs">
                          Gallery
                        </span>
                      )}
                      {hasVolunteering && (
                        <span className="px-1.5 py-0.5 rounded-2xl bg-emerald-600/90 backdrop-blur-sm text-[9px] font-mono font-bold text-white shadow-xs">
                          Volunteering
                        </span>
                      )}
                      {!hasGallery && !hasVolunteering && row.category && (
                        <span className="px-1.5 py-0.5 rounded-2xl bg-[#020617]/75 backdrop-blur-sm text-[9px] font-mono font-medium text-white/90">
                          {row.category}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="p-4 space-y-2 flex-1 flex flex-col justify-between">
                    <div>
                      <h3 className="font-bold text-sm text-foreground line-clamp-1 group-hover:text-[#0056D2] transition-colors">
                        {title}
                      </h3>
                      {row.caption && (
                        <p className="text-xs text-muted-foreground line-clamp-2 mt-1 font-light">
                          {row.caption}
                        </p>
                      )}
                    </div>

                    <div className="pt-3 border-t border-border/50 flex items-center justify-between text-[11px] text-muted-foreground">
                      <span>{row.location || row.eventDate || 'Gallery moment'}</span>
                      <Link
                        href={`/admin/gallery/${row.id}`}
                        className="px-2.5 py-1 text-xs font-semibold rounded-2xl bg-secondary hover:bg-secondary/80 text-foreground transition-colors"
                      >
                        Edit
                      </Link>
                    </div>
                  </div>
                </div>
              )
            })}

            {!items.length ? (
              <div className="col-span-full p-8 text-center text-xs text-muted-foreground bg-card border border-border/80 rounded-2xl">
                No gallery moments added yet.
              </div>
            ) : null}
          </div>
        </div>
      )
    }

    if (actionOrId === 'new') {
      return (
        <div>
          <PageHeader title="New gallery moment" />
          <GalleryForm />
        </div>
      )
    }

    let data = null
    const isUuid = Boolean(
      actionOrId &&
      /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/.test(actionOrId)
    )
    if (isUuid) {
      const { data: byId } = await supabase.from('gallery_images').select('*').eq('id', actionOrId).maybeSingle()
      data = byId
    }
    if (!data) {
      const fallbackImages = await getGalleryImages()
      const fb = fallbackImages.find((img) => img.id === actionOrId)
      if (fb) {
        const { data: byUrl } = await supabase.from('gallery_images').select('*').eq('image_url', fb.imageUrl).maybeSingle()
        if (byUrl) {
          data = byUrl
        } else {
          data = {
            id: fb.id,
            title: fb.title,
            caption: fb.caption,
            image_url: fb.imageUrl,
            alt: fb.altText,
            category: fb.category,
            location: fb.location,
            event_date: fb.eventDate,
            external_link: fb.externalLink,
            video_url: fb.videoUrl,
            video_duration: fb.videoDuration,
            width: fb.width,
            height: fb.height,
            featured: fb.featured,
            sort_order: fb.sortOrder,
          } as any
        }
      }
    }

    if (!data) notFound()

    return (
      <div>
        <PageHeader title="Edit gallery moment" />
        <GalleryForm initial={data} />
      </div>
    )
  }

  // 7. Services
  if (section === 'services') {
    if (!actionOrId) {
      const { data: dbData } = await supabase.from('services').select('id, title, slug, description').order('sort_order')
      const items = [
        ...(dbData ?? []).map((s: any) => ({
          id: s.id,
          title: s.title,
          description: s.description || 'Service Offering',
          slug: s.slug || s.id,
        })),
        ...fallbackServices
          .filter((s) => !new Set((dbData ?? []).map((row) => row.title)).has(s.title))
          .map((s) => ({
            id: s.id,
            title: s.title,
            description: s.description || 'Service Offering',
            slug: s.id,
          })),
      ]
      const sortableItems: SortableItem[] = items.map((row: any) => ({
        id: row.id,
        title: row.title || '(Untitled Service)',
        subtitle: row.description,
        dateLabel: `/${row.slug}`,
        editUrl: `/admin/services/${row.id}`,
      }))

      return (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">Services &amp; Offerings</h1>
              <p className="text-xs sm:text-sm text-muted-foreground mt-1">
                Manage, edit, and drag to reorder your professional engineering and design services.
              </p>
            </div>
            <Link href="/admin/services/new">
              <button className="px-4 py-2 text-xs font-extrabold rounded-2xl bg-[#0056D2] text-white hover:bg-[#0044a8] transition-colors shadow-xs cursor-pointer">
                + New Service
              </button>
            </Link>
          </div>

          <SortableList initialItems={sortableItems} table="services" emptyMessage="No services added yet." />
        </div>
      )
    }
    if (actionOrId === 'new') {
      return (
        <div>
          <PageHeader title="New service" />
          <ServiceForm />
        </div>
      )
    }
    let data = null
    const { data: byId } = await supabase.from('services').select('*').eq('id', actionOrId).maybeSingle()
    data = byId
    if (!data) {
      const { data: bySlug } = await supabase.from('services').select('*').eq('slug', actionOrId).maybeSingle()
      data = bySlug
    }
    if (!data) {
      const fb = fallbackServices.find((s) => s.id === actionOrId || s.title.toLowerCase() === actionOrId.toLowerCase())
      if (fb) {
        data = {
          id: undefined,
          title: fb.title,
          slug: fb.id,
          description: fb.description,
          icon_name: fb.iconName,
          cta_text: fb.ctaText,
          cta_href: fb.ctaHref,
          sort_order: 0,
        } as any
      }
    }
    if (!data) notFound()
    return (
      <div>
        <PageHeader title="Edit service" />
        <ServiceForm initial={data} />
      </div>
    )
  }

  // 8. Stats
  if (section === 'stats') {
    if (!actionOrId) {
      const { data: dbData } = await supabase.from('portfolio_stats').select('*').order('sort_order')
      const fallbackStats = await getPortfolioStats()
      const dbLabels = new Set((dbData ?? []).map((row) => row.label))
      const items = [
        ...(dbData ?? []).map((s: any) => ({
          id: s.id,
          value: s.value,
          label: s.label,
          description: s.description || '',
        })),
        ...fallbackStats
          .filter((s) => !dbLabels.has(s.label))
          .map((s, i) => ({
            id: `stat-${i}`,
            value: s.value,
            label: s.label,
            description: s.description || '',
          })),
      ]

      const sortableItems: SortableItem[] = items.map((row: any) => ({
        id: row.id,
        title: `${row.value} — ${row.label}`,
        subtitle: row.description,
        editUrl: `/admin/stats/${row.id}`,
      }))

      return (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">Impact Metrics &amp; Stats</h1>
              <p className="text-xs sm:text-sm text-muted-foreground mt-1">
                Manage, edit, and drag to reorder key statistics and performance indicators across the website.
              </p>
            </div>
            <Link href="/admin/stats/new">
              <button className="px-4 py-2 text-xs font-extrabold rounded-2xl bg-[#0056D2] text-white hover:bg-[#0044a8] transition-colors shadow-xs cursor-pointer">
                + New Metric
              </button>
            </Link>
          </div>

          <SortableList initialItems={sortableItems} table="portfolio_stats" emptyMessage="No impact statistics added yet." />
        </div>
      )
    }
    if (actionOrId === 'new') {
      return (
        <div>
          <PageHeader title="New portfolio stat" />
          <StatForm />
        </div>
      )
    }
    let data = null
    const { data: dbData } = await supabase.from('portfolio_stats').select('*').eq('id', actionOrId).maybeSingle()
    data = dbData
    if (!data) {
      const fallbackStats = await getPortfolioStats()
      const index = parseInt(actionOrId.replace('stat-', ''), 10)
      const fb = fallbackStats[index] || fallbackStats.find((s) => s.label === actionOrId)
      if (fb) {
        data = {
          id: undefined,
          value: fb.value,
          label: fb.label,
          description: fb.description || '',
          sort_order: !isNaN(index) ? index : 0,
        } as any
      }
    }
    if (!data) notFound()
    return (
      <div>
        <PageHeader title="Edit portfolio stat" />
        <StatForm initial={data} />
      </div>
    )
  }

  // 9. Certifications
  if (section === 'certifications') {
    if (!actionOrId) {
      const { data: dbData } = await supabase.from('certifications').select('*').order('sort_order')
      const fallbackCertifications = await getCertifications()
      const dbTitles = new Set((dbData ?? []).map((row) => row.title))
      const items = [
        ...(dbData ?? []).map((c: any) => ({
          id: c.id,
          title: c.title,
          provider: c.provider,
          date: c.date_label || '2026',
          image: c.image_url || c.image || null,
        })),
        ...fallbackCertifications
          .filter((c) => !dbTitles.has(c.title))
          .map((c, i) => ({
            id: `cert-${i}`,
            title: c.title,
            provider: c.provider,
            date: c.date || '2026',
            image: c.image || null,
          })),
      ]
      const sortableItems: SortableItem[] = items.map((row: any) => ({
        id: row.id,
        title: row.title || '(Untitled Certification)',
        subtitle: row.provider,
        dateLabel: row.date,
        image: row.image || 'https://res.cloudinary.com/z3wgqisj/image/upload/v1787837064/nestor/certificates/ndpc-cert.jpg',
        badge: 'Verified Credential',
        editUrl: `/admin/certifications/${row.id}`,
        viewUrl: '/certifications',
      }))

      return (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">Certifications &amp; Diplomas</h1>
              <p className="text-xs sm:text-sm text-muted-foreground mt-1">
                Manage, edit, and drag to reorder professional credentials and achievements.
              </p>
            </div>
            <Link
              href="/admin/certifications/new"
              className="px-4 py-2 text-xs font-extrabold rounded-2xl bg-[#0056D2] text-white hover:bg-[#0044a8] transition-colors shadow-xs inline-flex items-center cursor-pointer"
            >
              + New Certification
            </Link>
          </div>

          <SortableList initialItems={sortableItems} table="certifications" emptyMessage="No certifications added yet." />
        </div>
      )
    }
    if (actionOrId === 'new') {
      return (
        <div>
          <PageHeader title="New certification" />
          <CertificationForm />
        </div>
      )
    }
    let data = null
    const isRealUuid = /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/.test(actionOrId)
    if (isRealUuid) {
      const { data: dbData } = await supabase.from('certifications').select('*').eq('id', actionOrId).maybeSingle()
      data = dbData
    } else {
      const { data: dbData } = await supabase.from('certifications').select('*').eq('slug', actionOrId).maybeSingle()
      data = dbData
    }

    if (!data) {
      const fallbackCertifications = await getCertifications()
      const index = parseInt(actionOrId.replace('cert-', ''), 10)
      const fb = fallbackCertifications[index] || fallbackCertifications.find((c) => c.title === actionOrId || c.id === actionOrId)
      if (fb) {
        data = {
          id: undefined,
          title: fb.title,
          provider: fb.provider,
          description: fb.description || '',
          image_url: fb.image || null,
          date_label: fb.date || '',
          credential_url: fb.credentialUrl || null,
          sort_order: !isNaN(index) ? index : 0,
        } as any
      }
    }
    if (!data) notFound()
    return (
      <div>
        <PageHeader title="Edit certification" />
        <CertificationForm initial={data} />
      </div>
    )
  }

  // 10. Skills
  if (section === 'skills') {
    const { data: groups } = await supabase.from('skill_groups').select('*').order('sort_order')
    const { data: skills } = await supabase.from('skills').select('*').order('sort_order')
    let initialGroups = (groups ?? []).map((g) => ({
      ...g,
      skills: (skills ?? []).filter((s) => s.group_id === g.id),
    }))
    if (initialGroups.length === 0) {
      const fallback = await getSkillGroups()
      initialGroups = fallback.map((g, i) => ({
        id: `group-${i}`,
        category: g.category,
        sort_order: i,
        created_at: new Date().toISOString(),
        skills: g.skills.map((s, j) => ({
          id: `skill-${i}-${j}`,
          group_id: `group-${i}`,
          name: s.name,
          experience_level: s.experienceLevel || null,
          years: s.years || null,
          sort_order: j,
          created_at: new Date().toISOString(),
        })),
      })) as any
    }
    return (
      <div>
        <PageHeader title="Skills" />
        <SkillsManager initialGroups={initialGroups} />
      </div>
    )
  }

  // 11. Activity Logs
  if (section === 'activity') {
    const { data: logs } = await supabase
      .from('admin_activity_logs')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(100)

    return (
      <div className="space-y-4">
        <PageHeader title="Activity Logs" />
        <div className="border border-border bg-card rounded-2xl overflow-hidden">
          {logs && logs.length > 0 ? (
            <div className="divide-y divide-border">
              {logs.map((log: any) => (
                <div key={log.id} className="p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-sm text-foreground">{log.action}</span>
                      <span className="text-xs px-2 py-0.5 rounded-2xl border border-border bg-secondary/50 font-mono text-muted-foreground">
                        {log.resource}
                      </span>
                    </div>
                    {log.details ? <p className="text-xs text-muted-foreground">{log.details}</p> : null}
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-xs font-mono text-muted-foreground">{new Date(log.created_at).toLocaleString()}</p>
                    <p className="text-[11px] text-muted-foreground/70">{log.admin_email}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="p-8 text-center text-sm text-muted-foreground">No admin activity recorded yet.</p>
          )}
        </div>
      </div>
    )
  }

  // 12. Settings
  if (section === 'settings') {
    let { data } = await supabase.from('site_settings').select('*').limit(1).maybeSingle()
    if (!data) {
      const inserted = await supabase.from('site_settings').insert({ site_name: 'Nestor Cyber' }).select('*').single()
      data = inserted.data
    }
    if (!data) {
      return <p className="text-red-400">Could not load site settings. Check Supabase connection.</p>
    }
    return (
      <div>
        <PageHeader title="Site settings" />
        <SettingsForm initial={data} />
      </div>
    )
  }

  notFound()
}
