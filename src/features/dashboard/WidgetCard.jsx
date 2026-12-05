import { Suspense, useRef, useState } from 'react'
import { GripVertical, MoreVertical, EyeOff, Copy, Trash2, Settings2, Maximize2, Minimize2, ChevronUp, ChevronDown, Eye, MoveDiagonal2 } from 'lucide-react'
import { useDashboard } from '../../contexts/dashboardContext'
import { DropdownMenu, DropdownMenuItem } from '../../components/ui/DropdownMenu'
import { Button } from '../../components/ui/Button'
import { Dialog } from '../../components/ui/Dialog'
import { ConfirmDialog } from '../../components/ui/ConfirmDialog'
import { Tooltip } from '../../components/ui/Tooltip'

const SIZE_LABEL = { sm: 'Small', md: 'Medium', lg: 'Large' }
const SIZE_CYCLE = ['sm', 'md', 'lg']

const MIN_W = 240, MIN_H = 140, MAX_W = 2400, MAX_H = 1600
const KEY_STEP = 16, KEY_STEP_LARGE = 64
const DEFAULT_BASIS = { sm: 300, md: 460, lg: 720 }

function clamp(v, min, max) {
  return Math.min(max, Math.max(min, v))
}

export function WidgetCard({
  widget,
  def,
  index,
  total,
  isMobile = false,
  draggable = true,
  onDragStart,
  onDragOver,
  onDrop,
  onDragEnd,
  isDragging,
  isDragTarget,
}) {
  const { updateWidget, updateWidgetSettings, toggleWidgetHidden, duplicateWidget, removeWidget, moveWidget } = useDashboard()
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [confirmRemove, setConfirmRemove] = useState(false)
  const [draft, setDraft] = useState(null)
  const resizeRef = useRef(null)
  const lastDraftRef = useRef(null)
  const sectionRef = useRef(null)

  if (!def) return null
  const Component = def.Component
  const SettingsComponent = def.SettingsComponent
  const Icon = def.icon

  const sizes = def.sizes || SIZE_CYCLE

  // Discrete size preset (web only); clears any freeform px size.
  const resize = () => {
    const current = sizes.includes(widget.size) ? sizes.indexOf(widget.size) : 0
    const next = sizes[(current + 1) % sizes.length]
    updateWidget(widget.id, { size: next, w: null, h: null })
  }

  const persistedW = typeof widget.w === 'number' ? widget.w : null
  const persistedH = typeof widget.h === 'number' ? widget.h : null
  const sizeKey = SIZE_CYCLE.includes(widget.size) ? widget.size : 'md'

  const curW = draft?.w ?? persistedW
  const curH = draft?.h ?? persistedH

  let sectionStyle
  if (isMobile) {
    sectionStyle = { width: '100%' }
  } else if (curW != null || curH != null) {
    sectionStyle = { width: curW ?? undefined, height: curH ?? undefined, flex: '0 0 auto', maxWidth: '100%', minWidth: 0, minHeight: MIN_H }
  } else {
    sectionStyle = { flex: `1 1 ${DEFAULT_BASIS[sizeKey] ?? DEFAULT_BASIS.md}px`, maxWidth: '100%', minWidth: 0 }
  }

  // Freeform resize (web only).
  const onResizePointerDown = (e) => {
    if (isMobile) return
    e.preventDefault()
    e.stopPropagation()
    const rect = sectionRef.current?.getBoundingClientRect()
    const startW = curW ?? Math.round(rect?.width ?? MIN_W)
    const startH = curH ?? Math.round(rect?.height ?? MIN_H)
    resizeRef.current = { pointerId: e.pointerId, startX: e.clientX, startY: e.clientY, startW, startH }
    try { e.currentTarget.setPointerCapture?.(e.pointerId) } catch { /* ignore */ }
    setDraft({ w: startW, h: startH })
    if (typeof document !== 'undefined') document.body.style.userSelect = 'none'
  }

  const onResizePointerMove = (e) => {
    if (isMobile) return
    const d = resizeRef.current
    if (!d || e.pointerId !== d.pointerId) return
    e.preventDefault()
    const maxW = Math.max(MIN_W, (window.innerWidth || MAX_W) - 24)
    const w = clamp(Math.round(d.startW + (e.clientX - d.startX)), MIN_W, Math.min(MAX_W, maxW))
    const h = clamp(Math.round(d.startH + (e.clientY - d.startY)), MIN_H, MAX_H)
    lastDraftRef.current = { w, h }
    setDraft({ w, h })
  }

  const onResizePointerUp = (e) => {
    if (isMobile) return
    const d = resizeRef.current
    if (!d) return
    resizeRef.current = null
    try { e.currentTarget.releasePointerCapture?.(d.pointerId) } catch { /* ignore */ }
    if (typeof document !== 'undefined') document.body.style.userSelect = ''
    const final = lastDraftRef.current
    if (final) updateWidget(widget.id, { w: final.w, h: final.h })
    lastDraftRef.current = null
    setDraft(null)
  }

  const onResizeKeyDown = (e) => {
    if (isMobile) return
    const step = e.shiftKey ? KEY_STEP_LARGE : KEY_STEP
    const rect = sectionRef.current?.getBoundingClientRect()
    const baseW = curW ?? Math.round(rect?.width ?? MIN_W)
    const baseH = curH ?? Math.round(rect?.height ?? MIN_H)
    let w = baseW
    let h = baseH
    switch (e.key) {
      case 'ArrowRight': w += step; break
      case 'ArrowLeft': w -= step; break
      case 'ArrowDown': h += step; break
      case 'ArrowUp': h -= step; break
      default: return
    }
    e.preventDefault()
    e.stopPropagation()
    updateWidget(widget.id, { w: clamp(w, MIN_W, MAX_W), h: clamp(h, MIN_H, MAX_H) })
  }

  const title = widget.title || def.name

  return (
    <section
      ref={sectionRef}
      className={`glass group relative flex min-h-[180px] min-w-0 flex-col p-4 transition-shadow duration-200 ${
        isDragging ? 'opacity-50' : ''
      } ${isDragTarget ? 'ring-2 ring-indigo-500/60' : ''}`}
      style={sectionStyle}
      onDragOver={(e) => { if (!isMobile) { e.preventDefault(); if (e.dataTransfer) e.dataTransfer.dropEffect = 'move'; onDragOver?.(widget.id) } }}
      onDrop={(e) => { if (!isMobile) { e.preventDefault(); onDrop?.(widget.id, e) } }}
      onDragEnd={(e) => { if (!isMobile) onDragEnd?.(e) }}
      aria-label={`${title} widget`}
    >
      {/* Header */}
      <header className="mb-2 flex items-center gap-1.5">
        {!isMobile ? (
          <button
            type="button"
            draggable={draggable}
            onDragStart={(e) => { e.dataTransfer.setData('text/plain', widget.id); e.dataTransfer.effectAllowed = 'move'; onDragStart?.(widget.id) }}
            className="cursor-grab rounded-lg p-1 text-neutral-400 transition-colors hover:bg-neutral-900/5 hover:text-neutral-600 active:cursor-grabbing dark:hover:bg-white/10"
            aria-label={`Drag to reorder ${title}`}
            title="Drag to reorder"
          >
            <GripVertical className="h-4 w-4" />
          </button>
        ) : null}
        {Icon && <Icon className="h-4 w-4 shrink-0 text-neutral-400" />}
        <h2 className="min-w-0 flex-1 truncate text-sm font-semibold text-neutral-800 dark:text-neutral-100">{title}</h2>

        {/* Keyboard-accessible reorder */}
        {!isMobile ? (
          <div className="flex shrink-0 items-center opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100">
            <Tooltip label="Move up">
              <Button variant="ghost" size="icon-sm" aria-label={`Move ${title} up`} disabled={index === 0} onClick={() => moveWidget(widget.id, -1)}>
                <ChevronUp className="h-3.5 w-3.5" />
              </Button>
            </Tooltip>
            <Tooltip label="Move down">
              <Button variant="ghost" size="icon-sm" aria-label={`Move ${title} down`} disabled={index === total - 1} onClick={() => moveWidget(widget.id, 1)}>
                <ChevronDown className="h-3.5 w-3.5" />
              </Button>
            </Tooltip>
          </div>
        ) : null}

        <DropdownMenu
          align="end"
          trigger={
            <Button variant="ghost" size="icon-sm" aria-label={`${title} options`}>
              <MoreVertical className="h-4 w-4" />
            </Button>
          }
        >
          {SettingsComponent && (
            <DropdownMenuItem icon={Settings2} onClick={() => setSettingsOpen(true)}>Configure</DropdownMenuItem>
          )}
          <DropdownMenuItem icon={widget.hidden ? Eye : EyeOff} onClick={() => toggleWidgetHidden(widget.id)}>
            {widget.hidden ? 'Show' : 'Hide'}
          </DropdownMenuItem>
          {def.canDuplicate && <DropdownMenuItem icon={Copy} onClick={() => duplicateWidget(widget.id)}>Duplicate</DropdownMenuItem>}
          {!isMobile && sizes.length > 1 ? (
            <DropdownMenuItem icon={widget.size === 'lg' ? Minimize2 : Maximize2} onClick={resize}>
              Resize ({SIZE_LABEL[widget.size] || 'Medium'})
            </DropdownMenuItem>
          ) : null}
          <DropdownMenuItem icon={Trash2} danger onClick={() => setConfirmRemove(true)}>Remove</DropdownMenuItem>
        </DropdownMenu>
      </header>

      {/* Body */}
      <div className="min-h-0 flex-1 overflow-auto min-w-0">
        <Suspense fallback={<div className="h-24 animate-pulse rounded-xl bg-neutral-200 dark:bg-white/5" />}>
          <Component
            widget={widget}
            settings={widget.settings || {}}
            onSettingsChange={(patch) => updateWidgetSettings(widget.id, patch)}
          />
        </Suspense>
      </div>

      {/* Freeform resize handle (web only) */}
      {!isMobile ? (
        <button
          type="button"
          draggable={false}
          onDragStart={(e) => e.preventDefault()}
          onPointerDown={onResizePointerDown}
          onPointerMove={onResizePointerMove}
          onPointerUp={onResizePointerUp}
          onPointerCancel={onResizePointerUp}
          onKeyDown={onResizeKeyDown}
          className="absolute bottom-1 right-1 z-10 flex h-5 w-5 cursor-nwse-resize touch-none select-none items-center justify-center rounded-md text-neutral-400 opacity-0 transition-opacity hover:text-neutral-700 focus-visible:opacity-100 group-hover:opacity-100 dark:hover:text-neutral-200"
          style={{ touchAction: 'none' }}
          aria-label={`Resize ${title}. Drag, or use arrow keys (hold Shift for larger steps).`}
          title="Resize"
        >
          <MoveDiagonal2 className="h-3.5 w-3.5" />
        </button>
      ) : null}

      {/* Settings dialog */}
      {SettingsComponent && (
        <Dialog open={settingsOpen} onClose={() => setSettingsOpen(false)} title={`${title} settings`} size="sm">
          <Suspense fallback={<div className="h-16 animate-pulse rounded-xl bg-neutral-200 dark:bg-white/5" />}>
            <SettingsComponent
              widget={widget}
              settings={widget.settings || {}}
              onSettingsChange={(patch) => updateWidgetSettings(widget.id, patch)}
            />
          </Suspense>
        </Dialog>
      )}

      <ConfirmDialog
        open={confirmRemove}
        title={`Remove ${title}?`}
        message="This removes the widget from your dashboard. Its saved data stays on this device unless you delete it separately."
        confirmLabel="Remove"
        danger
        onConfirm={() => { setConfirmRemove(false); removeWidget(widget.id) }}
        onCancel={() => setConfirmRemove(false)}
      />
    </section>
  )
}

export default WidgetCard
