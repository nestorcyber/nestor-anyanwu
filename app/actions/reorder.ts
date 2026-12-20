'use server'

import { z } from 'zod'
import { requireAdmin } from '@/lib/supabase/admin'
import { revalidatePortfolio, revalidateCommunity, revalidateGallery } from '@/app/actions/revalidate'

const REORDERABLE_TABLES = new Set([
  'portfolio_projects',
  'community_entries',
  'journey_items',
  'brand_partners',
  'services',
  'portfolio_stats',
  'certifications',
  'gallery_images',
  'journal_articles',
  'skill_groups',
  'skills',
])

const reorderPayloadSchema = z
  .array(
    z.object({
      id: z.string().uuid(),
      sort_order: z.number().int().min(0),
    })
  )
  .min(1)
  .max(500)

export async function updateItemsSortOrder(
  table: string,
  orderedItems: { id: string; sort_order: number }[]
) {
  try {
    const auth = await requireAdmin()
    if (!auth.ok) {
      return { success: false, error: 'Unauthorized: Admin authentication required.' }
    }

    if (!REORDERABLE_TABLES.has(table)) {
      return { success: false, error: 'Invalid table specified for reordering.' }
    }

    const parsed = reorderPayloadSchema.safeParse(orderedItems)
    if (!parsed.success) {
      return { success: false, error: 'Invalid sort order payload.' }
    }

    const updatePromises = parsed.data.map((item) =>
      (auth.supabase as any).from(table).update({ sort_order: item.sort_order }).eq('id', item.id)
    )
    const results = await Promise.all(updatePromises)
    const firstFailure = results.find((res: { error?: { message: string } | null }) => res?.error)
    if (firstFailure?.error) {
      console.error(`Sort order update failed in ${table}:`, firstFailure.error.message)
      return { success: false, error: 'Sort order update failed.' }
    }

    await revalidatePortfolio()
    await revalidateCommunity()
    await revalidateGallery()

    return { success: true }
  } catch (error: unknown) {
    console.error(`Failed to update sort order in ${table}:`, error)
    return { success: false, error: 'Unable to update sort order.' }
  }
}
