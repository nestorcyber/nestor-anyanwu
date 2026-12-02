'use client'

import { useState, useRef, useEffect, useCallback } from 'react'
import { validateImageFile, getOptimizedImageUrl } from '@/lib/cloudinary'
import EditorImageInspector from '@/components/admin/editor-image-inspector'
import {
  type ActiveEditorState,
  type BlockTag,
  type InlineTag,
  type TextAlignValue,
  prepareHtmlForEditor,
  serializeEditorHtml,
  saveSelection,
  restoreSelection,
  getActiveFormats,
  toggleInlineMark,
  setBlockFormat,
  toggleListFormat,
  setBlockTextAlign,
  applyHyperlink,
  removeHyperlink,
  clearSelectionFormatting,
  handleHeadingEnterKey,
  insertHorizontalDivider,
  insertTableBlock,
  modifyActiveTable,
  insertFigureImageAtSelection,
  sanitizePastedHtml,
} from '@/lib/editor/rich-text-engine'
import {
  Bold,
  Italic,
  Underline as UnderlineIcon,
  Strikethrough,
  Code,
  List,
  ListOrdered,
  Quote,
  Minus,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  Link as LinkIcon,
  Unlink,
  ImagePlus,
  Undo,
  Redo,
  X,
  Loader2,
  Heading1,
  Heading2,
  Heading3,
  Heading4,
  Pilcrow,
  FileCode,
  Table as TableIcon,
  Plus,
  Trash2,
  RemoveFormatting,
  ExternalLink,
  Pencil,
} from 'lucide-react'

type Props = {
  value: string
  onChange: (html: string) => void
  height?: number
  placeholder?: string
  folder?: string
}

const DEFAULT_ACTIVE: ActiveEditorState = {
  bold: false,
  italic: false,
  underline: false,
  strike: false,
  code: false,
  link: false,
  linkHref: '',
  block: 'p',
  align: null,
  inTable: false,
}

const MAX_HISTORY = 100

