'use server'

import { revalidatePath, revalidateTag } from 'next/cache'
import { requireAdmin } from '@/lib/supabase/admin'

async function revalidateWithAdminAuth(
  paths: string[],
  tags: string[] = []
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
    return { success: true }
  } catch (err) {
    console.error('Error during authenticated cache revalidation:', err)
    return { success: false, error: 'Failed to revalidate cache.' }
  }
}

export async function revalidateJournal(slug?: string, oldSlug?: string) {
  const paths = ['/', '/journal', '/admin/journal', '/feed.xml', '/sitemap.xml']
  if (slug) {
    paths.push(`/journal/${slug}`)
  }
  if (oldSlug && oldSlug !== slug) {
    paths.push(`/journal/${oldSlug}`)
  }
  return revalidateWithAdminAuth(paths, ['journal', 'search-index'])
}

export async function revalidatePortfolio(slug?: string) {
  const paths = [
    '/',
    '/portfolio',
    '/projects',
    '/certifications',
    '/experience',
    '/memberships',
    '/community',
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
  return revalidateWithAdminAuth(paths, [
    'portfolio',
    'journey',
    'stats',
    'services',
    'skills',
    'certifications',
    'brands',
    'search-index',
  ])
}

export async function revalidateCommunity(slug?: string, oldSlug?: string) {
  const paths = [
    '/',
    '/community',
    '/community/roadmap',
    '/community/gallery',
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
  return revalidateWithAdminAuth(paths, ['community', 'journey', 'search-index'])
}

export async function revalidateGallery() {
  return revalidateWithAdminAuth(
    [
      '/',
      '/gallery',
      '/community',
      '/community/gallery',
      '/admin/gallery',
      '/sitemap.xml',
    ],
    ['gallery', 'community', 'search-index']
  )
}

export async function revalidateSiteSettings() {
  return revalidateWithAdminAuth(
    ['/', '/about', '/contact', '/portfolio', '/community', '/journal', '/admin/settings'],
    ['site-settings', 'search-index']
  )
}
