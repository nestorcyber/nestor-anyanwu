'use client'

import { useRef, useState } from 'react'
import {
  AlignLeft,
  AlignCenter,
  AlignRight,
  Trash2,
  RefreshCw,
  X,
  Image as ImageIcon,
} from 'lucide-react'
import type { ImageAlign } from '@/lib/editor/rich-text-engine'

interface EditorImageInspectorProps {
  figure: HTMLElement
  onUploadFile: (file: File) => Promise<string>
  onMutate: () => void
  onRemove: () => void
  onClose: () => void
}

export default function EditorImageInspector({
  figure,
  onUploadFile,
  onMutate,
  onRemove,
  onClose,
}: EditorImageInspectorProps) {
  const img = figure.querySelector('img')
  const existingFigcaption = figure.querySelector('figcaption')

  const [align, setAlign] = useState<ImageAlign>(() => {
    const a = figure.getAttribute('data-align')
    return a === 'left' || a === 'right' ? a : 'center'
  })
  const [width, setWidth] = useState<number>(() => {
    const w = parseInt(figure.getAttribute('data-width') || '100', 10)
    return Number.isNaN(w) ? 100 : Math.max(25, Math.min(100, w))
  })
  const [caption, setCaption] = useState<string>(
    () => existingFigcaption?.textContent?.trim() || ''
  )
  const [alt, setAlt] = useState<string>(() => img?.getAttribute('alt') || '')
  const [isReplacing, setIsReplacing] = useState(false)

  const replaceInputRef = useRef<HTMLInputElement>(null)

  const updateAlign = (nextAlign: ImageAlign) => {
    setAlign(nextAlign)
    figure.setAttribute('data-align', nextAlign)
    figure.className = `article-figure article-figure-${nextAlign} editor-selected-figure`
    onMutate()
  }

  const updateWidth = (nextWidth: number) => {
    const clamped = Math.max(25, Math.min(100, nextWidth))
    setWidth(clamped)
    figure.setAttribute('data-width', String(clamped))
    figure.style.width = `${clamped}%`
    figure.style.maxWidth = '100%'
    onMutate()
  }

  const updateCaption = (nextCaption: string) => {
    setCaption(nextCaption)
    const trimmed = nextCaption.trim()
    let capEl = figure.querySelector('figcaption')
    if (trimmed) {
      if (!capEl) {
        capEl = document.createElement('figcaption')
        capEl.className = 'article-figcaption'
        figure.appendChild(capEl)
      }
      capEl.textContent = nextCaption
    } else if (capEl) {
      capEl.remove()
    }
    onMutate()
  }

  const updateAlt = (nextAlt: string) => {
    setAlt(nextAlt)
    if (img) {
      img.setAttribute('alt', nextAlt)
    }
    onMutate()
  }

  const handleReplace = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setIsReplacing(true)
    try {
      const url = await onUploadFile(file)
      if (url && img) {
        img.setAttribute('src', url)
        onMutate()
      }
    } finally {
      setIsReplacing(false)
      if (e.target) e.target.value = ''
    }
  }

  return (
    <div className="p-3.5 rounded-2xl border border-[#0056D2]/40 bg-card shadow-md space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-border/70">
        <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-[#0056D2]">
          <ImageIcon className="w-3.5 h-3.5" />
          <span>Selected Image Settings</span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {/* Alignment */}
          <div className="flex items-center gap-0.5 border-r border-border/70 pr-2">
            <button
              type="button"
              onClick={() => updateAlign('left')}
              className={`p-1.5 rounded-2xl cursor-pointer transition-colors ${
                align === 'left'
                  ? 'bg-[#0056D2] text-white'
                  : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
              }`}
              title="Align Left"
            >
              <AlignLeft className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => updateAlign('center')}
              className={`p-1.5 rounded-2xl cursor-pointer transition-colors ${
                align === 'center'
                  ? 'bg-[#0056D2] text-white'
                  : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
              }`}
              title="Align Center"
            >
              <AlignCenter className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => updateAlign('right')}
              className={`p-1.5 rounded-2xl cursor-pointer transition-colors ${
                align === 'right'
                  ? 'bg-[#0056D2] text-white'
                  : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
              }`}
              title="Align Right"
            >
              <AlignRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Width Presets */}
          <div className="flex items-center gap-0.5 border-r border-border/70 pr-2">
            {[25, 50, 75, 100].map((pct) => (
              <button
                key={pct}
                type="button"
                onClick={() => updateWidth(pct)}
                className={`px-2 py-1 text-[11px] font-mono font-semibold rounded-2xl cursor-pointer transition-colors ${
                  width === pct
                    ? 'bg-[#0056D2] text-white'
                    : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
                }`}
                title={`Set width to ${pct}%`}
              >
                {pct}%
              </button>
            ))}
          </div>

          {/* Replace & Remove */}
          <button
            type="button"
            disabled={isReplacing}
            onClick={() => replaceInputRef.current?.click()}
            className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold rounded-2xl border border-border bg-background hover:bg-secondary text-foreground cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            title="Replace image"
          >
            <RefreshCw className={`w-3 h-3 ${isReplacing ? 'animate-spin' : ''}`} />
            <span>{isReplacing ? 'Uploading…' : 'Replace'}</span>
          </button>
          <input
            ref={replaceInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif"
            onChange={handleReplace}
            className="hidden"
          />

          <button
            type="button"
            onClick={onRemove}
            className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold rounded-2xl border border-red-500/30 bg-red-500/10 text-red-500 hover:bg-red-500/20 cursor-pointer transition-colors"
            title="Remove image"
          >
            <Trash2 className="w-3 h-3" />
            <span>Remove</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="p-1 text-muted-foreground hover:text-foreground cursor-pointer"
            title="Close image settings"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Width Slider + Caption + Alt Text */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="space-y-1">
          <label className="block text-[11px] font-mono font-semibold text-muted-foreground">
            Caption (Optional — shown below image)
          </label>
          <input
            type="text"
            value={caption}
            onChange={(e) => updateCaption(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault()
                e.stopPropagation()
              }
            }}
            placeholder="e.g. Participants at the 2026 technology conference."
            className="w-full px-3 py-1.5 text-xs rounded-2xl border border-border bg-background text-foreground focus:outline-none focus:border-[#0056D2]"
          />
        </div>

        <div className="space-y-1">
          <label className="block text-[11px] font-mono font-semibold text-muted-foreground">
            Alt Text (Accessibility &amp; SEO)
          </label>
          <input
            type="text"
            value={alt}
            onChange={(e) => updateAlt(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault()
                e.stopPropagation()
              }
            }}
            placeholder="Describe this image for screen readers…"
            className="w-full px-3 py-1.5 text-xs rounded-2xl border border-border bg-background text-foreground focus:outline-none focus:border-[#0056D2]"
          />
        </div>
      </div>

      <div className="flex items-center gap-3 pt-1">
        <span className="text-[11px] font-mono text-muted-foreground shrink-0">
          Width: {width}%
        </span>
        <input
          type="range"
          min={25}
          max={100}
          step={5}
          value={width}
          onChange={(e) => updateWidth(parseInt(e.target.value, 10))}
          className="flex-1 accent-[#0056D2] cursor-pointer"
          aria-label="Image width percentage"
        />
      </div>
    </div>
  )
}
