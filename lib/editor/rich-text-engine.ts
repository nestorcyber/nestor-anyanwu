import sanitizeHtml from 'sanitize-html'
import { sanitizeArticleHtml } from '@/lib/content/sanitize'

export type InlineTag = 'strong' | 'em' | 'u' | 's' | 'code'
export type BlockTag = 'p' | 'h1' | 'h2' | 'h3' | 'h4' | 'blockquote' | 'pre'
export type TextAlignValue = 'left' | 'center' | 'right' | 'justify'
export type ImageAlign = 'left' | 'center' | 'right'

export interface ActiveEditorState {
  bold: boolean
  italic: boolean
  underline: boolean
  strike: boolean
  code: boolean
  link: boolean
  linkHref: string
  block: BlockTag | 'ul' | 'ol' | null
  align: TextAlignValue | null
  inTable: boolean
}

const HTML_BLOCK_START_REGEX = /^<(?:p|h[1-6]|div|figure|blockquote|ul|ol|pre|hr|img|table)\b/i

/**
 * Convert legacy Markdown or plain text to clean HTML for the custom editor.
 */
export function ensureHtmlContent(raw: string): string {
  if (!raw) return '<p><br></p>'
  const trimmed = raw.trim()
  if (HTML_BLOCK_START_REGEX.test(trimmed) || (trimmed.startsWith('<') && trimmed.endsWith('>'))) {
    return raw
  }

  const converted = raw
    .split(/\n{2,}/)
    .map((block) => {
      const b = block.trim()
      if (!b) return ''
      if (b.startsWith('# ')) return `<h1>${b.slice(2)}</h1>`
      if (b.startsWith('## ')) return `<h2>${b.slice(3)}</h2>`
      if (b.startsWith('### ')) return `<h3>${b.slice(4)}</h3>`
      if (b.startsWith('#### ')) return `<h4>${b.slice(5)}</h4>`
      if (b.startsWith('> ')) return `<blockquote><p>${b.slice(2)}</p></blockquote>`
      if (b.startsWith('![') && b.includes('](')) {
        const alt = b.slice(2, b.indexOf(']('))
        const src = b.slice(b.indexOf('](') + 2, b.lastIndexOf(')'))
        return `<figure data-type="figure-image" data-align="center" data-width="100" class="article-figure article-figure-center" style="width: 100%; max-width: 100%;"><img src="${src}" alt="${alt}" class="article-figure-img rounded-2xl" /></figure>`
      }
      return `<p>${b.replace(/\n/g, '<br />')}</p>`
    })
    .filter(Boolean)
    .join('')

  return converted || '<p><br></p>'
}

/**
 * Prepare HTML for editing inside contentEditable (e.g. mark figures non-editable).
 */
export function prepareHtmlForEditor(raw: string): string {
  const html = ensureHtmlContent(raw)
  if (typeof document === 'undefined') return html

  const container = document.createElement('div')
  container.innerHTML = sanitizeArticleHtml(html)

  // Upgrade any standalone <img> to <figure data-type="figure-image">
  container.querySelectorAll('img').forEach((img) => {
    const parentFigure = img.closest('figure')
    if (!parentFigure) {
      const figure = document.createElement('figure')
      figure.setAttribute('data-type', 'figure-image')
      figure.setAttribute('data-align', 'center')
      figure.setAttribute('data-width', '100')
      figure.className = 'article-figure article-figure-center'
      figure.style.width = '100%'
      figure.style.maxWidth = '100%'
      figure.setAttribute('contenteditable', 'false')

      const clonedImg = img.cloneNode(true) as HTMLImageElement
      clonedImg.className = 'article-figure-img rounded-2xl'
      figure.appendChild(clonedImg)

      img.parentNode?.replaceChild(figure, img)
    } else {
      parentFigure.setAttribute('data-type', 'figure-image')
      parentFigure.setAttribute('contenteditable', 'false')
      if (!parentFigure.getAttribute('data-align')) {
        parentFigure.setAttribute('data-align', 'center')
      }
      if (!parentFigure.getAttribute('data-width')) {
        parentFigure.setAttribute('data-width', '100')
      }
      if (!parentFigure.style.width) {
        const w = parentFigure.getAttribute('data-width') || '100'
        parentFigure.style.width = `${w}%`
        parentFigure.style.maxWidth = '100%'
      }
    }
  })

  return container.innerHTML || '<p><br></p>'
}

