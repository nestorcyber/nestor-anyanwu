import fs from 'node:fs'
import path from 'node:path'
import { unstable_cache } from 'next/cache'
import { createPublicClient } from '@/lib/supabase/public'
import { calculateReadingTime } from '@/lib/content/reading-time'
import type { ImpactStat, Tables } from '@/lib/supabase/types'
import {
  journeyTimeline,
  portfolioStats as fallbackPortfolioStats,
  servicesList as fallbackServicesList,
  skillGroups as fallbackSkillGroups,
  certificationsList as fallbackCertificationsList,
  fallbackBrandPartners,
  fallbackGalleryImages,
} from '@/lib/data'

import { getOptimizedImageUrl } from '@/lib/cloudinary'
import { stripHtmlToText } from '@/lib/utils'

const PLACEHOLDER = '/placeholder.svg'

function parseYamlScalar(value: string): unknown {
  const trimmed = value.trim()
  if (trimmed === '' || trimmed === "''" || trimmed === '""') return ''
  if (trimmed === 'true') return true
  if (trimmed === 'false') return false
  if (trimmed === 'null' || trimmed === '~') return null
  if (trimmed === '[]') return []
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1)
  }
  return trimmed
}

/**
 * Parses YAML frontmatter and body directly (independent of gray-matter's
 * poisoned cache and js-yaml v3 safeLoad incompatibility with js-yaml v4).
 */
function parseMdx(raw: string): { data: Record<string, any>; content: string } {
  const normalized = raw.replace(/\r\n/g, '\n')
  if (!normalized.startsWith('---\n')) {
    return { data: {}, content: raw.trim() }
  }
  const endIdx = normalized.indexOf('\n---', 4)
  if (endIdx === -1) {
    return { data: {}, content: raw.trim() }
  }

  const frontmatterBlock = normalized.slice(4, endIdx)
  const body = normalized.slice(endIdx + 4).trim()
  const data: Record<string, any> = {}
  const lines = frontmatterBlock.split('\n')

  let activeKey: string | null = null
  let activeList: any[] | null = null

  for (const line of lines) {
    if (!line.trim() || line.trim().startsWith('#')) continue

    const listMatch = line.match(/^\s+-\s+(.*)$/)
    if (listMatch && activeKey) {
      if (!activeList) {
        activeList = []
        data[activeKey] = activeList
      }
      const itemRaw = listMatch[1].trim()
      const nestedKv = itemRaw.match(/^([A-Za-z0-9_]+):\s*(.*)$/)
      if (nestedKv) {
        activeList.push({ [nestedKv[1]]: parseYamlScalar(nestedKv[2]) })
      } else {
        activeList.push(parseYamlScalar(itemRaw))
      }
      continue
    }

    const nestedPropMatch = line.match(/^\s{4,}([A-Za-z0-9_]+):\s*(.*)$/)
    if (nestedPropMatch && activeList && activeList.length > 0) {
      const last = activeList[activeList.length - 1]
      if (last && typeof last === 'object' && !Array.isArray(last)) {
        last[nestedPropMatch[1]] = parseYamlScalar(nestedPropMatch[2])
      }
      continue
    }

    const kvMatch = line.match(/^([A-Za-z0-9_]+):\s*(.*)$/)
    if (kvMatch) {
      activeKey = kvMatch[1]
      const val = kvMatch[2].trim()
      if (val === '') {
        activeList = []
        data[activeKey] = activeList
      } else {
        activeList = null
        data[activeKey] = parseYamlScalar(val)
      }
    }
  }

  return { data, content: body }
}

function readLocalMdxDir(folder: 'journal' | 'portfolio' | 'community') {
  try {
    let abs = ''
    if (folder === 'journal') {
      abs = path.join(process.cwd(), 'content', 'journal')
    } else if (folder === 'portfolio') {
      abs = path.join(process.cwd(), 'content', 'portfolio')
    } else if (folder === 'community') {
      abs = path.join(process.cwd(), 'content', 'community')
    } else {
      return []
    }
    if (!fs.existsSync(abs)) return []
    return fs
      .readdirSync(abs)
      .filter((f) => f.endsWith('.mdx') || f.endsWith('.md'))
      .map((file) => {
        const slug = file.replace(/\.mdx?$/, '')
        const raw = fs.readFileSync(path.join(abs, file), 'utf8')
        const { data, content } = parseMdx(raw)
        return { slug, data, content }
      })
  } catch {
    return []
  }
}

