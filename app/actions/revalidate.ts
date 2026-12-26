'use server'

import { revalidatePath, revalidateTag } from 'next/cache'
import { requireAdmin } from '@/lib/supabase/admin'

async function revalidateWithAdminAuth(
  paths: string[],
  tags: string[] = [],
  pagePatterns: string[] = []
): Promise<{ success: boolean; error?: string }> {
  try {
    const auth = await requireAdmin()
    if (!auth.ok) {
      return { success: false, error: 'Unauthorized: Admin authentication required.' }
    }

    for (const tag of tags) {
      revalidateTag(tag)
    }
    for (const path of paths) {
      revalidatePath(path)
    }
    for (const pattern of pagePatterns) {
      revalidatePath(pattern, 'page')
    }
    return { success: true }
  } catch (err) {
    console.error('Error during authenticated cache revalidation:', err)
    return { success: false, error: 'Failed to revalidate cache.' }
  }
}

export async function revalidateJournal(slug?: string, oldSlug?: string) {
  const paths = ['/', '/journal', '/search', '/admin', '/admin/journal', '/feed.xml', '/sitemap.xml']
  if (slug) {
    paths.push(`/journal/${slug}`)
  }
  if (oldSlug && oldSlug !== slug) {
    paths.push(`/journal/${oldSlug}`)
  }
  return revalidateWithAdminAuth(paths, ['journal', 'search-index'], ['/journal/[slug]'])
}

export async function revalidatePortfolio(slug?: string, oldSlug?: string) {
  const paths = [
    '/',
    '/portfolio',
    '/projects',
    '/certifications',
    '/experience',
    '/memberships',
    '/community',
    '/search',
    '/admin',
    '/admin/portfolio',
    '/admin/certifications',
    '/admin/journey',
    '/admin/memberships',
    '/admin/services',
    '/admin/stats',
    '/admin/skills',
    '/admin/brands',
    '/sitemap.xml',
  ]
  if (slug) {
    paths.push(`/portfolio/${slug}`)
  }
  if (oldSlug && oldSlug !== slug) {
    paths.push(`/portfolio/${oldSlug}`)
  }
  return revalidateWithAdminAuth(
    paths,
    [
      'portfolio',
      'journey',
      'stats',
      'services',
      'skills',
      'certifications',
      'brands',
      'search-index',
    ],
    ['/portfolio/[slug]']
  )
}

export async function revalidateCommunity(slug?: string, oldSlug?: string) {
  const paths = [
    '/',
    '/community',
    '/community/roadmap',
    '/community/gallery',
    '/experience',
    '/search',
    '/admin',
    '/admin/community',
    '/admin/journey',
    '/sitemap.xml',
  ]
  if (slug) {
    paths.push(`/community/${slug}`)
  }
  if (oldSlug && oldSlug !== slug) {
    paths.push(`/community/${oldSlug}`)
  }
  return revalidateWithAdminAuth(
    paths,
    ['community', 'journey', 'search-index'],
    ['/community/[slug]']
  )
}

export async function revalidateGallery() {
  return revalidateWithAdminAuth(
    [
      '/',
      '/gallery',
      '/community',
      '/community/gallery',
      '/admin',
      '/admin/gallery',
      '/sitemap.xml',
    ],
    ['gallery', 'community', 'search-index']
  )
}

export async function revalidateSiteSettings() {
  return revalidateWithAdminAuth(
    ['/', '/about', '/contact', '/portfolio', '/community', '/journal', '/admin', '/admin/settings'],
    ['site-settings', 'search-index']
  )
}