/**
 * Serialize editor DOM into clean, persistent HTML for storage and public rendering.
 */
export function serializeEditorHtml(root: HTMLElement): string {
  const clone = root.cloneNode(true) as HTMLElement

  // Strip editor-only attributes & empty figcaptions
  clone.querySelectorAll('[contenteditable]').forEach((el) => {
    el.removeAttribute('contenteditable')
  })
  clone.querySelectorAll('.editor-selected-figure').forEach((el) => {
    el.classList.remove('editor-selected-figure')
  })
  clone.querySelectorAll('figcaption').forEach((cap) => {
    if (!cap.textContent?.trim()) {
      cap.remove()
    }
  })

  // Remove zero-width spaces used for caret placement
  const walker = document.createTreeWalker(clone, NodeFilter.SHOW_TEXT)
  let node: Node | null = walker.nextNode()
  while (node) {
    if (node.textContent && node.textContent.includes('\u200B')) {
      node.textContent = node.textContent.replace(/\u200B/g, '')
    }
    node = walker.nextNode()
  }

  return clone.innerHTML
}

/**
 * Save current Selection Range if it belongs inside `root`.
 */
export function saveSelection(root: HTMLElement): Range | null {
  const sel = window.getSelection()
  if (!sel || sel.rangeCount === 0) return null
  const range = sel.getRangeAt(0)
  if (!root.contains(range.commonAncestorContainer)) return null
  return range.cloneRange()
}

/**
 * Restore a previously saved Range.
 */
export function restoreSelection(root: HTMLElement, range: Range | null): boolean {
  if (!range) return false
  if (!root.contains(range.commonAncestorContainer)) return false
  const sel = window.getSelection()
  if (!sel) return false
  sel.removeAllRanges()
  sel.addRange(range)
  return true
}

function getSelectionRangeInRoot(root: HTMLElement): Range | null {
  const sel = window.getSelection()
  if (!sel || sel.rangeCount === 0) return null
  const range = sel.getRangeAt(0)
  if (!root.contains(range.commonAncestorContainer)) return null
  return range
}

function findAncestorTag(
  node: Node | null,
  root: HTMLElement,
  tags: string[]
): HTMLElement | null {
  let curr: Node | null = node
  while (curr && curr !== root) {
    if (curr.nodeType === Node.ELEMENT_NODE) {
      const el = curr as HTMLElement
      if (tags.includes(el.tagName.toLowerCase())) {
        return el
      }
    }
    curr = curr.parentNode
  }
  return null
}

function findDirectBlockChild(node: Node | null, root: HTMLElement): HTMLElement | null {
  let curr: Node | null = node
  while (curr && curr.parentNode !== root) {
    curr = curr.parentNode
    if (!curr) return null
  }
  if (curr && curr.nodeType === Node.ELEMENT_NODE) {
    return curr as HTMLElement
  }
  return null
}

const TAG_MATCHES: Record<InlineTag, string[]> = {
  strong: ['strong', 'b'],
  em: ['em', 'i'],
  u: ['u'],
  s: ['s', 'del', 'strike'],
  code: ['code'],
}

/**
 * Compute currently active formatting marks and block types at the selection.
 */
export function getActiveFormats(root: HTMLElement): ActiveEditorState {
  const range = getSelectionRangeInRoot(root)
  const anchor = range ? range.startContainer : null

  const linkEl = anchor ? (findAncestorTag(anchor, root, ['a']) as HTMLAnchorElement | null) : null
  const tableEl = anchor ? findAncestorTag(anchor, root, ['table']) : null
  const blockEl = anchor
    ? findAncestorTag(anchor, root, ['h1', 'h2', 'h3', 'h4', 'blockquote', 'pre', 'ul', 'ol', 'p'])
    : null

  let align: TextAlignValue | null = null
  if (anchor) {
    const alignEl = findAncestorTag(anchor, root, ['p', 'h1', 'h2', 'h3', 'h4', 'blockquote'])
    const rawAlign = alignEl?.style?.textAlign
    if (rawAlign === 'left' || rawAlign === 'center' || rawAlign === 'right' || rawAlign === 'justify') {
      align = rawAlign
    }
  }

  return {
    bold: !!anchor && !!findAncestorTag(anchor, root, TAG_MATCHES.strong),
    italic: !!anchor && !!findAncestorTag(anchor, root, TAG_MATCHES.em),
    underline: !!anchor && !!findAncestorTag(anchor, root, TAG_MATCHES.u),
    strike: !!anchor && !!findAncestorTag(anchor, root, TAG_MATCHES.s),
    code: !!anchor && !!findAncestorTag(anchor, root, TAG_MATCHES.code),
    link: !!linkEl,
    linkHref: linkEl?.getAttribute('href') || '',
    block: (blockEl?.tagName.toLowerCase() as ActiveEditorState['block']) || null,
    align,
    inTable: !!tableEl,
  }
}