export type JournalArticle = {
  id: string
  slug: string
  title: string
  excerpt: string
  coverImage: string
  category: string
  tags: string[]
  featured: boolean
  pinned: boolean
  publishedDate: string
  lastUpdated: string | null
  author: string
  seoTitle: string | null
  seoDescription: string | null
  content: string
  readingTimeMinutes: number
  wordCount: number
}

export type PortfolioProject = {
  id: string
  slug: string
  title: string
  shortDescription: string
  coverImage: string
  gallery: string[]
  category: string
  technologies: string[]
  status: string
  client: string | null
  role: string | null
  githubUrl: string | null
  liveUrl: string | null
  caseStudyUrl: string | null
  featured: boolean
  completionDate: string | null
  fullDescription: string
}

export type CommunityEntry = {
  id: string
  slug: string
  organization: string
  role: string
  duration: string
  coverImage: string
  gallery: string[]
  achievements: string[]
  impactStats: ImpactStat[]
  featured: boolean
  tags: string[]
  description: string
}

export type JourneyItem = {
  id: string
  title: string
  organization: string
  role?: string
  date: string
  description: string
  type: 'work' | 'volunteer' | 'membership' | 'milestone'
  details?: string[]
  images?: string[]
}

export type ProjectItem = {
  id?: string
  title: string
  category?: string
  description: string
  technologies: string[]
  role?: string
  image?: string
  status?: string
  featured?: boolean
  links: { demo?: string; caseStudy?: string; github?: string }
  slug?: string
}

export type PortfolioStat = {
  value: string
  label: string
  description?: string
}

export type ServiceItem = {
  id: string
  title: string
  description: string
  iconName: string
  ctaText: string
  ctaHref: string
}

export type SkillGroup = {
  category: string
  skills: {
    name: string
    experienceLevel?: string
    years?: string
    icon?: string
    iconProvider?: string
    iconName?: string
  }[]
}

export type CertificationItem = {
  id: string
  title: string
  provider: string
  date: string
  credentialUrl?: string
  credentialId?: string
  description?: string
  skills?: string[]
  image?: string
}

export type SiteSettings = {
  siteName: string
  authorName: string
  tagline: string
  heroTitle: string
  heroSubtitle: string
  aboutParagraph: string
  contactEmail: string
  location: string
  availabilityStatus: string
  socialLinks: {
    github: string
    linkedin: string
    twitter: string
    behance: string
    whatsapp: string
  }
  analytics: { googleAnalyticsId: string }
}

const defaultSettings: SiteSettings = {
  siteName: 'Nestor Anyanwu',
  authorName: 'Nestor Anyanwu',
  tagline: 'Tech Advocate, AI Generalist & Software Engineer',
  heroTitle: 'Building Digital Future With Purpose',
  heroSubtitle:
    'Tech Advocate, AI Generalist, Software Engineer, and Ingenious Designer.',
  aboutParagraph:
    'From directing national computing initiatives to engineering web applications and mentoring student developers, my mission centers on leveraging technology to drive real-world impact and empower future builders.',
  contactEmail: 'nestoranyanwu@gmail.com',
  location: '',
  availabilityStatus: 'Available for Work',
  socialLinks: {
    github: 'https://github.com/nestorcyber',
    linkedin: 'https://linkedin.com/in/nestoranyanwu',
    twitter: 'https://twitter.com/nestorcyber',
    behance: 'https://behance.net/nestorcyber',
    whatsapp: 'https://wa.me/message/GJIXLHQQPYDIE1',
  },
  analytics: { googleAnalyticsId: '' },
}