export default function RichTextEditor({
  value,
  onChange,
  placeholder = 'Write your article content here…',
  folder = 'journal',
}: Props) {
  const editorRef = useRef<HTMLDivElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const linkInputRef = useRef<HTMLInputElement>(null)
  const savedRangeRef = useRef<Range | null>(null)
  const isInternalChangeRef = useRef(false)
  const initializedRef = useRef(false)

  // Custom Undo / Redo History Stack
  const historyRef = useRef<{ stack: string[]; index: number }>({
    stack: [],
    index: -1,
  })
  const inputDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const [active, setActive] = useState<ActiveEditorState>(DEFAULT_ACTIVE)
  const [canUndo, setCanUndo] = useState(false)
  const [canRedo, setCanRedo] = useState(false)
  const [showLinkModal, setShowLinkModal] = useState(false)
  const [linkUrl, setLinkUrl] = useState('')
  const [isUploading, setIsUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [uploadError, setUploadError] = useState('')
  const [selectedFigure, setSelectedFigure] = useState<HTMLElement | null>(null)

  const syncHistoryFlags = useCallback(() => {
    const { stack, index } = historyRef.current
    setCanUndo(index > 0)
    setCanRedo(index >= 0 && index < stack.length - 1)
  }, [])

  const pushHistory = useCallback(
    (html: string) => {
      const hist = historyRef.current
      if (hist.stack[hist.index] === html) return
      const nextStack = hist.stack.slice(0, hist.index + 1)
      nextStack.push(html)
      if (nextStack.length > MAX_HISTORY) {
        nextStack.shift()
      }
      historyRef.current = {
        stack: nextStack,
        index: nextStack.length - 1,
      }
      syncHistoryFlags()
    },
    [syncHistoryFlags]
  )

  const refreshActiveState = useCallback(() => {
    if (!editorRef.current) return
    setActive(getActiveFormats(editorRef.current))
  }, [])

  const emitChange = useCallback(
    (recordHistory = true) => {
      const root = editorRef.current
      if (!root) return
      const clean = serializeEditorHtml(root)
      isInternalChangeRef.current = true
      onChange(clean)
      if (recordHistory) {
        pushHistory(root.innerHTML)
      }
      refreshActiveState()
    },
    [onChange, pushHistory, refreshActiveState]
  )

  // Initialize editor content on mount and when loaded externally (e.g. async post)
  useEffect(() => {
    const root = editorRef.current
    if (!root) return

    if (isInternalChangeRef.current) {
      isInternalChangeRef.current = false
      return
    }

    const prepared = prepareHtmlForEditor(value)
    if (!initializedRef.current) {
      root.innerHTML = prepared
      historyRef.current = { stack: [root.innerHTML], index: 0 }
      syncHistoryFlags()
      initializedRef.current = true
      return
    }

    // If external value changed while editor is empty
    const currentClean = serializeEditorHtml(root).trim()
    if (!currentClean || currentClean === '<p><br></p>' || currentClean === '<p></p>') {
      if (value && value.trim()) {
        root.innerHTML = prepared
        historyRef.current = { stack: [root.innerHTML], index: 0 }
        syncHistoryFlags()
      }
    }
  }, [value, syncHistoryFlags])

  // Track selection changes inside the document to update toolbar active states
  useEffect(() => {
    const onSelectionChange = () => {
      const root = editorRef.current
      if (!root) return
      const sel = window.getSelection()
      if (sel && sel.rangeCount > 0 && root.contains(sel.anchorNode)) {
        savedRangeRef.current = sel.getRangeAt(0).cloneRange()
        setActive(getActiveFormats(root))
      }
    }
    document.addEventListener('selectionchange', onSelectionChange)
    return () => document.removeEventListener('selectionchange', onSelectionChange)
  }, [])

  const selectFigure = useCallback((figure: HTMLElement | null) => {
    const root = editorRef.current
    if (root) {
      root.querySelectorAll('.editor-selected-figure').forEach((el) => {
        el.classList.remove('editor-selected-figure')
      })
    }
    if (figure) {
      figure.classList.add('editor-selected-figure')
    }
    setSelectedFigure(figure)
  }, [])

  const handleUndo = useCallback(() => {
    const root = editorRef.current
    if (!root) return
    const hist = historyRef.current
    if (hist.index <= 0) return
    hist.index -= 1
    root.innerHTML = hist.stack[hist.index]
    selectFigure(null)
    syncHistoryFlags()
    const clean = serializeEditorHtml(root)
    isInternalChangeRef.current = true
    onChange(clean)
    refreshActiveState()
  }, [onChange, refreshActiveState, selectFigure, syncHistoryFlags])

  const handleRedo = useCallback(() => {
    const root = editorRef.current
    if (!root) return
    const hist = historyRef.current
    if (hist.index >= hist.stack.length - 1) return
    hist.index += 1
    root.innerHTML = hist.stack[hist.index]
    selectFigure(null)
    syncHistoryFlags()
    const clean = serializeEditorHtml(root)
    isInternalChangeRef.current = true
    onChange(clean)
    refreshActiveState()
  }, [onChange, refreshActiveState, selectFigure, syncHistoryFlags])

  const uploadToCloudinary = useCallback(
    async (file: File): Promise<string> => {
      const validation = validateImageFile(file)
      if (!validation.valid) {
        throw new Error(validation.error || 'Invalid image file')
      }

      setIsUploading(true)
      setUploadProgress(0)
      setUploadError('')

      try {
        const sigRes = await fetch('/api/admin/upload', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ folder }),
        })
        const sig = await sigRes.json()
        if (!sigRes.ok) throw new Error(sig.error || 'Failed to generate upload signature')

        const formData = new FormData()
        formData.append('file', file)
        formData.append('api_key', sig.apiKey)
        formData.append('timestamp', String(sig.timestamp))
        formData.append('signature', sig.signature)
        formData.append('folder', sig.folder)

        const secureUrl = await new Promise<string>((resolve, reject) => {
          const xhr = new XMLHttpRequest()
          const uploadUrl = `https://api.cloudinary.com/v1_1/${sig.cloudName}/image/upload`

          xhr.upload.addEventListener('progress', (e) => {
            if (e.lengthComputable) {
              setUploadProgress(Math.round((e.loaded / e.total) * 100))
            }
          })

          xhr.addEventListener('load', () => {
            if (xhr.status >= 200 && xhr.status < 300) {
              const res = JSON.parse(xhr.responseText)
              if (res.secure_url) {
                resolve(res.secure_url)
              } else {
                reject(new Error('Cloudinary response missing URL'))
              }
            } else {
              reject(new Error(`Upload failed with status ${xhr.status}`))
            }
          })

          xhr.addEventListener('error', () => reject(new Error('Network error during upload')))
          xhr.open('POST', uploadUrl)
          xhr.send(formData)
        })

        return getOptimizedImageUrl(secureUrl, { width: 1200, quality: 'auto' })
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Upload failed'
        setUploadError(message)
        throw err
      } finally {
        setIsUploading(false)
        setUploadProgress(0)
      }
    },
    [folder]
  )

  const openLinkDialog = useCallback(() => {
    const root = editorRef.current
    if (!root) return
    savedRangeRef.current = saveSelection(root) || savedRangeRef.current
    const current = getActiveFormats(root)
    setLinkUrl(current.linkHref || '')
    setShowLinkModal(true)
    setTimeout(() => {
      linkInputRef.current?.focus()
      linkInputRef.current?.select()
    }, 0)
  }, [])

  const applyLink = () => {
    const root = editorRef.current
    if (!root) return
    const trimmed = linkUrl.trim()
    root.focus()
    if (!trimmed) {
      if (savedRangeRef.current) restoreSelection(root, savedRangeRef.current)
      removeHyperlink(root)
      setShowLinkModal(false)
      emitChange(true)
      return
    }

    const formattedUrl =
      trimmed.startsWith('http://') ||
      trimmed.startsWith('https://') ||
      trimmed.startsWith('mailto:') ||
      trimmed.startsWith('/')
        ? trimmed
        : `https://${trimmed}`

    applyHyperlink(root, savedRangeRef.current, formattedUrl)
    setLinkUrl('')
    setShowLinkModal(false)
    emitChange(true)
  }

  const runCommand = (fn: (root: HTMLElement) => void) => {
    const root = editorRef.current
    if (!root) return
    root.focus()
    if (savedRangeRef.current) {
      restoreSelection(root, savedRangeRef.current)
    }
    fn(root)
    savedRangeRef.current = saveSelection(root)
    emitChange(true)
  }

  const handleInline = (tag: InlineTag) => runCommand((root) => toggleInlineMark(root, tag))
  const handleBlock = (tag: BlockTag) => runCommand((root) => setBlockFormat(root, tag))
  const handleList = (listTag: 'ul' | 'ol') => runCommand((root) => toggleListFormat(root, listTag))
  const handleAlign = (align: TextAlignValue) => runCommand((root) => setBlockTextAlign(root, align))

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      try {
        const url = await uploadToCloudinary(file)
        const root = editorRef.current
        if (root) {
          root.focus()
          const fig = insertFigureImageAtSelection(root, savedRangeRef.current, {
            src: url,
            alt: file.name.replace(/\.[^/.]+$/, ''),
            caption: '',
            width: 100,
            align: 'center',
          })
          selectFigure(fig)
          emitChange(true)
        }
      } catch {
        // uploadError state is already populated
      }
    }
    if (e.target) e.target.value = ''
  }

  const handleEditorInput = () => {
    const root = editorRef.current
    if (!root) return

    // Ensure editor never becomes completely empty without a paragraph
    if (!root.innerHTML.trim()) {
      root.innerHTML = '<p><br></p>'
    }

    const clean = serializeEditorHtml(root)
    isInternalChangeRef.current = true
    onChange(clean)
    refreshActiveState()

    if (inputDebounceRef.current) clearTimeout(inputDebounceRef.current)
    inputDebounceRef.current = setTimeout(() => {
      if (editorRef.current) {
        pushHistory(editorRef.current.innerHTML)
      }
    }, 350)
  }

  const handleEditorKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const isMod = e.ctrlKey || e.metaKey
    const key = e.key.toLowerCase()

    if (isMod && !e.shiftKey) {
      if (key === 'b') {
        e.preventDefault()
        handleInline('strong')
        return
      }
      if (key === 'i') {
        e.preventDefault()
        handleInline('em')
        return
      }
      if (key === 'u') {
        e.preventDefault()
        handleInline('u')
        return
      }
      if (key === 'k') {
        e.preventDefault()
        openLinkDialog()
        return
      }
      if (key === 'z') {
        e.preventDefault()
        handleUndo()
        return
      }
      if (key === 'y') {
        e.preventDefault()
        handleRedo()
        return
      }
    }

    if (isMod && e.shiftKey && key === 'z') {
      e.preventDefault()
      handleRedo()
      return
    }

    if (e.key === 'Enter' && !e.shiftKey && editorRef.current) {
      if (handleHeadingEnterKey(editorRef.current)) {
        e.preventDefault()
        emitChange(true)
        return
      }
    }
  }

  const handleEditorClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement
    const figure = target.closest('figure[data-type="figure-image"]') as HTMLElement | null
    if (figure && editorRef.current?.contains(figure)) {
      selectFigure(figure)
    } else {
      selectFigure(null)
    }
    refreshActiveState()
  }

  const handleEditorPaste = async (e: React.ClipboardEvent<HTMLDivElement>) => {
    const root = editorRef.current
    if (!root) return

    // Check for pasted image files first
    const items = e.clipboardData?.items
    if (items) {
      for (let i = 0; i < items.length; i++) {
        const item = items[i]
        if (item.type.startsWith('image/')) {
          const file = item.getAsFile()
          if (file) {
            e.preventDefault()
            const range = saveSelection(root)
            try {
              const url = await uploadToCloudinary(file)
              const fig = insertFigureImageAtSelection(root, range, {
                src: url,
                alt: file.name.replace(/\.[^/.]+$/, '') || '',
                caption: '',
                width: 100,
                align: 'center',
              })
              selectFigure(fig)
              emitChange(true)
            } catch {
              // handled by uploadError
            }
            return
          }
        }
      }
    }

    // Sanitize pasted HTML so external formatting doesn't break article typography
    const html = e.clipboardData?.getData('text/html')
    if (html) {
      e.preventDefault()
      const cleanHtml = sanitizePastedHtml(html)
      const sel = window.getSelection()
      if (sel && sel.rangeCount > 0) {
        const range = sel.getRangeAt(0)
        range.deleteContents()
        const frag = range.createContextualFragment(cleanHtml)
        range.insertNode(frag)
        range.collapse(false)
        sel.removeAllRanges()
        sel.addRange(range)
      }
      emitChange(true)
    }
  }

  const handleEditorDrop = async (e: React.DragEvent<HTMLDivElement>) => {
    const files = e.dataTransfer?.files
    if (!files || files.length === 0) return
    const imageFile = Array.from(files).find((f) => f.type.startsWith('image/'))
    if (!imageFile) return

    e.preventDefault()
    const root = editorRef.current
    if (!root) return

    try {
      const url = await uploadToCloudinary(imageFile)
      const fig = insertFigureImageAtSelection(root, savedRangeRef.current, {
        src: url,
        alt: imageFile.name.replace(/\.[^/.]+$/, '') || '',
        caption: '',
        width: 100,
        align: 'center',
      })
      selectFigure(fig)
      emitChange(true)
    } catch {
      // handled by uploadError
    }
  }

  const keepSelectionMouseDown = (e: React.MouseEvent) => {
    e.preventDefault()
  }

  const toolbarBtnBase =
    'p-1.5 rounded-2xl text-xs font-bold transition-all cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed'
  const toolbarBtnActive = 'bg-[#0056D2] text-white shadow-xs'
  const toolbarBtnIdle = 'text-muted-foreground hover:bg-secondary hover:text-foreground'

  return (
    <div className="space-y-3">
      {/* Sticky Rich Text Formatting Toolbar */}
      <div className="sticky top-28 z-10 flex flex-wrap items-center gap-1 p-2 rounded-2xl border border-border/90 bg-card/95 backdrop-blur shadow-2xs">
        {/* Inline Formatting Group */}
        <div className="flex items-center gap-0.5 border-r border-border/70 pr-1.5 mr-1">
          <button
            type="button"
            onMouseDown={keepSelectionMouseDown}
            onClick={() => handleInline('strong')}
            className={`${toolbarBtnBase} ${active.bold ? toolbarBtnActive : toolbarBtnIdle}`}
            title="Bold (Ctrl+B / Cmd+B)"
            aria-label="Bold"
            aria-pressed={active.bold}
          >
            <Bold className="w-4 h-4" />
          </button>
          <button
            type="button"
            onMouseDown={keepSelectionMouseDown}
            onClick={() => handleInline('em')}
            className={`${toolbarBtnBase} ${active.italic ? toolbarBtnActive : toolbarBtnIdle}`}
            title="Italic (Ctrl+I / Cmd+I)"
            aria-label="Italic"
            aria-pressed={active.italic}
          >
            <Italic className="w-4 h-4" />
          </button>
          <button
            type="button"
            onMouseDown={keepSelectionMouseDown}
            onClick={() => handleInline('u')}
            className={`${toolbarBtnBase} ${active.underline ? toolbarBtnActive : toolbarBtnIdle}`}
            title="Underline (Ctrl+U / Cmd+U)"
            aria-label="Underline"
            aria-pressed={active.underline}
          >
            <UnderlineIcon className="w-4 h-4" />
          </button>
          <button
            type="button"
            onMouseDown={keepSelectionMouseDown}
            onClick={() => handleInline('s')}
            className={`${toolbarBtnBase} ${active.strike ? toolbarBtnActive : toolbarBtnIdle}`}
            title="Strikethrough"
            aria-label="Strikethrough"
            aria-pressed={active.strike}
          >
            <Strikethrough className="w-4 h-4" />
          </button>
          <button
            type="button"
            onMouseDown={keepSelectionMouseDown}
            onClick={() => handleInline('code')}
            className={`${toolbarBtnBase} ${active.code ? toolbarBtnActive : toolbarBtnIdle}`}
            title="Inline Code"
            aria-label="Inline Code"
            aria-pressed={active.code}
          >
            <Code className="w-4 h-4" />
          </button>
          <button
            type="button"
            onMouseDown={keepSelectionMouseDown}
            onClick={() => runCommand((root) => clearSelectionFormatting(root))}
            className={`${toolbarBtnBase} ${toolbarBtnIdle}`}
            title="Clear Inline Formatting"
            aria-label="Clear Inline Formatting"
          >
            <RemoveFormatting className="w-4 h-4" />
          </button>
        </div>

        {/* Headings & Block Types */}
        <div className="flex items-center gap-0.5 border-r border-border/70 pr-1.5 mr-1">
          <button
            type="button"
            onMouseDown={keepSelectionMouseDown}
            onClick={() => handleBlock('p')}
            className={`${toolbarBtnBase} ${active.block === 'p' ? toolbarBtnActive : toolbarBtnIdle}`}
            title="Normal Paragraph"
            aria-label="Normal Paragraph"
          >
            <Pilcrow className="w-4 h-4" />
          </button>
          <button
            type="button"
            onMouseDown={keepSelectionMouseDown}
            onClick={() => handleBlock('h1')}
            className={`${toolbarBtnBase} ${active.block === 'h1' ? toolbarBtnActive : toolbarBtnIdle}`}
            title="Heading 1"
            aria-label="Heading 1"
          >
            <Heading1 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onMouseDown={keepSelectionMouseDown}
            onClick={() => handleBlock('h2')}
            className={`${toolbarBtnBase} ${active.block === 'h2' ? toolbarBtnActive : toolbarBtnIdle}`}
            title="Heading 2"
            aria-label="Heading 2"
          >
            <Heading2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onMouseDown={keepSelectionMouseDown}
            onClick={() => handleBlock('h3')}
            className={`${toolbarBtnBase} ${active.block === 'h3' ? toolbarBtnActive : toolbarBtnIdle}`}
            title="Heading 3"
            aria-label="Heading 3"
          >
            <Heading3 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onMouseDown={keepSelectionMouseDown}
            onClick={() => handleBlock('h4')}
            className={`${toolbarBtnBase} ${active.block === 'h4' ? toolbarBtnActive : toolbarBtnIdle}`}
            title="Heading 4"
            aria-label="Heading 4"
          >
            <Heading4 className="w-4 h-4" />
          </button>
        </div>

        {/* Lists, Quotes, Code Block & Divider */}
        <div className="flex items-center gap-0.5 border-r border-border/70 pr-1.5 mr-1">
          <button
            type="button"
            onMouseDown={keepSelectionMouseDown}
            onClick={() => handleList('ul')}
            className={`${toolbarBtnBase} ${active.block === 'ul' ? toolbarBtnActive : toolbarBtnIdle}`}
            title="Bullet List"
            aria-label="Bullet List"
          >
            <List className="w-4 h-4" />
          </button>
          <button
            type="button"
            onMouseDown={keepSelectionMouseDown}
            onClick={() => handleList('ol')}
            className={`${toolbarBtnBase} ${active.block === 'ol' ? toolbarBtnActive : toolbarBtnIdle}`}
            title="Numbered List"
            aria-label="Numbered List"
          >
            <ListOrdered className="w-4 h-4" />
          </button>
          <button
            type="button"
            onMouseDown={keepSelectionMouseDown}
            onClick={() => handleBlock('blockquote')}
            className={`${toolbarBtnBase} ${
              active.block === 'blockquote' ? toolbarBtnActive : toolbarBtnIdle
            }`}
            title="Blockquote"
            aria-label="Blockquote"
          >
            <Quote className="w-4 h-4" />
          </button>
          <button
            type="button"
            onMouseDown={keepSelectionMouseDown}
            onClick={() => handleBlock('pre')}
            className={`${toolbarBtnBase} ${active.block === 'pre' ? toolbarBtnActive : toolbarBtnIdle}`}
            title="Code Block"
            aria-label="Code Block"
          >
            <FileCode className="w-4 h-4" />
          </button>
          <button
            type="button"
            onMouseDown={keepSelectionMouseDown}
            onClick={() => runCommand((root) => insertHorizontalDivider(root))}
            className={`${toolbarBtnBase} ${toolbarBtnIdle}`}
            title="Horizontal Divider Line"
            aria-label="Horizontal Divider Line"
          >
            <Minus className="w-4 h-4" />
          </button>
        </div>

        {/* Text Alignment */}
        <div className="flex items-center gap-0.5 border-r border-border/70 pr-1.5 mr-1">
          <button
            type="button"
            onMouseDown={keepSelectionMouseDown}
            onClick={() => handleAlign('left')}
            className={`${toolbarBtnBase} ${active.align === 'left' ? toolbarBtnActive : toolbarBtnIdle}`}
            title="Align Left"
            aria-label="Align Left"
          >
            <AlignLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onMouseDown={keepSelectionMouseDown}
            onClick={() => handleAlign('center')}
            className={`${toolbarBtnBase} ${active.align === 'center' ? toolbarBtnActive : toolbarBtnIdle}`}
            title="Align Center"
            aria-label="Align Center"
          >
            <AlignCenter className="w-4 h-4" />
          </button>
          <button
            type="button"
            onMouseDown={keepSelectionMouseDown}
            onClick={() => handleAlign('right')}
            className={`${toolbarBtnBase} ${active.align === 'right' ? toolbarBtnActive : toolbarBtnIdle}`}
            title="Align Right"
            aria-label="Align Right"
          >
            <AlignRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            onMouseDown={keepSelectionMouseDown}
            onClick={() => handleAlign('justify')}
            className={`${toolbarBtnBase} ${active.align === 'justify' ? toolbarBtnActive : toolbarBtnIdle}`}
            title="Justify Text"
            aria-label="Justify Text"
          >
            <AlignJustify className="w-4 h-4" />
          </button>
        </div>

        {/* Links, Table & Inline Image Upload */}
        <div className="flex items-center gap-1">
          <button
            type="button"
            onMouseDown={keepSelectionMouseDown}
            onClick={openLinkDialog}
            className={`${toolbarBtnBase} ${active.link ? toolbarBtnActive : toolbarBtnIdle}`}
            title="Insert or Edit Link (Ctrl+K / Cmd+K)"
            aria-label="Insert or Edit Link"
          >
            <LinkIcon className="w-4 h-4" />
          </button>

          {active.link && (
            <button
              type="button"
              onMouseDown={keepSelectionMouseDown}
              onClick={() => runCommand((root) => removeHyperlink(root))}
              className="p-1.5 rounded-2xl text-xs font-bold text-muted-foreground hover:bg-red-500/10 hover:text-red-500 cursor-pointer transition-all"
              title="Remove Link"
              aria-label="Remove Link"
            >
              <Unlink className="w-4 h-4" />
            </button>
          )}

          <button
            type="button"
            onMouseDown={keepSelectionMouseDown}
            onClick={() => runCommand((root) => insertTableBlock(root, 3, 3))}
            className={`${toolbarBtnBase} ${active.inTable ? toolbarBtnActive : toolbarBtnIdle}`}
            title="Insert Table"
            aria-label="Insert Table"
          >
            <TableIcon className="w-4 h-4" />
          </button>

          <button
            type="button"
            onMouseDown={keepSelectionMouseDown}
            onClick={() => {
              if (editorRef.current) {
                savedRangeRef.current = saveSelection(editorRef.current) || savedRangeRef.current
              }
              fileInputRef.current?.click()
            }}
            disabled={isUploading}
            className="inline-flex items-center gap-1.5 rounded-2xl border border-border bg-card px-2.5 py-1.5 text-xs font-bold text-foreground hover:bg-secondary transition-colors shadow-2xs cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ml-1"
            title="Insert image at current cursor position"
          >
            <ImagePlus className="w-3.5 h-3.5 text-[#0056D2]" />
            <span>Insert Image</span>
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif"
            onChange={handleFileSelect}
            className="hidden"
          />
        </div>

        {/* Undo / Redo */}
        <div className="flex items-center gap-0.5 ml-auto">
          <button
            type="button"
            onMouseDown={keepSelectionMouseDown}
            onClick={handleUndo}
            disabled={!canUndo}
            className={`${toolbarBtnBase} ${toolbarBtnIdle}`}
            title="Undo (Ctrl+Z / Cmd+Z)"
            aria-label="Undo"
          >
            <Undo className="w-4 h-4" />
          </button>
          <button
            type="button"
            onMouseDown={keepSelectionMouseDown}
            onClick={handleRedo}
            disabled={!canRedo}
            className={`${toolbarBtnBase} ${toolbarBtnIdle}`}
            title="Redo (Ctrl+Y / Cmd+Shift+Z)"
            aria-label="Redo"
          >
            <Redo className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Contextual Active Link Inspector Bar */}
      {active.link && !showLinkModal && (
        <div className="flex flex-wrap items-center gap-2 px-3 py-2 rounded-2xl border border-[#0056D2]/30 bg-[#0056D2]/5 text-xs">
          <LinkIcon className="w-3.5 h-3.5 text-[#0056D2] shrink-0" />
          <a
            href={active.linkHref}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#0056D2] dark:text-[#60A5FA] underline truncate max-w-xs sm:max-w-md font-medium inline-flex items-center gap-1"
            title={active.linkHref}
          >
            <span className="truncate">{active.linkHref}</span>
            <ExternalLink className="w-3 h-3 shrink-0" />
          </a>
          <div className="flex items-center gap-1.5 ml-auto">
            <button
              type="button"
              onMouseDown={keepSelectionMouseDown}
              onClick={openLinkDialog}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-2xl border border-border bg-card hover:bg-secondary cursor-pointer font-semibold"
            >
              <Pencil className="w-3 h-3" />
              <span>Edit Link</span>
            </button>
            <button
              type="button"
              onMouseDown={keepSelectionMouseDown}
              onClick={() => runCommand((root) => removeHyperlink(root))}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-2xl border border-red-500/30 text-red-500 hover:bg-red-500/10 cursor-pointer font-semibold"
            >
              <Unlink className="w-3 h-3" />
              <span>Remove</span>
            </button>
          </div>
        </div>
      )}

      {/* Contextual Table Controls */}
      {active.inTable && (
        <div className="flex flex-wrap items-center gap-2 px-3 py-2 rounded-2xl border border-border bg-card text-xs">
          <span className="font-mono font-semibold text-muted-foreground">Table:</span>
          <button
            type="button"
            onMouseDown={keepSelectionMouseDown}
            onClick={() => runCommand((root) => modifyActiveTable(root, 'addRow'))}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-2xl border border-border hover:bg-secondary cursor-pointer font-semibold"
          >
            <Plus className="w-3 h-3" />
            <span>Add Row</span>
          </button>
          <button
            type="button"
            onMouseDown={keepSelectionMouseDown}
            onClick={() => runCommand((root) => modifyActiveTable(root, 'addCol'))}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-2xl border border-border hover:bg-secondary cursor-pointer font-semibold"
          >
            <Plus className="w-3 h-3" />
            <span>Add Column</span>
          </button>
          <button
            type="button"
            onMouseDown={keepSelectionMouseDown}
            onClick={() => runCommand((root) => modifyActiveTable(root, 'deleteTable'))}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-2xl border border-red-500/30 text-red-500 hover:bg-red-500/10 cursor-pointer font-semibold ml-auto"
          >
            <Trash2 className="w-3 h-3" />
            <span>Delete Table</span>
          </button>
        </div>
      )}

      {/* Selected Image Inspector */}
      {selectedFigure && (
        <EditorImageInspector
          figure={selectedFigure}
          onUploadFile={uploadToCloudinary}
          onMutate={() => emitChange(true)}
          onRemove={() => {
            selectedFigure.remove()
            selectFigure(null)
            emitChange(true)
          }}
          onClose={() => selectFigure(null)}
        />
      )}

      {/* Cloudinary Progress & Errors */}
      {isUploading && (
        <div className="flex items-center gap-3 p-3 rounded-2xl border border-[#0056D2]/30 bg-[#0056D2]/10 text-[#0056D2] dark:text-foreground text-xs">
          <Loader2 className="h-4 w-4 animate-spin shrink-0 text-[#0056D2]" />
          <div className="flex-1 space-y-1">
            <div className="flex items-center justify-between font-semibold">
              <span>Uploading image to Cloudinary…</span>
              <span>{uploadProgress}%</span>
            </div>
            <div className="h-1.5 w-full bg-secondary rounded-2xl overflow-hidden">
              <div
                className="h-full bg-[#0056D2] transition-all duration-200"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
          </div>
        </div>
      )}

      {uploadError && (
        <div className="p-3 rounded-2xl border border-red-500/30 bg-red-500/10 text-red-500 text-xs flex items-center justify-between">
          <span>Upload error: {uploadError}</span>
          <button
            type="button"
            onClick={() => setUploadError('')}
            className="text-red-400 hover:text-red-300 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Link Input Modal */}
      {showLinkModal && (
        <div className="p-3 rounded-2xl border border-border bg-card shadow-lg flex items-center gap-2 max-w-md">
          <input
            ref={linkInputRef}
            type="url"
            placeholder="https://example.com"
            value={linkUrl}
            onChange={(e) => setLinkUrl(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault()
                e.stopPropagation()
                applyLink()
              } else if (e.key === 'Escape') {
                e.preventDefault()
                e.stopPropagation()
                setShowLinkModal(false)
                editorRef.current?.focus()
              }
            }}
            className="flex-1 px-3 py-1.5 text-xs rounded-2xl border border-border bg-background text-foreground focus:outline-none focus:border-[#0056D2]"
          />
          <button
            type="button"
            onClick={applyLink}
            className="px-3 py-1.5 text-xs font-bold bg-[#0056D2] text-white rounded-2xl hover:bg-[#0044a8] cursor-pointer transition-colors"
          >
            Apply Link
          </button>
          <button
            type="button"
            onClick={() => {
              setShowLinkModal(false)
              editorRef.current?.focus()
            }}
            className="p-1.5 text-muted-foreground hover:text-foreground cursor-pointer"
            title="Cancel (Esc)"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Independent Native ContentEditable Canvas */}
      <div className="border border-border/80 rounded-2xl bg-card overflow-hidden shadow-2xs">
        <div
          ref={editorRef}
          contentEditable
          suppressContentEditableWarning
          role="textbox"
          aria-multiline="true"
          aria-label="Article content editor"
          data-placeholder={placeholder}
          onInput={handleEditorInput}
          onKeyDown={handleEditorKeyDown}
          onClick={handleEditorClick}
          onPaste={handleEditorPaste}
          onDrop={handleEditorDrop}
          className="article-editor-content cursor-text focus:outline-none min-h-[380px] p-4 sm:p-6 text-foreground font-light text-base leading-relaxed"
        />
      </div>
    </div>
  )
}