function unwrapElement(el: HTMLElement) {
  const parent = el.parentNode
  if (!parent) return
  while (el.firstChild) {
    parent.insertBefore(el.firstChild, el)
  }
  parent.removeChild(el)
}

/**
 * Toggle inline formatting strictly on the selected text range (or at caret).
 */
export function toggleInlineMark(root: HTMLElement, tag: InlineTag): void {
  const range = getSelectionRangeInRoot(root)
  if (!range) return

  const matchingTags = TAG_MATCHES[tag]
  const sel = window.getSelection()
  if (!sel) return

  // Collapsed cursor: toggle typing mark
  if (range.collapsed) {
    const existing = findAncestorTag(range.startContainer, root, matchingTags)
    if (existing) {
      // Move caret just after the existing inline tag
      const afterRange = document.createRange()
      const zwsp = document.createTextNode('\u200B')
      existing.parentNode?.insertBefore(zwsp, existing.nextSibling)
      afterRange.setStart(zwsp, 1)
      afterRange.collapse(true)
      sel.removeAllRanges()
      sel.addRange(afterRange)
    } else {
      const wrapper = document.createElement(tag)
      const zwsp = document.createTextNode('\u200B')
      wrapper.appendChild(zwsp)
      range.insertNode(wrapper)
      const innerRange = document.createRange()
      innerRange.setStart(zwsp, 1)
      innerRange.collapse(true)
      sel.removeAllRanges()
      sel.addRange(innerRange)
    }
    return
  }

  // Non-collapsed selection: check if start and end share the same ancestor mark
  const startMark = findAncestorTag(range.startContainer, root, matchingTags)
  const endMark = findAncestorTag(range.endContainer, root, matchingTags)

  if (startMark && startMark === endMark) {
    // Unwrap only the selected portion by splitting the mark element
    const beforeRange = document.createRange()
    beforeRange.setStart(startMark, 0)
    beforeRange.setEnd(range.startContainer, range.startOffset)

    const afterRange = document.createRange()
    afterRange.setStart(range.endContainer, range.endOffset)
    afterRange.setEnd(startMark, startMark.childNodes.length)

    const beforeFrag = beforeRange.extractContents()
    const selectedFrag = range.extractContents()
    const afterFrag = afterRange.extractContents()

    const parent = startMark.parentNode
    if (!parent) return

    const frag = document.createDocumentFragment()
    if (beforeFrag.textContent || beforeFrag.querySelector('*')) {
      const bEl = document.createElement(tag)
      bEl.appendChild(beforeFrag)
      frag.appendChild(bEl)
    }

    const markerStart = document.createTextNode('')
    const markerEnd = document.createTextNode('')
    frag.appendChild(markerStart)
    frag.appendChild(selectedFrag)
    frag.appendChild(markerEnd)

    if (afterFrag.textContent || afterFrag.querySelector('*')) {
      const aEl = document.createElement(tag)
      aEl.appendChild(afterFrag)
      frag.appendChild(aEl)
    }

    parent.replaceChild(frag, startMark)

    const newRange = document.createRange()
    newRange.setStartAfter(markerStart)
    newRange.setEndBefore(markerEnd)
    sel.removeAllRanges()
    sel.addRange(newRange)
    return
  }

  // Wrap selected contents in `<tag>`
  const extracted = range.extractContents()
  // Flatten any nested matching tags inside the extracted fragment
  const temp = document.createElement('div')
  temp.appendChild(extracted)
  temp.querySelectorAll(matchingTags.join(',')).forEach((nested) => {
    unwrapElement(nested as HTMLElement)
  })

  const wrapper = document.createElement(tag)
  while (temp.firstChild) {
    wrapper.appendChild(temp.firstChild)
  }

  range.insertNode(wrapper)

  const newRange = document.createRange()
  newRange.selectNodeContents(wrapper)
  sel.removeAllRanges()
  sel.addRange(newRange)
}