function mapJournal(row: Tables<'journal_articles'>): JournalArticle {
  const reading = calculateReadingTime(row.content || '')
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    excerpt: stripHtmlToText(row.excerpt),
    coverImage: getOptimizedImageUrl(row.cover_image || PLACEHOLDER, { width: 1200 }),
    category: row.category || 'Technology',
    tags: Array.isArray(row.tags) ? row.tags.filter(Boolean) : [],
    featured: Boolean(row.featured),
    pinned: Boolean(row.pinned),
    publishedDate: row.published_date || new Date().toISOString().split('T')[0],
    lastUpdated: row.last_updated,
    author: row.author || 'Nestor Anyanwu',
    seoTitle: row.seo_title,
    seoDescription: row.seo_description ? stripHtmlToText(row.seo_description) : null,
    content: row.content || '',
    readingTimeMinutes: reading.minutes,
    wordCount: reading.wordCount,
  }
}

function mapPortfolio(row: Tables<'portfolio_projects'>): PortfolioProject {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    shortDescription: stripHtmlToText(row.short_description),
    coverImage: getOptimizedImageUrl(row.cover_image || PLACEHOLDER, { width: 1200 }),
    gallery: (Array.isArray(row.gallery) ? row.gallery : [])
      .filter(Boolean)
      .map((url) => getOptimizedImageUrl(url, { width: 1200 })),
    category: row.category || 'Software',
    technologies: Array.isArray(row.technologies) ? row.technologies.filter(Boolean) : [],
    status: row.status || 'Completed',
    client: row.client,
    role: row.role,
    githubUrl: row.github_url,
    liveUrl: row.live_url,
    caseStudyUrl: row.case_study_url,
    featured: Boolean(row.featured),
    completionDate: row.completion_date,
    fullDescription: row.full_description || '',
  }
}

function mapCommunity(row: Tables<'community_entries'>): CommunityEntry {
  return {
    id: row.id,
    slug: row.slug,
    organization: row.organization,
    role: row.role || '',
    duration: row.duration || '',
    coverImage: getOptimizedImageUrl(row.cover_image || PLACEHOLDER, { width: 1200 }),
    gallery: (Array.isArray(row.gallery) ? row.gallery : [])
      .filter(Boolean)
      .map((url) => getOptimizedImageUrl(url, { width: 1200 })),
    achievements: Array.isArray(row.achievements) ? row.achievements.filter(Boolean) : [],
    impactStats: Array.isArray(row.impact_stats) ? (row.impact_stats as ImpactStat[]) : [],
    featured: Boolean(row.featured),
    tags: Array.isArray(row.tags) ? row.tags.filter(Boolean) : [],
    description: row.description || '',
  }
}

function db() {
  return createPublicClient()
}

async function fetchJournalArticles(): Promise<JournalArticle[]> {
  const localFiles = readLocalMdxDir('journal')
  const localArticles: JournalArticle[] = localFiles
    .map(({ slug, data, content }) => {
      const reading = calculateReadingTime(content || '')
      return {
        id: slug,
        slug,
        title: data.title ?? slug,
        excerpt: data.excerpt ?? '',
        coverImage: data.coverImage || PLACEHOLDER,
        category: data.category ?? 'Technology',
        tags: data.tags ?? [],
        featured: !!data.featured,
        pinned: !!data.pinned,
        publishedDate: data.publishedDate ? String(data.publishedDate) : '2026-01-15',
        lastUpdated: data.lastUpdated ? String(data.lastUpdated) : null,
        author: data.author ?? 'Nestor Anyanwu',
        seoTitle: data.seoTitle ?? null,
        seoDescription: data.seoDescription ?? null,
        content,
        readingTimeMinutes: reading.minutes,
        wordCount: reading.wordCount,
      }
    })

  const supabase = db()
  let dbArticles: JournalArticle[] = []
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from('journal_articles')
        .select('*')
        .order('pinned', { ascending: false })
        .order('published_date', { ascending: false })

      if (!error && data) {
        const nowIso = new Date().toISOString()
        dbArticles = data
          .filter((row: any) => !row.draft && (!row.scheduled_at || row.scheduled_at <= nowIso))
          .map(mapJournal)
      }
    } catch {
      // Transient Supabase error — fall back to local MDX articles instead of throwing 500
    }
  }

  const dbSlugs = new Set(dbArticles.map((a) => a.slug))
  const combined = [
    ...dbArticles,
    ...localArticles.filter((a) => !dbSlugs.has(a.slug)),
  ]

  return combined.sort((a, b) => {
    if (a.pinned !== b.pinned) return a.pinned ? -1 : 1
    return new Date(b.publishedDate).getTime() - new Date(a.publishedDate).getTime()
  })
}

