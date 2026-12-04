import React from "react"

export interface FolderTheme {
  bg: string
  text: string
  arrowBorder: string
}

// Distinct office-folder color palette matching FeaturedProjectsShowcase
export const FOLDER_THEMES: FolderTheme[] = [
  {
    bg: "#16191D",
    text: "#FFFFFF",
    arrowBorder: "rgba(255, 255, 255, 0.45)",
  },
  {
    bg: "#D25537",
    text: "#FFFFFF",
    arrowBorder: "rgba(255, 255, 255, 0.55)",
  },
  {
    bg: "#0056D2",
    text: "#FFFFFF",
    arrowBorder: "rgba(255, 255, 255, 0.55)",
  },
  {
    bg: "#C4A986",
    text: "#14181F",
    arrowBorder: "rgba(20, 24, 31, 0.35)",
  },
  {
    bg: "#0F766E",
    text: "#FFFFFF",
    arrowBorder: "rgba(255, 255, 255, 0.55)",
  },
  {
    bg: "#4F46E5",
    text: "#FFFFFF",
    arrowBorder: "rgba(255, 255, 255, 0.55)",
  },
]

export function formatCategoryLabel(category?: string): string {
  if (!category) return "Project"
  switch (category.trim().toLowerCase()) {
    case "web":
      return "Web Development"
    case "software":
      return "Software Development"
    default:
      return category
  }
}

export function FolderTabSlope({
  side,
  color,
  height = 40,
}: {
  side: "left" | "right"
  color: string
  height?: number
}) {
  const width = Math.round((height / 40) * 28)
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 28 40"
      className="shrink-0 block"
      aria-hidden="true"
    >
      {side === "left" ? (
        <path d="M 0,40 C 12,40 16,0 28,0 L 28,40 Z" fill={color} />
      ) : (
        <path d="M 0,0 C 12,0 16,40 28,40 L 0,40 Z" fill={color} />
      )}
    </svg>
  )
}
