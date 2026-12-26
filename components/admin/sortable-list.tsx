"use client"

import React, { useState, useEffect } from "react"
import Link from "next/link"
import Image from "next/image"
import { GripVertical, ArrowUp, ArrowDown, Check, Loader2, Edit, ExternalLink } from "lucide-react"
import { updateItemsSortOrder } from "@/app/actions/reorder"

export interface SortableItem {
  id: string
  title: string
  subtitle?: string
  dateLabel?: string
  image?: string | null
  badge?: string
  tags?: string[]
  editUrl: string
  viewUrl?: string
  sortOrder?: number
}

interface SortableListProps {
  initialItems: SortableItem[]
  table: string
  emptyMessage?: string
}

export default function SortableList({
  initialItems,
  table,
  emptyMessage = "No items added yet.",
}: SortableListProps) {
  const [items, setItems] = useState<SortableItem[]>(initialItems)
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null)
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null)
  const [saving, setSaving] = useState(false)
  const [justSaved, setJustSaved] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)

  // Sync if initialItems change from server
  useEffect(() => {
    setItems(initialItems)
  }, [initialItems])

  // Save new order to Supabase
  const persistOrder = async (newItems: SortableItem[]) => {
    setSaving(true)
    setJustSaved(false)
    setSaveError(null)

    const payload = newItems.map((item, idx) => ({
      id: item.id,
      sort_order: idx,
    }))

    const result = await updateItemsSortOrder(table, payload)

    setSaving(false)
    if (result.success) {
      setJustSaved(true)
      setTimeout(() => setJustSaved(false), 2500)
    } else {
      setSaveError(result.error || "Failed to save sort order.")
    }
  }

  // Handle Drag Start
  const handleDragStart = (index: number) => {
    setDraggedIndex(index)
  }

  // Handle Drag Over
  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault()
    if (dragOverIndex !== index) {
      setDragOverIndex(index)
    }
  }

  // Handle Drop
  const handleDrop = (dropIndex: number) => {
    if (draggedIndex === null || draggedIndex === dropIndex) {
      setDraggedIndex(null)
      setDragOverIndex(null)
      return
    }

    const updated = [...items]
    const [movedItem] = updated.splice(draggedIndex, 1)
    updated.splice(dropIndex, 0, movedItem)

    setItems(updated)
    setDraggedIndex(null)
    setDragOverIndex(null)
    persistOrder(updated)
  }

  // Handle Move Up
  const moveItem = (index: number, direction: "up" | "down") => {
    const targetIndex = direction === "up" ? index - 1 : index + 1
    if (targetIndex < 0 || targetIndex >= items.length) return

    const updated = [...items]
    const [movedItem] = updated.splice(index, 1)
    updated.splice(targetIndex, 0, movedItem)

    setItems(updated)
    persistOrder(updated)
  }

  if (!items.length) {
    return (
      <div className="bg-white dark:bg-card border border-border/80 rounded-2xl px-6 py-14 text-center">
        <p className="text-sm font-semibold text-foreground">No records found</p>
        <p className="text-xs text-muted-foreground mt-1">{emptyMessage}</p>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {/* Clean Status Hint */}
      <div className="flex items-center justify-between px-1 text-xs text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <GripVertical className="w-3.5 h-3.5 text-muted-foreground" />
          Drag rows or use arrows to reorder.
        </span>

        {saving && (
          <span className="inline-flex items-center gap-1.5 text-[#0056D2] font-medium">
            <Loader2 className="w-3 h-3 animate-spin" /> Saving order…
          </span>
        )}

        {justSaved && (
          <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-medium">
            <Check className="w-3.5 h-3.5" /> Order saved
          </span>
        )}

        {saveError && (
          <span className="inline-flex items-center gap-1 text-red-500 font-medium">
            {saveError}
          </span>
        )}
      </div>

      {/* Clean Single-Container Table-Style Reorderable List */}
      <div className="bg-white dark:bg-card border border-border/80 rounded-2xl overflow-hidden divide-y divide-border/60">
        {items.map((item, idx) => {
          const isDragging = draggedIndex === idx
          const isOver = dragOverIndex === idx
          const orderNumber = idx + 1

          return (
            <div
              key={item.id || idx}
              draggable
              onDragStart={() => handleDragStart(idx)}
              onDragOver={(e) => handleDragOver(e, idx)}
              onDragEnd={() => {
                setDraggedIndex(null)
                setDragOverIndex(null)
              }}
              onDrop={() => handleDrop(idx)}
              className={`group px-4 py-3 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3 select-none ${
                isDragging
                  ? "opacity-40 bg-secondary/40"
                  : isOver
                  ? "bg-[#0056D2]/5"
                  : "hover:bg-slate-50/70 dark:hover:bg-secondary/30"
              }`}
            >
              {/* Left Column: Drag Handle + Order + Thumbnail + Details */}
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <div className="flex items-center gap-0.5 shrink-0">
                  <div
                    className="p-1 rounded-2xl text-muted-foreground hover:text-foreground cursor-grab active:cursor-grabbing transition-colors"
                    title="Drag to reorder"
                  >
                    <GripVertical className="w-4 h-4" />
                  </div>

                  <div className="flex flex-col">
                    <button
                      type="button"
                      disabled={idx === 0 || saving}
                      onClick={() => moveItem(idx, "up")}
                      className="p-0.5 rounded-2xl text-muted-foreground hover:text-foreground disabled:opacity-20 cursor-pointer transition-colors"
                      title="Move Up"
                    >
                      <ArrowUp className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === items.length - 1 || saving}
                      onClick={() => moveItem(idx, "down")}
                      className="p-0.5 rounded-2xl text-muted-foreground hover:text-foreground disabled:opacity-20 cursor-pointer transition-colors"
                      title="Move Down"
                    >
                      <ArrowDown className="w-3 h-3" />
                    </button>
                  </div>
                </div>

                <span
                  className="text-xs font-mono text-muted-foreground w-6 text-center shrink-0"
                  title={`Position #${orderNumber}`}
                >
                  {orderNumber}
                </span>

                {item.image && (
                  <div className="relative w-10 h-10 rounded-2xl overflow-hidden bg-secondary shrink-0 border border-border/70">
                    <Image
                      src={item.image}
                      alt={item.title}
                      fill
                      sizes="40px"
                      className="object-cover"
                    />
                  </div>
                )}

                <div className="min-w-0 space-y-0.5 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <Link
                      href={item.editUrl}
                      className="text-sm font-semibold text-foreground hover:text-[#0056D2] transition-colors truncate"
                    >
                      {item.title}
                    </Link>

                    {item.badge && (
                      <span className="text-[11px] font-medium text-muted-foreground">
                        · {item.badge}
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
                    {item.subtitle && <span>{item.subtitle}</span>}
                    {item.subtitle && item.dateLabel && <span>·</span>}
                    {item.dateLabel && <span className="font-mono text-[11px]">{item.dateLabel}</span>}
                  </div>
                </div>
              </div>

              {/* Right Column: Clean Actions */}
              <div className="flex items-center justify-end gap-2 shrink-0">
                {item.viewUrl && (
                  <Link
                    href={item.viewUrl}
                    target="_blank"
                    className="p-1.5 rounded-2xl text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
                    title="View public page"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </Link>
                )}

                <Link
                  href={item.editUrl}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-2xl border border-border bg-background hover:bg-secondary text-foreground transition-colors"
                >
                  <Edit className="w-3.5 h-3.5 text-muted-foreground" />
                  <span>Edit</span>
                </Link>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