export const getJournalArticles = unstable_cache(
  fetchJournalArticles,
  ['journal-articles'],
  { revalidate: 300, tags: ['journal'] }
)

function normalizeSlugParam(rawSlug: string): string {
  try {
    return decodeURIComponent(rawSlug).trim()
  } catch {
    return rawSlug.trim()
  }
}

async function fetchJournalArticleBySlug(slug: string): Promise<JournalArticle | null> {
  const target = normalizeSlugParam(slug)
  const supabase = db()

  if (supabase) {
    try {
      const nowIso = new Date().toISOString()
      let { data, error } = await supabase
        .from('journal_articles')
        .select('*')
        .eq('slug', target)
        .maybeSingle()

      if (!error && !data && target !== target.toLowerCase()) {
        const lowerRes = await supabase
          .from('journal_articles')
          .select('*')
          .eq('slug', target.toLowerCase())
          .maybeSingle()
        data = lowerRes.data
        error = lowerRes.error
      }

      if (!error && data && !data.draft && (!data.scheduled_at || data.scheduled_at <= nowIso)) {
        return mapJournal(data)
      }
    } catch {
      // Transient Supabase error — fall back to cached articles list
    }
  }

  const articles = await getJournalArticles()
  return (
    articles.find((a) => a.slug === target) ||
    articles.find((a) => a.slug.toLowerCase() === target.toLowerCase()) ||
    null
  )
}

export async function getJournalArticleBySlug(slug: string): Promise<JournalArticle | null> {
  return fetchJournalArticleBySlug(slug)
}

async function fetchPortfolioProjects(): Promise<PortfolioProject[]> {
  const supabase = db()
  let dbProjects: PortfolioProject[] = []
  const dbAllSlugs = new Set<string>()

  if (supabase) {
    try {
      const { data, error } = await supabase
        .from('portfolio_projects')
        .select('*')
        .order('sort_order', { ascending: true })
        .order('created_at', { ascending: false })

      if (!error && data) {
        data.forEach((row: any) => dbAllSlugs.add(row.slug))
        dbProjects = data.filter((row: any) => !row.draft).map(mapPortfolio)
      }
    } catch {
      // Transient Supabase error — fall back to local MDX projects
    }
  }

  // Fallback to local MDX files
  const localFiles = readLocalMdxDir('portfolio')
  const localProjects: PortfolioProject[] = localFiles
    .filter(({ data }) => !data.draft)
    .map(({ slug, data, content }) => ({
      id: slug,
      slug,
      title: data.title ?? slug,
      shortDescription: data.shortDescription ?? '',
      coverImage: data.coverImage || PLACEHOLDER,
      gallery: data.gallery ?? [],
      category: data.category ?? 'Software',
      technologies: data.technologies ?? [],
      status: data.status ?? 'Completed',
      client: data.client ?? null,
      role: data.role ?? null,
      githubUrl: data.githubUrl ?? null,
      liveUrl: data.liveUrl ?? null,
      caseStudyUrl: data.caseStudyUrl ?? `/portfolio/${slug}`,
      featured: !!data.featured,
      completionDate: data.completionDate ? String(data.completionDate) : null,
      fullDescription: content,
    }))

  const combined = [
    ...dbProjects,
    ...localProjects.filter((p) => !dbAllSlugs.has(p.slug)),
  ]

  return combined
}

export const getPortfolioProjects = unstable_cache(
  fetchPortfolioProjects,
  ['portfolio-projects'],
  { revalidate: 300, tags: ['portfolio'] }
)

