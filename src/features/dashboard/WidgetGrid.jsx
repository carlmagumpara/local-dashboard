import { useState } from 'react'
import { useDashboard } from '../../contexts/dashboardContext'
import { getWidgetDefinition } from '../../data/widgetRegistry'
import { WidgetCard } from './WidgetCard'
import { LayoutGrid } from 'lucide-react'
import { Button } from '../../components/ui/Button'
import { useMediaQuery } from '../../hooks/useMediaQuery'

const noop = () => {}

export function WidgetGrid() {
  const { widgets, reorderWidgets } = useDashboard()
  const isMobile = useMediaQuery('(max-width: 639.98px)')
  const [draggingId, setDraggingId] = useState(null)
  const [targetId, setTargetId] = useState(null)

  const visible = widgets.filter((w) => !w.hidden)
  const hiddenCount = widgets.length - visible.length

  const handleDrop = (overId, event) => {
    if (isMobile) return
    const dragId = event?.dataTransfer?.getData('text/plain') || draggingId
    setDraggingId(null)
    setTargetId(null)
    if (!dragId || dragId === overId) return
    const ordered = widgets.map((w) => w.id)
    const from = ordered.indexOf(dragId)
    const to = ordered.indexOf(overId)
    if (from === -1 || to === -1) return
    ordered.splice(from, 1)
    ordered.splice(to, 0, dragId)
    reorderWidgets(ordered)
  }

  return (
    <div>
      {visible.length === 0 ? (
        <div className="glass flex flex-col items-center justify-center gap-3 p-10 text-center">
          <LayoutGrid className="h-8 w-8 text-neutral-400" />
          <p className="text-sm text-neutral-500">No visible widgets. Add one or unhide from settings.</p>
        </div>
      ) : (
        <div className={isMobile ? 'flex flex-col gap-4' : 'flex flex-wrap items-start gap-4'}>
          {visible.map((w, i) => (
            <WidgetCard
              key={w.id}
              widget={w}
              def={getWidgetDefinition(w.type)}
              index={i}
              total={visible.length}
              isMobile={isMobile}
              draggable={!isMobile}
              isDragging={draggingId === w.id}
              isDragTarget={targetId === w.id && draggingId !== w.id}
              onDragStart={isMobile ? noop : (id) => setDraggingId(id)}
              onDragOver={isMobile ? noop : (id) => setTargetId(id)}
              onDrop={isMobile ? noop : handleDrop}
              onDragEnd={isMobile ? noop : () => { setDraggingId(null); setTargetId(null) }}
            />
          ))}
        </div>
      )}
      {hiddenCount > 0 && (
        <p className="mt-3 text-center text-[11px] text-neutral-400">{hiddenCount} hidden widget{hiddenCount === 1 ? '' : 's'}</p>
      )}
    </div>
  )
}

export default WidgetGrid
