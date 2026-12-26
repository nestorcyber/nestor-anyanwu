'use client'

import { FormEvent, useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Clock, Eye } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { formatSlugSaveError, isValidUuid, sanitizeSlugInput, slugify } from '@/lib/utils/slug'
import { stripHtmlToText } from '@/lib/utils'
import { calculateReadingTime } from '@/lib/content/reading-time'
import ImageUpload from '@/components/admin/image-upload'
import MarkdownEditor from '@/components/admin/markdown-editor'
import { logAdminActivity } from '@/lib/admin-activity'
import { revalidateJournal } from '@/app/actions/revalidate'
import {
  Checkbox,
  Field,
  PrimaryButton,
  TextInput,
  TextSelect,
  TextTextarea,
} from '@/components/admin/field'
import type { Tables } from '@/lib/supabase/types'

const CATEGORIES = [
  'Technology',
  'Leadership',
  'Community',
  'AI & Data Privacy',
  'Design & Engineering',
]

type Props = { initial?: Tables<'journal_articles'> | null }

export default function JournalForm({ initial }: Props) {
  const router = useRouter()
  const [title, setTitle] = useState(initial?.title ?? '')
  const [slug, setSlug] = useState(initial?.slug ?? '')
  const [slugTouched, setSlugTouched] = useState(Boolean(initial?.slug))
  const [excerpt, setExcerpt] = useState(initial?.excerpt ?? '')
  const [coverImage, setCoverImage] = useState(initial?.cover_image ?? '')
  const [category, setCategory] = useState(initial?.category ?? 'Technology')
  const [tags, setTags] = useState((initial?.tags ?? []).join(', '))
  const [featured, setFeatured] = useState(initial?.featured ?? false)
  const [pinned, setPinned] = useState(initial?.pinned ?? false)
  const [draft, setDraft] = useState(initial?.draft ?? false)
  const [publishedDate, setPublishedDate] = useState(initial?.published_date ?? '')
  const [scheduledAt, setScheduledAt] = useState(initial?.scheduled_at ? new Date(initial.scheduled_at).toISOString().slice(0, 16) : '')
  const [author, setAuthor] = useState(initial?.author ?? 'Nestor Anyanwu')
  const [seoTitle, setSeoTitle] = useState(initial?.seo_title ?? '')
  const [seoDescription, setSeoDescription] = useState(initial?.seo_description ?? '')
  const [content, setContent] = useState(initial?.content ?? '')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const readingTime = useMemo(() => calculateReadingTime(content), [content])

  const previewStorageKey = useMemo(
    () => `nestor_article_preview:${initial?.id || initial?.slug || 'new'}`,
    [initial?.id, initial?.slug]
  )

  const buildPreviewPayload = () => ({
    title: title || 'Untitled Article',
    excerpt: excerpt || '',
    coverImage: coverImage || null,
    category,
    tags: tags
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean),
    publishedDate: publishedDate || new Date().toISOString().split('T')[0],
    author: author || 'Nestor Anyanwu',
    content,
    draft,
    updatedAt: Date.now(),
  })

  // Keep open preview tab updated live whenever the user edits in the dashboard
  useEffect(() => {
    try {
      if (localStorage.getItem(previewStorageKey) !== null) {
        localStorage.setItem(previewStorageKey, JSON.stringify(buildPreviewPayload()))
      }
    } catch {
      // ignore storage errors
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [title, excerpt, coverImage, category, tags, publishedDate, author, content, draft, previewStorageKey])

  function onPreview() {
    try {
      localStorage.setItem(previewStorageKey, JSON.stringify(buildPreviewPayload()))
    } catch {
      // ignore storage errors
    }
    const url = `/admin/journal/preview?key=${encodeURIComponent(previewStorageKey)}`
    window.open(url, 'nestor_article_preview', 'noopener')
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setSaving(true)
    setError('')
    const supabase = createClient()
    const targetSlug = slugify(slug) || slugify(title)
    const reservedJournalSlugs = new Set(['new', 'preview'])
    if (!targetSlug) {
      setError('Please enter a valid custom slug.')
      setSaving(false)
      return
    }
    if (reservedJournalSlugs.has(targetSlug)) {
      setError(`"${targetSlug}" is a reserved page path. Please choose a different custom slug.`)
      setSaving(false)
      return
    }
    const plainExcerpt = excerpt
      ? stripHtmlToText(excerpt)
      : (() => {
          const text = stripHtmlToText(content)
          return text ? (text.length > 160 ? text.slice(0, 160).trim() + '…' : text) : ''
        })()
    const payload = {
      title,
      slug: targetSlug,
      excerpt: plainExcerpt,
      cover_image: coverImage || null,
      category,
      tags: tags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      featured,
      pinned,
      draft,
      scheduled_at: scheduledAt ? new Date(scheduledAt).toISOString() : null,
      published_date: publishedDate || new Date().toISOString().split('T')[0],
      author,
      seo_title: seoTitle || title,
      seo_description: stripHtmlToText(seoDescription) || plainExcerpt,
      content,
    }

    type JournalSavePayload = Omit<typeof payload, 'scheduled_at'> & {
      scheduled_at?: string | null
    }

    try {
      const saveArticle = async (body: JournalSavePayload) => {
        const initialId = initial?.id
        if (isValidUuid(initialId)) {
          const updated = await supabase
            .from('journal_articles')
            .update(body)
            .eq('id', initialId)
            .select('id')
          return updated
        }
        if (initial?.slug) {
          const updated = await supabase
            .from('journal_articles')
            .update(body)
            .eq('slug', initial.slug)
            .select('id')
          if (!updated.error && (!updated.data || updated.data.length === 0)) {
            return supabase
              .from('journal_articles')
              .upsert(body, { onConflict: 'slug' })
              .select('id')
          }
          return updated
        }
        return supabase.from('journal_articles').insert(body).select('id')
      }

      let res = await saveArticle(payload)

      if (res.error && res.error.message.includes('scheduled_at')) {
        const { scheduled_at: _omitScheduledAt, ...fallbackPayload } = payload
        res = await saveArticle(fallbackPayload)
      }

      if (res.error) {
        setError(formatSlugSaveError(res.error.message, res.error.code))
        return
      }

      if (!res.data || res.data.length === 0) {
        setError('Update was not saved (no matching record or admin session expired). Please refresh and sign in again.')
        return
      }

      const reval = await revalidateJournal(targetSlug, initial?.slug)
      if (!reval.success) {
        setError(`Saved to database, but live site refresh failed: ${reval.error || 'Please sign in again.'}`)
        return
      }
      await logAdminActivity(initial ? 'Updated Post' : 'Created Post', 'journal_articles', initial?.id || targetSlug, `Title: ${title}`)

      router.push('/admin/journal')
      router.refresh()
    } catch (err: any) {
      setError(err?.message || 'Failed to save article.')
    } finally {
      setSaving(false)
    }
  }

  async function onDelete() {
    if (!initial || !confirm('Delete this article?')) return
    setSaving(true)
    try {
      const supabase = createClient()
      let delRes
      if (initial.id) {
        delRes = await supabase.from('journal_articles').delete().eq('id', initial.id)
      } else if (initial.slug) {
        delRes = await supabase.from('journal_articles').delete().eq('slug', initial.slug)
      }
      if (delRes?.error) {
        setError(delRes.error.message || 'Failed to delete article.')
        return
      }
      await revalidateJournal(initial.slug)
      await logAdminActivity('Deleted Post', 'journal_articles', initial.id || initial.slug, `Title: ${title}`)
      router.push('/admin/journal')
      router.refresh()
    } catch (err: any) {
      setError(err?.message || 'Failed to delete article.')
    } finally {
      setSaving(false)
    }
  }

  async function onDuplicate() {
    setSaving(true)
    setError('')
    try {
      const supabase = createClient()
      const baseSlug = slugify(slug) || slugify(title) || 'article'
      const copySlug = `${baseSlug}-copy-${Date.now().toString(36)}`
      const copyTitle = `${title} (Copy)`
      const plainExcerpt = excerpt
        ? stripHtmlToText(excerpt)
        : (() => {
            const text = stripHtmlToText(content)
            return text ? (text.length > 160 ? text.slice(0, 160).trim() + '…' : text) : ''
          })()
      const payload = {
        title: copyTitle,
        slug: copySlug,
        excerpt: plainExcerpt,
        cover_image: coverImage || null,
        category,
        tags: tags
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
        featured: false,
        pinned: false,
        draft: true,
        published_date: publishedDate || new Date().toISOString().split('T')[0],
        author,
        seo_title: seoTitle ? `${seoTitle} (Copy)` : copyTitle,
        seo_description: stripHtmlToText(seoDescription) || plainExcerpt,
        content,
      }

      const { data: inserted, error: insertError } = await supabase
        .from('journal_articles')
        .insert(payload)
        .select('id, slug')
        .single()

      if (insertError) {
        setError(insertError.message || 'Failed to duplicate article.')
        return
      }

      await revalidateJournal(copySlug)
      await logAdminActivity('Duplicated Post', 'journal_articles', inserted?.id || copySlug, `Copied from: ${initial?.slug || slug}`)
      router.push(inserted?.id ? `/admin/journal/${inserted.id}` : '/admin/journal')
      router.refresh()
    } catch (err: any) {
      setError(err?.message || 'Failed to duplicate article.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      {/* Sticky Action Buttons at Top Right (No full bar) */}
      <div className="sticky top-14 md:top-16 z-20 flex justify-end">
        <div className="flex items-center gap-3">
          {initial && (
            <button
              type="button"
              onClick={onDuplicate}
              className="px-3 py-1.5 text-xs font-semibold rounded-2xl border border-border bg-card hover:bg-secondary text-foreground transition-colors cursor-pointer shadow-2xs"
            >
              Duplicate
            </button>
          )}
          {initial && (
            <button
              type="button"
              onClick={onDelete}
              className="px-3 py-1.5 text-xs font-semibold rounded-2xl border border-red-500/30 bg-red-500/10 text-red-500 hover:bg-red-500/20 transition-colors cursor-pointer shadow-2xs"
            >
              Delete
            </button>
          )}
          <button
            type="button"
            onClick={onPreview}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-2xl border border-[#0056D2]/40 bg-[#0056D2]/10 text-[#0056D2] hover:bg-[#0056D2]/20 transition-colors cursor-pointer shadow-2xs"
            title="Preview article with unsaved changes in a new tab"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Preview</span>
          </button>
          <PrimaryButton type="submit" disabled={saving}>
            {saving ? 'Saving…' : initial ? 'Update Article' : 'Publish Article'}
          </PrimaryButton>
        </div>
      </div>

      {/* Two-Column Editorial Content Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column (Col 1-8): Main Content & Editor */}
        <div className="lg:col-span-8 space-y-6">
          <div className="bg-card border border-border/80 rounded-2xl p-5 sm:p-6 shadow-2xs space-y-5">
            <Field label="Title">
              <TextInput
                required
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value)
                  if (!initial && !slugTouched) setSlug(slugify(e.target.value))
                }}
                placeholder="Enter post title…"
              />
            </Field>

            <Field label="Slug">
              <TextInput
                required
                value={slug}
                onChange={(e) => {
                  setSlugTouched(true)
                  setSlug(sanitizeSlugInput(e.target.value))
                }}
                onBlur={() => setSlug((prev) => slugify(prev) || slugify(title))}
                placeholder="custom-url-slug"
              />
              <p className="text-[11px] font-mono text-muted-foreground mt-1">
                URL: /journal/{slugify(slug) || slugify(title) || 'custom-url-slug'}
              </p>
            </Field>

            <Field label="Excerpt">
              <TextTextarea
                value={excerpt}
                onChange={(e) => setExcerpt(e.target.value)}
                placeholder="Brief summary of the article…"
              />
            </Field>

            <Field label="Article Content (Full Page Editor)">
              <MarkdownEditor
                value={content}
                onChange={setContent}
                height={580}
                placeholder="Write the full article using Markdown or rich text controls…"
                folder="journal"
              />
            </Field>
          </div>
        </div>

        {/* Right Column (Col 9-12): Publishing, Media, Category, & SEO */}
        <div className="lg:col-span-4 space-y-6">
          {/* Cover Media Panel */}
          <div className="bg-card border border-border/80 rounded-2xl p-5 shadow-2xs space-y-4">
            <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-muted-foreground">Featured Cover Image</h3>
            <ImageUpload label="Cover Image" value={coverImage} onChange={setCoverImage} folder="journal" />
          </div>

          {/* Publishing Settings */}
          <div className="bg-card border border-border/80 rounded-2xl p-5 shadow-2xs space-y-4">
            <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-muted-foreground">Publishing & Taxonomy</h3>
            
            <Field label="Category">
              <TextSelect value={category} onChange={(e) => setCategory(e.target.value)}>
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </TextSelect>
            </Field>

            <Field label="Tags (comma-separated)">
              <TextInput value={tags} onChange={(e) => setTags(e.target.value)} placeholder="tech, ai, tutorial" />
            </Field>

            <Field label="Published Date">
              <TextInput type="date" value={publishedDate || ''} onChange={(e) => setPublishedDate(e.target.value)} />
            </Field>

            <Field label="Schedule Publication (Optional)">
              <TextInput type="datetime-local" value={scheduledAt} onChange={(e) => setScheduledAt(e.target.value)} />
            </Field>

            <Field label="Author">
              <TextInput value={author} onChange={(e) => setAuthor(e.target.value)} />
            </Field>

            {/* Automatic Reading Time (Computed live from article content at 200 WPM) */}
            <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-2xl border border-border/70 bg-background text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1.5 font-mono font-semibold">
                <Clock className="w-3.5 h-3.5 text-[#0056D2]" />
                <span>Est. Reading Time</span>
              </span>
              <span className="font-mono font-bold text-foreground">
                {readingTime.label} ({readingTime.wordCount.toLocaleString()} words)
              </span>
            </div>

            <div className="space-y-2 pt-2 border-t border-border/70">
              <Checkbox label="Featured Post" checked={featured} onChange={setFeatured} />
              <Checkbox label="Pinned to Top" checked={pinned} onChange={setPinned} />
              <Checkbox label="Save as Draft (Hidden Publicly)" checked={draft} onChange={setDraft} />
            </div>
          </div>

          {/* SEO Metadata */}
          <div className="bg-card border border-border/80 rounded-2xl p-5 shadow-2xs space-y-4">
            <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-muted-foreground">Search Engine Optimization</h3>
            
            <Field label="SEO Title (Fallback: Post Title)">
              <TextInput value={seoTitle} onChange={(e) => setSeoTitle(e.target.value)} placeholder={title || 'SEO Title'} />
            </Field>

            <Field label="Meta Description (Fallback: Post Excerpt)">
              <TextTextarea value={seoDescription} onChange={(e) => setSeoDescription(e.target.value)} placeholder={excerpt || 'Meta Description'} />
            </Field>
          </div>

          {error ? <p className="text-sm text-red-500 font-medium">{error}</p> : null}
        </div>
      </div>
    </form>
  )
}