async function fetchPortfolioProjectBySlug(slug: string): Promise<PortfolioProject | null> {
  const target = normalizeSlugParam(slug)
  const supabase = db()

  if (supabase) {
    try {
      let { data, error } = await supabase
        .from('portfolio_projects')
        .select('*')
        .eq('slug', target)
        .maybeSingle()

      if (!error && !data && target !== target.toLowerCase()) {
        const lowerRes = await supabase
          .from('portfolio_projects')
          .select('*')
          .eq('slug', target.toLowerCase())
          .maybeSingle()
        data = lowerRes.data
        error = lowerRes.error
      }

      if (!error && data && !data.draft) {
        return mapPortfolio(data)
      }
    } catch {
      // Transient Supabase error — fall back to cached projects list
    }
  }

  const projects = await getPortfolioProjects()
  return (
    projects.find((p) => p.slug === target) ||
    projects.find((p) => p.slug.toLowerCase() === target.toLowerCase()) ||
    null
  )
}

export async function getPortfolioProjectBySlug(slug: string): Promise<PortfolioProject | null> {
  return fetchPortfolioProjectBySlug(slug)
}

export async function getProjectItems(): Promise<ProjectItem[]> {
  const projects = await getPortfolioProjects()
  return projects.map((p) => ({
    id: p.slug,
    slug: p.slug,
    title: p.title,
    category: p.category,
    description: p.shortDescription,
    technologies: p.technologies,
    role: p.role || undefined,
    image: p.coverImage,
    status: p.status,
    featured: p.featured,
    links: {
      demo: p.liveUrl || undefined,
      caseStudy: p.caseStudyUrl || `/portfolio/${p.slug}`,
      github: p.githubUrl || undefined,
    },
  }))
}

async function fetchCommunityEntries(): Promise<CommunityEntry[]> {
  const supabase = db()
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from('community_entries')
        .select('*')
        .order('sort_order', { ascending: true })
        .order('created_at', { ascending: false })

      if (!error && data && data.length > 0) {
        return data.filter((row: any) => !row.draft).map(mapCommunity)
      }
    } catch {
      // Transient Supabase error — fall back to local MDX entries
    }
  }

  // Fallback to local MDX only when database has 0 records or is unreachable
  const localFiles = readLocalMdxDir('community')
  return localFiles
    .filter(({ data }) => !data.draft)
    .map(({ slug, data, content }) => ({
      id: slug,
      slug,
      organization: data.organization ?? slug,
      role: data.role ?? '',
      duration: data.duration ?? '',
      coverImage: data.coverImage || PLACEHOLDER,
      gallery: data.gallery ?? [],
      achievements: data.achievements ?? [],
      impactStats: data.impactStats ?? [],
      featured: !!data.featured,
      tags: data.tags ?? [],
      description: content || data.description || '',
    }))
}

export const getCommunityEntries = unstable_cache(
  fetchCommunityEntries,
  ['community-entries'],
  { revalidate: 300, tags: ['community'] }
)

async function fetchCommunityEntryBySlug(slug: string): Promise<CommunityEntry | null> {
  const target = normalizeSlugParam(slug)
  const supabase = db()
  if (supabase) {
    try {
      let { data, error } = await supabase
        .from('community_entries')
        .select('*')
        .eq('slug', target)
        .maybeSingle()

      if (!error && !data && target !== target.toLowerCase()) {
        const lowerRes = await supabase
          .from('community_entries')
          .select('*')
          .eq('slug', target.toLowerCase())
          .maybeSingle()
        data = lowerRes.data
        error = lowerRes.error
      }

      if (!error && data && !data.draft) {
        return mapCommunity(data)
      }
    } catch {
      // Transient Supabase error — fall back to cached entries list
    }
  }

  const entries = await getCommunityEntries()
  return (
    entries.find((e) => e.slug === target) ||
    entries.find((e) => e.slug.toLowerCase() === target.toLowerCase()) ||
    null
  )
}

