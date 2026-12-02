'use client'

import { useState } from 'react'
import { Check, Link2 } from 'lucide-react'

interface EditorialShareBarProps {
  title: string
  url?: string
  variant?: 'on-brand' | 'surface'
}

export default function EditorialShareBar({
  title,
  url,
  variant = 'on-brand',
}: EditorialShareBarProps) {
  const [copied, setCopied] = useState(false)

  const getShareUrl = () => {
    if (url) return url
    if (typeof window !== 'undefined') return window.location.href
    return ''
  }

  const openSharePopup = (shareLink: string) => {
    if (typeof window === 'undefined') return
    window.open(shareLink, '_blank', 'noopener,noreferrer,width=600,height=520')
  }

  const handleFacebook = () => {
    const target = encodeURIComponent(getShareUrl())
    openSharePopup(`https://www.facebook.com/sharer/sharer.php?u=${target}`)
  }

  const handleX = () => {
    const target = encodeURIComponent(getShareUrl())
    const text = encodeURIComponent(title)
    openSharePopup(`https://twitter.com/intent/tweet?url=${target}&text=${text}`)
  }

  const handleLinkedIn = () => {
    const target = encodeURIComponent(getShareUrl())
    openSharePopup(`https://www.linkedin.com/sharing/share-offsite/?url=${target}`)
  }

  const handleCopy = async () => {
    const target = getShareUrl()
    if (!target) return
    try {
      await navigator.clipboard.writeText(target)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Fallback for older browsers
      const input = document.createElement('input')
      input.value = target
      document.body.appendChild(input)
      input.select()
      document.execCommand('copy')
      document.body.removeChild(input)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  const btnClass =
    variant === 'on-brand'
      ? 'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-2xl bg-white/12 hover:bg-white/22 text-white border border-white/25 text-xs font-semibold transition-colors cursor-pointer'
      : 'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-2xl bg-background hover:bg-secondary text-foreground border border-border text-xs font-semibold transition-colors cursor-pointer'

  return (
    <div className="flex flex-wrap items-center gap-2 pt-1">
      <button
        type="button"
        onClick={handleFacebook}
        className={btnClass}
        aria-label="Share on Facebook"
      >
        <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5z" />
        </svg>
        <span>Share</span>
      </button>

      <button
        type="button"
        onClick={handleX}
        className={btnClass}
        aria-label="Post on X"
      >
        <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
        <span>Post</span>
      </button>

      <button
        type="button"
        onClick={handleLinkedIn}
        className={btnClass}
        aria-label="Share on LinkedIn"
      >
        <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M6.94 5a2 2 0 1 1-4-.002 2 2 0 0 1 4 .002zM7 8.48H3V21h4V8.48zm6.32 0H9.34V21h3.94v-6.57c0-3.66 4.77-4 4.77 0V21H22v-7.93c0-6.17-7.06-5.94-8.72-2.91l.04-1.68z" />
        </svg>
        <span>Share</span>
      </button>

      <button
        type="button"
        onClick={handleCopy}
        className={btnClass}
        aria-label="Copy link"
      >
        {copied ? <Check className="w-3.5 h-3.5" /> : <Link2 className="w-3.5 h-3.5" />}
        <span>{copied ? 'Copied' : 'Copy'}</span>
      </button>
    </div>
  )
}