/**
 * Convert the current block(s) to a target block tag (`p`, `h1`-`h4`, `blockquote`, `pre`).
 */
export function setBlockFormat(root: HTMLElement, targetTag: BlockTag): void {
  const range = getSelectionRangeInRoot(root)
  if (!range) return
  const sel = window.getSelection()
  if (!sel) return

  const block = findDirectBlockChild(range.startContainer, root)
  if (!block) {
    const newBlock = document.createElement(targetTag)
    newBlock.innerHTML = '<br />'
    root.appendChild(newBlock)
    const r = document.createRange()
    r.selectNodeContents(newBlock)
    r.collapse(true)
    sel.removeAllRanges()
    sel.addRange(r)
    return
  }

  // Don't convert figure blocks
  if (block.tagName.toLowerCase() === 'figure') return

  const currentTag = block.tagName.toLowerCase()

  if (targetTag === 'blockquote') {
    if (currentTag === 'blockquote') {
      // Unwrap blockquote back to paragraphs
      const p = document.createElement('p')
      p.innerHTML = block.querySelector('p')?.innerHTML || block.innerHTML || '<br />'
      root.replaceChild(p, block)
      const r = document.createRange()
      r.selectNodeContents(p)
      r.collapse(false)
      sel.removeAllRanges()
      sel.addRange(r)
    } else {
      const bq = document.createElement('blockquote')
      const p = document.createElement('p')
      p.innerHTML = block.innerHTML || '<br />'
      bq.appendChild(p)
      root.replaceChild(bq, block)
      const r = document.createRange()
      r.selectNodeContents(p)
      r.collapse(false)
      sel.removeAllRanges()
      sel.addRange(r)
    }
    return
  }

  if (currentTag === targetTag) {
    // Toggle heading/pre back to paragraph
    if (targetTag !== 'p') {
      const p = document.createElement('p')
      p.innerHTML = block.innerHTML || '<br />'
      root.replaceChild(p, block)
      const r = document.createRange()
      r.selectNodeContents(p)
      r.collapse(false)
      sel.removeAllRanges()
      sel.addRange(r)
    }
    return
  }

  const replacement = document.createElement(targetTag)
  if (currentTag === 'blockquote') {
    replacement.innerHTML = block.querySelector('p')?.innerHTML || block.innerHTML || '<br />'
  } else {
    replacement.innerHTML = block.innerHTML || '<br />'
  }
  if (block.style.textAlign) {
    replacement.style.textAlign = block.style.textAlign
  }
  root.replaceChild(replacement, block)

  const r = document.createRange()
  r.selectNodeContents(replacement)
  r.collapse(false)
  sel.removeAllRanges()
  sel.addRange(r)
}

/**
 * Toggle ordered (`ol`) or unordered (`ul`) list for the current block.
 */
export function toggleListFormat(root: HTMLElement, listTag: 'ul' | 'ol'): void {
  const range = getSelectionRangeInRoot(root)
  if (!range) return
  const sel = window.getSelection()
  if (!sel) return

  const block = findDirectBlockChild(range.startContainer, root)
  if (!block || block.tagName.toLowerCase() === 'figure') return

  const currentTag = block.tagName.toLowerCase()
  if (currentTag === listTag) {
    // Convert list items back to paragraphs
    const frag = document.createDocumentFragment()
    let lastP: HTMLElement | null = null
    block.querySelectorAll('li').forEach((li) => {
      const p = document.createElement('p')
      p.innerHTML = li.innerHTML || '<br />'
      frag.appendChild(p)
      lastP = p
    })
    root.replaceChild(frag, block)
    if (lastP) {
      const r = document.createRange()
      r.selectNodeContents(lastP)
      r.collapse(false)
      sel.removeAllRanges()
      sel.addRange(r)
    }
    return
  }

  if (currentTag === 'ul' || currentTag === 'ol') {
    // Switch between ul and ol
    const newList = document.createElement(listTag)
    newList.innerHTML = block.innerHTML
    root.replaceChild(newList, block)
    const lastLi = newList.querySelector('li:last-child')
    if (lastLi) {
      const r = document.createRange()
      r.selectNodeContents(lastLi)
      r.collapse(false)
      sel.removeAllRanges()
      sel.addRange(r)
    }
    return
  }

  const list = document.createElement(listTag)
  const li = document.createElement('li')
  li.innerHTML = block.innerHTML || '<br />'
  list.appendChild(li)
  root.replaceChild(list, block)

  const r = document.createRange()
  r.selectNodeContents(li)
  r.collapse(false)
  sel.removeAllRanges()
  sel.addRange(r)
}