export async function getCommunityEntryBySlug(slug: string): Promise<CommunityEntry | null> {
  return fetchCommunityEntryBySlug(slug)
}

async function fetchJourneyItems(): Promise<JourneyItem[]> {
  const supabase = db()
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from('journey_items')
        .select('*')
        .order('sort_order', { ascending: true })
        .order('created_at', { ascending: false })

      if (!error && data && data.length > 0) {
        return data.map((row) => ({
          id: row.id,
          title: row.title,
          organization: row.organization,
          role: row.role || undefined,
          date: row.date_label,
          description: stripHtmlToText(row.description),
          type: row.type,
          details: row.details ?? [],
          images: row.images ?? [],
        }))
      }
    } catch {
      // Transient Supabase error — fall back to lib/data.ts journeyTimeline
    }
  }

  // Fallback to lib/data.ts journeyTimeline
  return journeyTimeline.map((item) => ({
    id: String(item.id),
    title: item.title,
    organization: item.organization,
    role: item.role,
    date: item.date,
    description: item.description,
    type: item.type,
    details: item.details,
    images: item.images,
  }))
}

export const getJourneyItems = unstable_cache(
  fetchJourneyItems,
  ['journey-items'],
  { revalidate: 300, tags: ['portfolio', 'community', 'journey'] }
)

export async function getMemberships(): Promise<JourneyItem[]> {
  const all = await getJourneyItems()
  return all.filter((item) => item.type === 'membership')
}

async function fetchPortfolioStats(): Promise<PortfolioStat[]> {
  const supabase = db()
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from('portfolio_stats')
        .select('*')
        .order('sort_order', { ascending: true })

      if (!error && data && data.length > 0) {
        return data.map((row) => ({
          value: row.value,
          label: row.label,
          description: row.description ? stripHtmlToText(row.description) : undefined,
        }))
      }
    } catch {
      // Transient Supabase error — fall back to static portfolioStats
    }
  }

  return fallbackPortfolioStats
}

export const getPortfolioStats = unstable_cache(
  fetchPortfolioStats,
  ['portfolio-stats'],
  { revalidate: 300, tags: ['portfolio', 'stats'] }
)

async function fetchServices(): Promise<ServiceItem[]> {
  const supabase = db()
  let dbServices: ServiceItem[] = []
  const dbSlugs = new Set<string>()

  if (supabase) {
    try {
      const { data, error } = await supabase
        .from('services')
        .select('*')
        .order('sort_order', { ascending: true })

      if (!error && data && data.length > 0) {
        data.forEach((row: any) => {
          if (row.slug) dbSlugs.add(row.slug)
          if (row.title) dbSlugs.add(row.title.toLowerCase())
        })
        dbServices = data.map((row) => ({
          id: row.id || row.slug,
          title: row.title,
          description: stripHtmlToText(row.description),
          iconName: row.icon_name || 'Code',
          ctaText: row.cta_text || 'Learn more',
          ctaHref: row.cta_href || '/contact',
        }))
      }
    } catch {
      // Transient Supabase error — fall back to static services
    }
  }

  const fallbackMerged = fallbackServicesList.filter(
    (s) => !dbSlugs.has(s.id) && !dbSlugs.has(s.title.toLowerCase())
  )

  return [...dbServices, ...fallbackMerged]
}

export const getServices = unstable_cache(
  fetchServices,
  ['services'],
  { revalidate: 300, tags: ['portfolio', 'services'] }
)

async function fetchSkillGroups(): Promise<SkillGroup[]> {
  const supabase = db()
  if (supabase) {
    try {
      const [{ data: groups, error }, { data: skills }] = await Promise.all([
        supabase.from('skill_groups').select('*').order('sort_order', { ascending: true }),
        supabase.from('skills').select('*').order('sort_order', { ascending: true }),
      ])

      if (!error && groups && groups.length > 0) {
        return groups.map((group) => ({
          category: group.category,
          skills: (skills ?? [])
            .filter((s) => s.group_id === group.id)
            .map((s) => ({
              name: s.name,
              experienceLevel: s.experience_level || undefined,
              years: s.years || undefined,
              icon: s.icon || undefined,
              iconProvider: s.icon_provider || undefined,
              iconName: s.icon_name || undefined,
            })),
        }))
      }
    } catch {
      // Transient Supabase error — fall back to static skillGroups
    }
  }

  return fallbackSkillGroups
}

