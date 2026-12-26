'use client'

import { FormEvent, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { formatSlugSaveError, isValidUuid, sanitizeSlugInput, slugify } from '@/lib/utils/slug'
import ImageUpload from '@/components/admin/image-upload'
import MarkdownEditor from '@/components/admin/markdown-editor'
import { logAdminActivity } from '@/lib/admin-activity'
import { revalidatePortfolio } from '@/app/actions/revalidate'
import {
  Checkbox,
  Field,
  PrimaryButton,
  TextInput,
  TextSelect,
  TextTextarea,
} from '@/components/admin/field'
import type { Tables } from '@/lib/supabase/types'

const CATEGORIES = ['Software', 'Web', 'Design', 'Branding', 'Automation', 'Open Source']
const STATUSES = ['Completed', 'Active', 'Production', 'In Development']

type Props = { initial?: Tables<'portfolio_projects'> | null }

export default function PortfolioForm({ initial }: Props) {
  const router = useRouter()
  const [title, setTitle] = useState(initial?.title ?? '')
  const [slug, setSlug] = useState(initial?.slug ?? '')
  const [slugTouched, setSlugTouched] = useState(Boolean(initial?.slug))
  const [shortDescription, setShortDescription] = useState(initial?.short_description ?? '')
  const [coverImage, setCoverImage] = useState(initial?.cover_image ?? '')
  const [gallery, setGallery] = useState((initial?.gallery ?? []).join('\n'))
  const [category, setCategory] = useState(initial?.category ?? 'Software')
  const [technologies, setTechnologies] = useState((initial?.technologies ?? []).join(', '))
  const [status, setStatus] = useState(initial?.status ?? 'Completed')
  const [client, setClient] = useState(initial?.client ?? '')
  const [role, setRole] = useState(initial?.role ?? 'Lead Developer & Designer')
  const [githubUrl, setGithubUrl] = useState(initial?.github_url ?? '')
  const [liveUrl, setLiveUrl] = useState(initial?.live_url ?? '')
  const [caseStudyUrl, setCaseStudyUrl] = useState(initial?.case_study_url ?? '')
  const [featured, setFeatured] = useState(initial?.featured ?? false)
  const [draft, setDraft] = useState(initial?.draft ?? false)
  const [completionDate, setCompletionDate] = useState(initial?.completion_date ?? '')
  const [fullDescription, setFullDescription] = useState(initial?.full_description ?? '')
  const [sortOrder, setSortOrder] = useState(String(initial?.sort_order ?? 0))
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setSaving(true)
    setError('')
    const supabase = createClient()
    const targetSlug = slugify(slug) || slugify(title)
    if (!targetSlug) {
      setError('Please enter a valid custom slug.')
      setSaving(false)
      return
    }
    if (targetSlug === 'new') {
      setError('"new" is a reserved page path. Please choose a different custom slug.')
      setSaving(false)
      return
    }
    // Keep internal case study links in sync when the slug is renamed
    const normalizedCaseStudyUrl =
      initial?.slug &&
      targetSlug !== initial.slug &&
      caseStudyUrl.trim() === `/portfolio/${initial.slug}`
        ? `/portfolio/${targetSlug}`
        : caseStudyUrl || null
    const payload = {
      title,
      slug: targetSlug,
      short_description: shortDescription,
      cover_image: coverImage || null,
      gallery: gallery
        .split('\n')
        .map((u) => u.trim())
        .filter(Boolean),
      category,
      technologies: technologies
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      status,
      client: client || null,
      role: role || null,
      github_url: githubUrl || null,
      live_url: liveUrl || null,
      case_study_url: normalizedCaseStudyUrl,
      featured,
      draft,
      completion_date: completionDate || null,
      full_description: fullDescription,
      sort_order: Number(sortOrder) || 0,
    }

    try {
      const initialId = initial?.id
      let res
      if (isValidUuid(initialId)) {
        res = await supabase.from('portfolio_projects').update(payload).eq('id', initialId).select('id')
      } else if (initial?.slug) {
        res = await supabase.from('portfolio_projects').update(payload).eq('slug', initial.slug).select('id')
        if (!res.error && (!res.data || res.data.length === 0)) {
          res = await supabase.from('portfolio_projects').upsert(payload, { onConflict: 'slug' }).select('id')
        }
      } else {
        res = await supabase.from('portfolio_projects').insert(payload).select('id')
      }

      if (res.error) {
        setError(formatSlugSaveError(res.error.message, res.error.code))
        return
      }

      if (!res.data || res.data.length === 0) {
        setError('Update was not saved (no matching record or admin session expired). Please refresh and sign in again.')
        return
      }

      const reval = await revalidatePortfolio(targetSlug, initial?.slug)
      if (!reval.success) {
        setError(`Saved to database, but live site refresh failed: ${reval.error || 'Please sign in again.'}`)
        return
      }
      await logAdminActivity(initial ? 'Updated Project' : 'Created Project', 'portfolio_projects', initial?.id || targetSlug, `Title: ${title}`)

      router.push('/admin/portfolio')
      router.refresh()
    } catch (err: any) {
      setError(err?.message || 'Failed to save project.')
    } finally {
      setSaving(false)
    }
  }

  async function onDelete() {
    if (!initial || !confirm('Delete this project?')) return
    setSaving(true)
    try {
      const supabase = createClient()
      let delRes
      if (initial.id) {
        delRes = await supabase.from('portfolio_projects').delete().eq('id', initial.id)
      } else if (initial.slug) {
        delRes = await supabase.from('portfolio_projects').delete().eq('slug', initial.slug)
      }
      if (delRes?.error) {
        setError(delRes.error.message || 'Failed to delete project.')
        return
      }
      await revalidatePortfolio(initial.slug)
      await logAdminActivity('Deleted Project', 'portfolio_projects', initial.id || initial.slug, `Title: ${title}`)
      router.push('/admin/portfolio')
      router.refresh()
    } catch (err: any) {
      setError(err?.message || 'Failed to delete project.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      {/* Sticky Action Buttons at Top Right */}
      <div className="sticky top-14 md:top-16 z-20 flex justify-end">
        <div className="flex items-center gap-3">
          {initial && (
            <button
              type="button"
              onClick={onDelete}
              disabled={saving}
              className="px-3 py-1.5 text-xs font-semibold rounded-2xl border border-red-500/30 bg-red-500/10 text-red-500 hover:bg-red-500/20 disabled:opacity-50 transition-colors cursor-pointer shadow-2xs"
            >
              Delete
            </button>
          )}
          <PrimaryButton type="submit" disabled={saving}>
            {saving ? 'Saving…' : initial ? 'Update Project' : 'Publish Project'}
          </PrimaryButton>
        </div>
      </div>
      <Field label="Title">
        <TextInput
          required
          value={title}
          onChange={(e) => {
            setTitle(e.target.value)
            if (!initial && !slugTouched) setSlug(slugify(e.target.value))
          }}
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
          URL: /portfolio/{slugify(slug) || slugify(title) || 'custom-url-slug'}
        </p>
      </Field>
      <Field label="Short description">
        <TextTextarea value={shortDescription} onChange={(e) => setShortDescription(e.target.value)} />
      </Field>
      <ImageUpload label="Cover image" value={coverImage} onChange={setCoverImage} folder="portfolio" />
      <div className="space-y-2">
        <Field label="Gallery URLs (one per line)">
          <TextTextarea value={gallery} onChange={(e) => setGallery(e.target.value)} />
        </Field>
        <ImageUpload
          label="Add Image to Gallery"
          value=""
          onChange={(newUrl) => {
            if (newUrl) {
              setGallery((prev) => (prev ? `${prev}\n${newUrl}` : newUrl))
            }
          }}
          folder="portfolio"
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Category">
          <TextSelect value={category} onChange={(e) => setCategory(e.target.value)}>
            {CATEGORIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </TextSelect>
        </Field>
        <Field label="Status">
          <TextSelect value={status} onChange={(e) => setStatus(e.target.value)}>
            {STATUSES.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </TextSelect>
        </Field>
      </div>
      <Field label="Technologies (comma separated)">
        <TextInput value={technologies} onChange={(e) => setTechnologies(e.target.value)} />
      </Field>
      <Field label="Client">
        <TextInput value={client} onChange={(e) => setClient(e.target.value)} />
      </Field>
      <Field label="Role">
        <TextInput value={role} onChange={(e) => setRole(e.target.value)} />
      </Field>
      <Field label="GitHub URL">
        <TextInput value={githubUrl} onChange={(e) => setGithubUrl(e.target.value)} />
      </Field>
      <Field label="Live URL">
        <TextInput value={liveUrl} onChange={(e) => setLiveUrl(e.target.value)} />
      </Field>
      <Field label="Case study URL">
        <TextInput value={caseStudyUrl} onChange={(e) => setCaseStudyUrl(e.target.value)} />
      </Field>
      <Field label="Completion date">
        <TextInput type="date" value={completionDate || ''} onChange={(e) => setCompletionDate(e.target.value)} />
      </Field>
      <Field label="Sort order">
        <TextInput type="number" value={sortOrder} onChange={(e) => setSortOrder(e.target.value)} />
      </Field>
      <Field label="Full description">
        <MarkdownEditor
          value={fullDescription}
          onChange={setFullDescription}
          height={420}
          placeholder="Write the full case study…"
          folder="portfolio"
        />
      </Field>
      <div className="flex gap-4">
        <Checkbox label="Featured" checked={featured} onChange={setFeatured} />
        <Checkbox label="Draft" checked={draft} onChange={setDraft} />
      </div>
      {error ? <p className="text-sm text-red-400">{error}</p> : null}
    </form>
  )
}
