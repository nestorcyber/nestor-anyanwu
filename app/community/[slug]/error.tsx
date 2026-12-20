"use client"

import SegmentError from "@/components/shared/segment-error"

export default function CommunityEntryError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <SegmentError
      title="Story could not be loaded"
      description="Something went wrong while loading this community entry. You can try again or view all initiatives."
      backHref="/community"
      backLabel="Back to Community"
      reset={reset}
    />
  )
}