/**
 * Set text alignment on the current block.
 */
export function setBlockTextAlign(root: HTMLElement, align: TextAlignValue): void {
  const range = getSelectionRangeInRoot(root)
  if (!range) return
  const block = findDirectBlockChild(range.startContainer, root)
  if (!block || block.tagName.toLowerCase() === 'figure') return
  block.style.textAlign = align
}

/**
 * Apply or update a hyperlink on the saved selection range.
 */
export function applyHyperlink(root: HTMLElement, savedRange: Range | null, url: string): void {
  if (savedRange) {
    restoreSelection(root, savedRange)
  }
  const range = getSelectionRangeInRoot(root)
  if (!range) return
  const sel = window.getSelection()
  if (!sel) return

  const existingLink = findAncestorTag(range.startContainer, root, ['a']) as HTMLAnchorElement | null
  if (existingLink) {
    existingLink.setAttribute('href', url)
    existingLink.setAttribute('target', '_blank')
    existingLink.setAttribute('rel', 'noopener noreferrer')
    return
  }

  if (range.collapsed) {
    const a = document.createElement('a')
    a.href = url
    a.target = '_blank'
    a.rel = 'noopener noreferrer'
    a.className = 'text-[#0056D2] underline font-semibold hover:text-[#0044a8] transition-colors'
    a.textContent = url
    range.insertNode(a)
    const r = document.createRange()
    r.setStartAfter(a)
    r.collapse(true)
    sel.removeAllRanges()
    sel.addRange(r)
    return
  }

  const extracted = range.extractContents()
  const a = document.createElement('a')
  a.href = url
  a.target = '_blank'
  a.rel = 'noopener noreferrer'
  a.className = 'text-[#0056D2] underline font-semibold hover:text-[#0044a8] transition-colors'
  a.appendChild(extracted)
  range.insertNode(a)

  const r = document.createRange()
  r.selectNodeContents(a)
  sel.removeAllRanges()
  sel.addRange(r)
}

/**
 * Remove the enclosing hyperlink at the current selection.
 */
export function removeHyperlink(root: HTMLElement): void {
  const range = getSelectionRangeInRoot(root)
  if (!range) return
  const link = findAncestorTag(range.startContainer, root, ['a'])
  if (link) {
    unwrapElement(link)
  }
}

/**
 * Strip all inline formatting tags from the selected range (or enclosing inline tags at cursor).
 */
export function clearSelectionFormatting(root: HTMLElement): void {
  const range = getSelectionRangeInRoot(root)
  if (!range) return
  const sel = window.getSelection()
  if (!sel) return

  const inlineTags = ['strong', 'b', 'em', 'i', 'u', 's', 'del', 'strike', 'code', 'a']

  if (range.collapsed) {
    let curr = findAncestorTag(range.startContainer, root, inlineTags)
    while (curr) {
      unwrapElement(curr)
      curr = findAncestorTag(range.startContainer, root, inlineTags)
    }
    return
  }

  const extracted = range.extractContents()
  const temp = document.createElement('div')
  temp.appendChild(extracted)
  temp.querySelectorAll(inlineTags.join(',')).forEach((el) => {
    unwrapElement(el as HTMLElement)
  })

  const plainFragment = document.createDocumentFragment()
  while (temp.firstChild) {
    plainFragment.appendChild(temp.firstChild)
  }
  range.insertNode(plainFragment)
  range.collapse(false)
  sel.removeAllRanges()
  sel.addRange(range)
}

