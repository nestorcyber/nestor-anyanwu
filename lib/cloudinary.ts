/**
 * Cloudinary utilities for image optimization, public ID extraction, and validation.
 */

export const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024 // 10MB
export const ALLOWED_IMAGE_TYPES = [
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/avif',
]

export function validateImageFile(file: File): { valid: boolean; error?: string } {
  if (!file) {
    return { valid: false, error: 'No file selected' }
  }

  if (!ALLOWED_IMAGE_TYPES.includes(file.type.toLowerCase())) {
    return {
      valid: false,
      error: 'Unsupported image format. Allowed formats: JPG, JPEG, PNG, WebP, AVIF',
    }
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    return {
      valid: false,
      error: `File size exceeds the 10MB limit (Current size: ${(file.size / (1024 * 1024)).toFixed(1)}MB)`,
    }
  }

  return { valid: true }
}

export type CloudinaryOptimizeOptions = {
  width?: number
  height?: number
  quality?: string | number
  format?: string
  crop?: string
}

/**
 * Transforms Cloudinary image URLs to include automatic format, quality, and responsive width transformations.
 * Safely passes through non-Cloudinary image URLs, SVG data URLs, or local assets without alteration.
 */
export function getOptimizedImageUrl(
  url: string | null | undefined,
  options: CloudinaryOptimizeOptions = {}
): string {
  if (!url) return ''

  // If not a Cloudinary upload URL or if it's an SVG, return as is
  const pathWithoutQuery = url.split(/[?#]/)[0].toLowerCase()
  if (!url.includes('res.cloudinary.com') || pathWithoutQuery.endsWith('.svg')) {
    return url
  }

  const {
    width,
    height,
    quality = 'auto',
    format = 'auto',
    crop = width && height ? 'fill' : 'limit',
  } = options

  const transformations: string[] = [`f_${format}`, `q_${quality}`]

  if (width) transformations.push(`w_${width}`)
  if (height) transformations.push(`h_${height}`)
  if (width || height) transformations.push(`c_${crop}`)

  const transformString = transformations.join(',')

  // Handle URLs that already have transformation segments or versions
  const regex = /(https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/)(?:(?:(?:f_|q_|w_|h_|c_|g_|e_|b_|r_|a_|l_|u_|o_|dpr_|pg_|co_|fl_|ar_)[^/]*\/)+)?(?:(v\d+)\/)?(.+)$/
  const match = url.match(regex)
  if (match) {
    const prefix = match[1]
    const version = match[2] ? `${match[2]}/` : ''
    const rest = match[3]
    return `${prefix}${transformString}/${version}${rest}`
  }

  if (url.includes('/upload/')) {
    return url.replace(/\/upload\/(?:v\d+\/)?/, `/upload/${transformString}/`)
  }

  return url
}

/**
 * Generates an absolute, crawler-friendly 1200x630 JPEG OpenGraph/Twitter image URL
 * so social platforms (WhatsApp, X, LinkedIn, Facebook, Discord) reliably render the page's image.
 */
export function getSocialShareImageUrl(
  url: string | null | undefined,
  siteUrl = 'https://www.nestor.name.ng',
  fallbackUrl = 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/OG%20quote-BHHcl2O0kvGuuo2DaGtrRhPArOE0Ph.jpg'
): string {
  if (!url || !url.trim()) return fallbackUrl

  const trimmed = url.trim()
  if (trimmed.includes('res.cloudinary.com')) {
    return getOptimizedImageUrl(trimmed, {
      width: 1200,
      height: 630,
      crop: 'fill',
      quality: 'auto',
      format: 'jpg',
    })
  }

  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    return trimmed
  }

  return `${siteUrl}${trimmed.startsWith('/') ? trimmed : `/${trimmed}`}`
}

/**
 * Extracts public ID from a Cloudinary URL (useful for deletion or asset reference tracking).
 */
export function extractPublicId(url: string | null | undefined): string | null {
  if (!url || !url.includes('res.cloudinary.com')) return null

  try {
    const cleanUrl = url.split(/[?#]/)[0]
    const splitUrl = cleanUrl.split('/upload/')
    if (splitUrl.length < 2) return null

    const pathParts = splitUrl[1].split('/').filter(Boolean)

    // Strip any transformation segments (e.g. f_auto,q_auto,w_1200,c_limit or t_named_transform)
    const transformSegmentRe = /^(?:[a-z]{1,3}_[^/]+(?:,[a-z]{1,3}_[^/]+)*)$/
    while (pathParts.length > 1 && transformSegmentRe.test(pathParts[0])) {
      pathParts.shift()
    }

    // Remove version prefix if present (e.g. v123456789)
    if (pathParts.length > 1 && /^v\d+$/.test(pathParts[0])) {
      pathParts.shift()
    }

    if (pathParts.length === 0) return null

    // Join remaining parts and strip file extension
    const fullPath = pathParts.join('/')
    const lastDotIndex = fullPath.lastIndexOf('.')
    return lastDotIndex > -1 ? fullPath.substring(0, lastDotIndex) : fullPath
  } catch {
    return null
  }
}
