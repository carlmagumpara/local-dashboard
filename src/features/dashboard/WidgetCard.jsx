import { Suspense, useState } from 'react'
import { GripVertical, MoreVertical, EyeOff, Copy, Trash2, Settings2, Maximize2, Minimize2, ChevronUp, ChevronDown, Eye } from 'lucide-react'
import { useDashboard } from '../../contexts/dashboardContext'
import { DropdownMenu, DropdownMenuItem } from '../../components/ui/DropdownMenu'
import { Button } from '../../components/ui/Button'
import { Dialog } from '../../components/ui/Dialog'
import { ConfirmDialog } from '../../components/ui/ConfirmDialog'
import { Tooltip } from '../../components/ui/Tooltip'

const SIZE_LABEL = { sm: 'Small', md: 'Medium', lg: 'Large' }
const SIZE_CYCLE = ['sm', 'md', 'lg']

export function WidgetCard({
  widget,
  def,
  index,
  total,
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

  if (!def) return null
  const Component = def.Component
  const SettingsComponent = def.SettingsComponent
  const Icon = def.icon

  const resize = () => {
    const sizes = def.sizes || SIZE_CYCLE
    const current = sizes.includes(widget.size) ? sizes.indexOf(widget.size) : 0
    const next = sizes[(current + 1) % sizes.length]
    updateWidget(widget.id, { size: next })
  }

  const sizeClass =
    widget.size === 'lg'
      ? 'sm:col-span-2 lg:col-span-3 xl:col-span-4'
      : widget.size === 'md'
        ? 'sm:col-span-2'
        : ''

  const title = widget.title || def.name

  return (
    <section
      className={`glass group flex min-h-[180px] flex-col p-4 transition-shadow duration-200 ${sizeClass} ${
        isDragging ? 'opacity-50' : ''
      } ${isDragTarget ? 'ring-2 ring-indigo-500/60' : ''}`}
      onDragOver={(e) => { e.preventDefault(); if (e.dataTransfer) e.dataTransfer.dropEffect = 'move'; onDragOver?.(widget.id) }}
      onDrop={(e) => { e.preventDefault(); onDrop?.(widget.id, e) }}
      onDragEnd={onDragEnd}
      aria-label={`${title} widget`}
    >
      {/* Header */}
      <header className="mb-2 flex items-center gap-1.5">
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
        {Icon && <Icon className="h-4 w-4 shrink-0 text-neutral-400" />}
        <h2 className="min-w-0 flex-1 truncate text-sm font-semibold text-neutral-800 dark:text-neutral-100">{title}</h2>

        {/* Keyboard-accessible reorder */}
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
          {(def.sizes || SIZE_CYCLE).length > 1 && (
            <DropdownMenuItem icon={widget.size === 'lg' ? Minimize2 : Maximize2} onClick={resize}>
              Resize ({SIZE_LABEL[widget.size] || 'Medium'})
            </DropdownMenuItem>
          )}
          <DropdownMenuItem icon={Trash2} danger onClick={() => setConfirmRemove(true)}>Remove</DropdownMenuItem>
        </DropdownMenu>
      </header>

      {/* Body */}
      <div className="min-h-0 flex-1">
        <Suspense fallback={<div className="h-24 animate-pulse rounded-xl bg-neutral-200 dark:bg-white/5" />}>
          <Component
            widget={widget}
            settings={widget.settings || {}}
            onSettingsChange={(patch) => updateWidgetSettings(widget.id, patch)}
          />
        </Suspense>
      </div>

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
