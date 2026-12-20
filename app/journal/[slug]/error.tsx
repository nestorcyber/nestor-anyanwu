"use client"

import SegmentError from "@/components/shared/segment-error"

export default function JournalArticleError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <SegmentError
      title="Article could not be loaded"
      description="Something went wrong while loading this article. You can try again or browse all journal posts."
      backHref="/journal"
      backLabel="Back to Journal"
      reset={reset}
    />
  )
}
