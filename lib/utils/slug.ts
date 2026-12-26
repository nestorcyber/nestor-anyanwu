export function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

/**
 * Normalizes a slug while the user is actively typing so trailing hyphens
 * aren't stripped mid-input.
 */
export function sanitizeSlugInput(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_]+/g, '-')
    .replace(/-{2,}/g, '-')
    .replace(/^-+/, '')
}

const UUID_REGEX = /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/

export function isValidUuid(value?: string | null): value is string {
  return Boolean(value && UUID_REGEX.test(value))
}

export function formatSlugSaveError(message?: string, code?: string): string {
  if (
    code === '23505' ||
    (message && (message.includes('duplicate key') || message.includes('unique constraint')))
  ) {
    return 'That custom slug is already used by another entry. Please choose a different slug.'
  }
  return message || 'Failed to save changes.'
}