export const getSkillGroups = unstable_cache(
  fetchSkillGroups,
  ['skill-groups'],
  { revalidate: 300, tags: ['portfolio', 'skills'] }
)

async function fetchCertifications(): Promise<CertificationItem[]> {
  const supabase = db()
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from('certifications')
        .select('*')
        .order('sort_order', { ascending: true })

      if (!error && data && data.length > 0) {
        return data.map((row: any) => {
          const fallback = fallbackCertificationsList.find(
            (c) => c.id === row.slug || c.id === row.id || c.title?.toLowerCase() === row.title?.toLowerCase()
          )
          return {
            id: row.slug || row.id,
            title: row.title,
            provider: row.provider,
            date: row.date_label || row.date || '',
            credentialUrl: row.credential_url || fallback?.credentialUrl,
            credentialId: row.credential_id || fallback?.credentialId,
            description: (row.description || fallback?.description) ? stripHtmlToText(row.description || fallback?.description) : undefined,
            skills: row.skills || fallback?.skills,
            image: row.image_url || row.image || fallback?.image,
          }
        })
      }
    } catch {
      // Transient Supabase error — fall back to static certifications
    }
  }

  return fallbackCertificationsList
}

export const getCertifications = unstable_cache(
  fetchCertifications,
  ['certifications'],
  { revalidate: 300, tags: ['portfolio', 'certifications'] }
)

export type GalleryItem = {
  id: string
  title: string | null
  caption: string | null
  altText: string | null
  imageUrl: string
  cloudinaryPublicId: string | null
  width: number | null
  height: number | null
  category: string | null
  location: string | null
  eventDate: string | null
  externalLink: string | null
  videoUrl: string | null
  videoDuration: string | null
  featured: boolean
  sortOrder: number
  createdAt: string
  updatedAt: string
}

async function fetchStandaloneGalleryImages(): Promise<GalleryItem[]> {
  const supabase = db()

  if (supabase) {
    try {
      const { data, error } = await supabase
        .from('gallery_images')
        .select('*')
        .order('sort_order', { ascending: true })
        .order('created_at', { ascending: false })

      if (!error && data && data.length > 0) {
        return data.map((row: any) => ({
          id: row.id,
          title: row.title || null,
          caption: row.caption ? stripHtmlToText(row.caption) : null,
          altText: row.alt || row.title || null,
          imageUrl: getOptimizedImageUrl(row.image_url, { width: 1400, quality: 'auto' }),
          cloudinaryPublicId: row.cloudinary_public_id || null,
          width: row.width ? Number(row.width) : null,
          height: row.height ? Number(row.height) : null,
          category: row.category || 'General',
          location: row.location || null,
          eventDate: row.event_date || null,
          externalLink: row.external_link || null,
          videoUrl: row.video_url || null,
          videoDuration: row.video_duration || null,
          featured: !!row.featured,
          sortOrder: row.sort_order ?? 0,
          createdAt: row.created_at || new Date().toISOString(),
          updatedAt: row.updated_at || new Date().toISOString(),
        }))
      }
    } catch {
      // Supabase table or query failed, continue to fallback
    }
  }

  // Fallback to static gallery images when database has no images
  return (fallbackGalleryImages || []).map((img) => ({
    id: img.id,
    title: img.title || null,
    caption: img.caption || null,
    altText: img.altText || img.title || null,
    imageUrl: img.imageUrl,
    cloudinaryPublicId: null,
    width: img.width || null,
    height: img.height || null,
    category: img.category || 'General',
    location: img.location || null,
    eventDate: img.eventDate || null,
    externalLink: null,
    videoUrl: img.videoUrl || null,
    videoDuration: img.videoDuration || null,
    featured: !!img.featured,
    sortOrder: img.sortOrder ?? 0,
    createdAt: img.createdAt || new Date().toISOString(),
    updatedAt: img.updatedAt || new Date().toISOString(),
  }))
}

