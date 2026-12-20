'use client'

import { Suspense, useEffect, useState } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { ArrowLeft, Eye, X } from 'lucide-react'
import ArticlePresentation, {
  type ArticlePresentationData,
} from '@/components/journal/article-presentation'

interface StoredPreviewPayload extends ArticlePresentationData {
  draft?: boolean
  updatedAt?: number
}

const PREVIEW_KEY_PREFIX = 'nestor_article_preview:'

function PreviewContent() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const rawKey = searchParams.get('key') || ''
  const key = rawKey.startsWith(PREVIEW_KEY_PREFIX) ? rawKey : ''

  const [article, setArticle] = useState<StoredPreviewPayload | null>(null)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    if (!key) {
      setLoaded(true)
      return
    }

    const loadFromStorage = () => {
      try {
        const raw = localStorage.getItem(key)
        if (raw) {
          setArticle(JSON.parse(raw) as StoredPreviewPayload)
        }
      } catch {
        // ignore parse errors
      } finally {
        setLoaded(true)
      }
    }

    loadFromStorage()

    const onStorage = (e: StorageEvent) => {
      if (e.key === key && e.newValue) {
        try {
          setArticle(JSON.parse(e.newValue) as StoredPreviewPayload)
        } catch {
          // ignore
        }
      }
    }

    window.addEventListener('storage', onStorage)
    window.addEventListener('focus', loadFromStorage)
    return () => {
      window.removeEventListener('storage', onStorage)
      window.removeEventListener('focus', loadFromStorage)
    }
  }, [key])

  const handleClose = () => {
    if (window.opener && !window.opener.closed) {
      window.close()
      return
    }
    if (window.history.length > 1) {
      router.back()
    } else {
      router.push('/admin/journal')
    }
  }

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      {/* Sticky Admin Preview Bar */}
      <div className="sticky top-0 z-50 border-b border-border bg-card/95 backdrop-blur px-4 md:px-8 py-3">
        <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-xs">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-2xl bg-[#0056D2]/10 text-[#0056D2] border border-[#0056D2]/25 font-mono font-bold uppercase tracking-wider">
              <Eye className="w-3.5 h-3.5" />
              <span>Article Preview</span>
            </span>
            <span className="text-muted-foreground hidden sm:inline">
              Live unsaved preview — only visible to you
            </span>
            {article?.draft && (
              <span className="px-2 py-0.5 rounded-2xl bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/25 font-mono font-semibold text-[11px]">
                Draft
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={handleClose}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-2xl border border-border bg-background hover:bg-secondary text-xs font-semibold text-foreground cursor-pointer transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Editor</span>
            <X className="w-3.5 h-3.5 ml-0.5 opacity-60" />
          </button>
        </div>
      </div>

      {/* Public Article Layout Container */}
      <main className="flex-1 pt-0 pb-16 md:pb-24">
        {!loaded ? (
          <div className="max-w-4xl mx-auto mt-10 px-4">
            <div className="rounded-2xl border border-border bg-card p-10 text-center text-sm text-muted-foreground">
              Loading preview…
            </div>
          </div>
        ) : !article ? (
          <div className="max-w-4xl mx-auto mt-10 px-4">
            <div className="rounded-2xl border border-border bg-card p-10 text-center space-y-4">
              <p className="text-base font-semibold text-foreground">
                No preview data found
              </p>
              <p className="text-sm text-muted-foreground">
                Return to the article editor and click <strong>Preview</strong> to view your unsaved changes.
              </p>
              <button
                type="button"
                onClick={handleClose}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-[#0056D2] text-white text-xs font-bold hover:bg-[#0044a8] cursor-pointer transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Return to Editor</span>
              </button>
            </div>
          </div>
        ) : (
          <ArticlePresentation article={article} />
        )}
      </main>
    </div>
  )
}

export default function JournalPreviewPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-background flex items-center justify-center text-sm text-muted-foreground">
          Loading preview…
        </div>
      }
    >
      <PreviewContent />
    </Suspense>
  )
}