/**
 * When pressing Enter at the end of a heading (h1-h4), insert a fresh paragraph below
 * instead of carrying the heading tag onto the next line.
 */
export function handleHeadingEnterKey(root: HTMLElement): boolean {
  const range = getSelectionRangeInRoot(root)
  if (!range || !range.collapsed) return false

  const heading = findAncestorTag(range.startContainer, root, ['h1', 'h2', 'h3', 'h4'])
  if (!heading || heading.parentNode !== root) return false

  // Check if caret is at the end of the heading
  const afterRange = document.createRange()
  afterRange.setStart(range.endContainer, range.endOffset)
  afterRange.setEnd(heading, heading.childNodes.length)
  if (afterRange.toString().trim().length > 0) {
    return false
  }

  const p = document.createElement('p')
  p.innerHTML = '<br />'
  heading.parentNode.insertBefore(p, heading.nextSibling)

  const sel = window.getSelection()
  if (sel) {
    const nextRange = document.createRange()
    nextRange.setStart(p, 0)
    nextRange.collapse(true)
    sel.removeAllRanges()
    sel.addRange(nextRange)
  }
  return true
}

/**
 * Insert a horizontal rule after the current block and place caret in a new paragraph.
 */
export function insertHorizontalDivider(root: HTMLElement): void {
  const range = getSelectionRangeInRoot(root)
  const block = range ? findDirectBlockChild(range.startContainer, root) : null

  const hr = document.createElement('hr')
  const p = document.createElement('p')
  p.innerHTML = '<br />'

  if (block && block.parentNode === root) {
    block.parentNode.insertBefore(hr, block.nextSibling)
    hr.parentNode?.insertBefore(p, hr.nextSibling)
  } else {
    root.appendChild(hr)
    root.appendChild(p)
  }

  const sel = window.getSelection()
  if (sel) {
    const r = document.createRange()
    r.setStart(p, 0)
    r.collapse(true)
    sel.removeAllRanges()
    sel.addRange(r)
  }
}

/**
 * Insert a responsive table at the current block position.
 */
export function insertTableBlock(root: HTMLElement, rows = 3, cols = 3): void {
  const range = getSelectionRangeInRoot(root)
  const block = range ? findDirectBlockChild(range.startContainer, root) : null

  const table = document.createElement('table')
  const thead = document.createElement('thead')
  const headRow = document.createElement('tr')
  for (let c = 0; c < cols; c++) {
    const th = document.createElement('th')
    th.textContent = `Column ${c + 1}`
    headRow.appendChild(th)
  }
  thead.appendChild(headRow)
  table.appendChild(thead)

  const tbody = document.createElement('tbody')
  for (let r = 1; r < rows; r++) {
    const tr = document.createElement('tr')
    for (let c = 0; c < cols; c++) {
      const td = document.createElement('td')
      td.innerHTML = '<br />'
      tr.appendChild(td)
    }
    tbody.appendChild(tr)
  }
  table.appendChild(tbody)

  const trailingP = document.createElement('p')
  trailingP.innerHTML = '<br />'

  if (block && block.parentNode === root) {
    block.parentNode.insertBefore(table, block.nextSibling)
    table.parentNode?.insertBefore(trailingP, table.nextSibling)
  } else {
    root.appendChild(table)
    root.appendChild(trailingP)
  }

  const firstHeader = headRow.querySelector('th')
  const sel = window.getSelection()
  if (sel && firstHeader) {
    const r = document.createRange()
    r.selectNodeContents(firstHeader)
    sel.removeAllRanges()
    sel.addRange(r)
  }
}

/**
 * Add a row below the current table row, or delete the current table.
 */