export const getStandaloneGalleryImages = unstable_cache(
  fetchStandaloneGalleryImages,
  ['gallery-images'],
  { revalidate: 300, tags: ['gallery', 'community'] }
)

export function isImageInCategory(
  categoryString: string | null | undefined,
  targetCategory: 'gallery' | 'volunteering'
): boolean {
  if (!categoryString) {
    return targetCategory === 'gallery'
  }
  const parts = categoryString
    .split(',')
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean)

  if (targetCategory === 'gallery') {
    if (parts.includes('gallery')) return true
    if (parts.includes('volunteering') || parts.includes('volunteer')) {
      return parts.includes('gallery')
    }
    // Legacy generic categories count as Gallery
    return true
  }

  if (targetCategory === 'volunteering') {
    return (
      parts.includes('volunteering') ||
      parts.includes('volunteer') ||
      parts.includes('community')
    )
  }

  return parts.includes(targetCategory)
}

export async function getAllMediaImages(): Promise<GalleryItem[]> {
  return getStandaloneGalleryImages()
}

export async function getGalleryImages(): Promise<GalleryItem[]> {
  const all = await getStandaloneGalleryImages()
  return all.filter((item) => isImageInCategory(item.category, 'gallery'))
}

export async function getVolunteeringImages(): Promise<GalleryItem[]> {
  const all = await getStandaloneGalleryImages()
  return all.filter((item) => isImageInCategory(item.category, 'volunteering'))
}

export type BrandPartner = {
  id: string
  name: string
  logoUrl: string
  websiteUrl: string | null
  sortOrder: number
}

async function fetchBrandPartners(): Promise<BrandPartner[]> {
  const supabase = db()
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from('brand_partners')
        .select('*')
        .order('sort_order', { ascending: true })
        .order('created_at', { ascending: false })

      if (!error && data && data.length > 0) {
        return data.map((row: any) => ({
          id: row.id,
          name: row.name,
          logoUrl: getOptimizedImageUrl(row.logo_url, { width: 400, quality: 'auto' }),
          websiteUrl: row.website_url || null,
          sortOrder: row.sort_order ?? 0,
        }))
      }
    } catch {
      // Table may not exist yet in schema cache, fallback seamlessly
    }
  }

  return fallbackBrandPartners.map((b, i) => ({
    id: b.id,
    name: b.name,
    logoUrl: getOptimizedImageUrl(b.logoUrl, { width: 400, quality: 'auto' }),
    websiteUrl: b.websiteUrl || null,
    sortOrder: i,
  }))
}

export const getBrandPartners = unstable_cache(
  fetchBrandPartners,
  ['brand-partners'],
  { revalidate: 300, tags: ['portfolio', 'brands'] }
)

async function fetchSiteSettings(): Promise<SiteSettings> {
  const supabase = db()
  if (!supabase) return defaultSettings
  let data: any = null
  try {
    const res = await supabase.from('site_settings').select('*').limit(1).maybeSingle()
    if (res.error || !res.data) return defaultSettings
    data = res.data
  } catch {
    return defaultSettings
  }

  return {
    siteName: data.site_name,
    authorName: data.author_name,
    tagline: data.tagline,
    heroTitle: data.hero_title,
    heroSubtitle: data.hero_subtitle,
    aboutParagraph: data.about_paragraph || defaultSettings.aboutParagraph,
    contactEmail: data.contact_email,
    location: '',
    availabilityStatus: data.availability_status,
    socialLinks: {
      github: data.social_github,
      linkedin: data.social_linkedin,
      twitter: data.social_twitter,
      behance: data.social_behance,
      whatsapp: data.social_whatsapp,
    },
    analytics: { googleAnalyticsId: data.google_analytics_id },
  }
}

export const getSiteSettings = unstable_cache(
  fetchSiteSettings,
  ['site-settings'],
  { revalidate: 300, tags: ['site-settings'] }
)
