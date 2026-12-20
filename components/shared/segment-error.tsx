"use client"

import Link from "next/link"

interface SegmentErrorProps {
  title: string
  description: string
  backHref: string
  backLabel: string
  reset: () => void
}

export default function SegmentError({
  title,
  description,
  backHref,
  backLabel,
  reset,
}: SegmentErrorProps) {
  return (
    <main className="min-h-[70vh] bg-background flex flex-col items-center justify-center px-6 py-16 text-center">
      <div className="space-y-6 max-w-lg rounded-2xl border border-border bg-card p-8 shadow-sm">
        <span className="text-xs font-mono font-bold uppercase tracking-widest text-red-600 dark:text-red-400 block">
          Unable to Load
        </span>
        <h1 className="text-2xl md:text-3xl font-extrabold font-heading text-foreground tracking-tight">
          {title}
        </h1>
        <p className="text-sm text-muted-foreground leading-relaxed">{description}</p>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={reset}
            className="text-xs font-bold uppercase tracking-widest rounded-2xl bg-[#0056D2] hover:bg-[#0044a8] text-white px-6 py-3 transition-colors cursor-pointer"
          >
            Try Again
          </button>
          <Link
            href={backHref}
            className="text-xs font-bold uppercase tracking-widest rounded-2xl border border-border hover:border-[#0056D2] hover:text-[#0056D2] dark:hover:text-[#60A5FA] text-foreground px-6 py-3 transition-colors inline-flex items-center justify-center"
          >
            {backLabel}
          </Link>
        </div>
      </div>
    </main>
  )
}