export function modifyActiveTable(
  root: HTMLElement,
  action: 'addRow' | 'addCol' | 'deleteTable'
): void {
  const range = getSelectionRangeInRoot(root)
  if (!range) return
  const table = findAncestorTag(range.startContainer, root, ['table']) as HTMLTableElement | null
  if (!table) return

  if (action === 'deleteTable') {
    table.remove()
    return
  }

  if (action === 'addRow') {
    const tbody = table.querySelector('tbody') || table
    const colCount = table.querySelector('tr')?.children.length || 2
    const tr = document.createElement('tr')
    for (let i = 0; i < colCount; i++) {
      const td = document.createElement('td')
      td.innerHTML = '<br />'
      tr.appendChild(td)
    }
    tbody.appendChild(tr)
    return
  }

  if (action === 'addCol') {
    table.querySelectorAll('tr').forEach((tr, idx) => {
      const cell = document.createElement(idx === 0 && tr.parentElement?.tagName === 'THEAD' ? 'th' : 'td')
      cell.innerHTML = idx === 0 && tr.parentElement?.tagName === 'THEAD' ? 'New Column' : '<br />'
      tr.appendChild(cell)
    })
  }
}

/**
 * Create and insert a `<figure data-type="figure-image">` at the saved selection or end of editor.
 */
export function insertFigureImageAtSelection(
  root: HTMLElement,
  savedRange: Range | null,
  opts: {
    src: string
    alt?: string
    caption?: string
    width?: number
    align?: ImageAlign
  }
): HTMLElement {
  const figure = document.createElement('figure')
  const align = opts.align || 'center'
  const width = opts.width ?? 100

  figure.setAttribute('data-type', 'figure-image')
  figure.setAttribute('data-align', align)
  figure.setAttribute('data-width', String(width))
  figure.setAttribute('contenteditable', 'false')
  figure.className = `article-figure article-figure-${align}`
  figure.style.width = `${width}%`
  figure.style.maxWidth = '100%'

  const img = document.createElement('img')
  img.src = opts.src
  img.alt = opts.alt || ''
  img.className = 'article-figure-img rounded-2xl'
  figure.appendChild(img)

  if (opts.caption && opts.caption.trim()) {
    const figcaption = document.createElement('figcaption')
    figcaption.className = 'article-figcaption'
    figcaption.textContent = opts.caption.trim()
    figure.appendChild(figcaption)
  }

  let insertAfterBlock: HTMLElement | null = null
  if (savedRange && root.contains(savedRange.startContainer)) {
    insertAfterBlock = findDirectBlockChild(savedRange.startContainer, root)
  }

  const trailingP = document.createElement('p')
  trailingP.innerHTML = '<br />'

  if (insertAfterBlock && insertAfterBlock.parentNode === root) {
    // If current block is an empty paragraph, replace it with the figure
    const isEmptyP =
      insertAfterBlock.tagName.toLowerCase() === 'p' &&
      !insertAfterBlock.textContent?.trim() &&
      !insertAfterBlock.querySelector('img, figure')

    if (isEmptyP) {
      root.replaceChild(figure, insertAfterBlock)
      figure.parentNode?.insertBefore(trailingP, figure.nextSibling)
    } else {
      insertAfterBlock.parentNode.insertBefore(figure, insertAfterBlock.nextSibling)
      figure.parentNode?.insertBefore(trailingP, figure.nextSibling)
    }
  } else {
    root.appendChild(figure)
    root.appendChild(trailingP)
  }

  const sel = window.getSelection()
  if (sel) {
    const r = document.createRange()
    r.setStart(trailingP, 0)
    r.collapse(true)
    sel.removeAllRanges()
    sel.addRange(r)
  }

  return figure
}

/**
 * Sanitize pasted HTML so external styles/scripts never pollute the article.
 */
export function sanitizePastedHtml(html: string): string {
  return sanitizeHtml(html, {
    allowedTags: [
      'p',
      'br',
      'strong',
      'b',
      'em',
      'i',
      'u',
      's',
      'del',
      'blockquote',
      'code',
      'pre',
      'h1',
      'h2',
      'h3',
      'h4',
      'ul',
      'ol',
      'li',
      'a',
      'hr',
      'table',
      'thead',
      'tbody',
      'tr',
      'th',
      'td',
    ],
    allowedAttributes: {
      a: ['href', 'target', 'rel'],
    },
    allowedSchemes: ['http', 'https', 'mailto'],
    allowProtocolRelative: false,
    transformTags: {
      a: (tagName, attribs) => {
        const nextAttribs: Record<string, string> = { ...attribs }
        if (nextAttribs.target === '_blank') {
          nextAttribs.rel = 'noopener noreferrer'
        }
        return { tagName, attribs: nextAttribs }
      },
    },
  })
}
