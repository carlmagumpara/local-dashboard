import { useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight, Plus, Trash2 } from 'lucide-react'
import { useDashboard } from '../../contexts/dashboardContext'
import { useLocalStorage } from '../../hooks/useLocalStorage'
import { Button } from '../ui/Button'
import { Input } from '../ui/Input'
import { Label } from '../ui/Label'
import { Select } from '../ui/Select'

function newId() {
  return `evt-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`
}

function dayKey(d) {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

function isSameDay(a, b) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate()
}

export function CalendarWidget() {
  const { settings } = useDashboard()
  const weekStart = settings.weekStart ?? 1
  const [events, setEvents] = useLocalStorage('calendar.events', [])
  const list = events || []

  const today = new Date()
  const [view, setView] = useState(() => new Date(today.getFullYear(), today.getMonth(), 1))
  const [selected, setSelected] = useState(() => dayKey(today))
  const [showAdd, setShowAdd] = useState(false)
  const [draft, setDraft] = useState({ title: '', time: '', note: '' })

  const weekdays = useMemo(() => {
    const names = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
    return [...names.slice(weekStart), ...names.slice(0, weekStart)]
  }, [weekStart])

  const cells = useMemo(() => {
    const year = view.getFullYear()
    const month = view.getMonth()
    const first = new Date(year, month, 1)
    const startOffset = (first.getDay() - weekStart + 7) % 7
    const daysInMonth = new Date(year, month + 1, 0).getDate()
    const cells = []
    for (let i = 0; i < startOffset; i++) {
      const d = new Date(year, month, -startOffset + i + 1)
      cells.push({ date: d, inMonth: false })
    }
    for (let day = 1; day <= daysInMonth; day++) cells.push({ date: new Date(year, month, day), inMonth: true })
    while (cells.length % 7 !== 0) {
      const last = cells[cells.length - 1].date
      cells.push({ date: new Date(last.getFullYear(), last.getMonth(), last.getDate() + 1), inMonth: false })
    }
    return cells
  }, [view, weekStart])

  const eventsByDay = useMemo(() => {
    const map = new Map()
    for (const e of list) {
      if (!e.date) continue
      const arr = map.get(e.date) || []
      arr.push(e)
      map.set(e.date, arr)
    }
    for (const arr of map.values()) arr.sort((a, b) => (a.time || '99').localeCompare(b.time || '99'))
    return map
  }, [list])

  const selectedEvents = eventsByDay.get(selected) || []

  const upcoming = useMemo(() => {
    const key = dayKey(today)
    return list
      .filter((e) => e.date >= key)
      .sort((a, b) => a.date.localeCompare(b.date) || (a.time || '99').localeCompare(b.time || '99'))
      .slice(0, 5)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [list])

  const addEvent = () => {
    if (!draft.title.trim() || !selected) return
    setEvents((prev) => [...(prev || []), { id: newId(), date: selected, title: draft.title.trim(), time: draft.time, note: draft.note }])
    setDraft({ title: '', time: '', note: '' })
    setShowAdd(false)
  }

  const removeEvent = (id) => setEvents((prev) => (prev || []).filter((e) => e.id !== id))

  const monthLabel = view.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })

  return (
    <div className="flex h-full flex-col gap-2">
      {/* Month nav */}
      <div className="flex items-center justify-between">
        <Button variant="ghost" size="icon-sm" aria-label="Previous month" onClick={() => setView(new Date(view.getFullYear(), view.getMonth() - 1, 1))}>
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <div className="text-sm font-semibold">{monthLabel}</div>
        <div className="flex gap-1">
          <Button variant="ghost" size="sm" onClick={() => { setView(new Date(today.getFullYear(), today.getMonth(), 1)); setSelected(dayKey(today)) }}>
            Today
          </Button>
          <Button variant="ghost" size="icon-sm" aria-label="Next month" onClick={() => setView(new Date(view.getFullYear(), view.getMonth() + 1, 1))}>
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Weekday header */}
      <div className="grid grid-cols-7 gap-0.5 text-center">
        {weekdays.map((w) => (
          <div key={w} className="py-0.5 text-[10px] font-medium text-neutral-400">{w}</div>
        ))}
      </div>

      {/* Day grid */}
      <div className="grid grid-cols-7 gap-0.5">
        {cells.map(({ date, inMonth }, i) => {
          const key = dayKey(date)
          const dayEvents = eventsByDay.get(key) || []
          const isToday = isSameDay(date, today)
          const isSelected = key === selected
          return (
            <button
              key={i}
              type="button"
              onClick={() => setSelected(key)}
              className={`flex aspect-square min-h-8 flex-col items-center justify-start rounded-lg p-0.5 text-xs transition-colors ${
                isSelected ? 'bg-indigo-500/15 ring-1 ring-indigo-500/50' : 'hover:bg-neutral-900/5 dark:hover:bg-white/10'
              } ${inMonth ? '' : 'opacity-35'}`}
              aria-label={`${date.toDateString()}${dayEvents.length ? `, ${dayEvents.length} events` : ''}`}
              aria-pressed={isSelected}
            >
              <span className={`flex h-5 w-5 items-center justify-center rounded-full ${isToday ? 'bg-indigo-500 text-white' : ''}`}>
                {date.getDate()}
              </span>
              <span className="mt-0.5 flex gap-0.5">
                {dayEvents.slice(0, 3).map((e) => (
                  <span key={e.id} className="h-1 w-1 rounded-full bg-indigo-400" />
                ))}
              </span>
            </button>
          )
        })}
      </div>

      {/* Selected day events */}
      <div className="rounded-xl bg-neutral-900/[0.03] p-2 dark:bg-white/[0.04]">
        <div className="mb-1 flex items-center justify-between">
          <div className="text-[11px] font-medium text-neutral-500">
            {selected ? new Date(selected + 'T00:00').toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' }) : ''}
          </div>
          <Button variant="ghost" size="sm" onClick={() => setShowAdd((s) => !s)}>
            <Plus className="h-3.5 w-3.5" /> Event
          </Button>
        </div>
        {showAdd && (
          <div className="mb-1.5 space-y-1.5">
            <Input value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} placeholder="Event title" autoFocus />
            <div className="flex gap-1.5">
              <Input type="time" value={draft.time} onChange={(e) => setDraft({ ...draft, time: e.target.value })} className="flex-1" />
              <Button size="sm" onClick={addEvent} disabled={!draft.title.trim()}>Add</Button>
            </div>
          </div>
        )}
        {selectedEvents.length === 0 ? (
          <p className="text-[11px] text-neutral-500">No events.</p>
        ) : (
          <ul className="space-y-1">
            {selectedEvents.map((e) => (
              <li key={e.id} className="group flex items-center gap-1.5 text-xs">
                {e.time && <span className="shrink-0 text-neutral-500">{e.time}</span>}
                <span className="min-w-0 flex-1 truncate">{e.title}</span>
                <button type="button" aria-label={`Delete event ${e.title}`} onClick={() => removeEvent(e.id)} className="opacity-0 transition-opacity group-hover:opacity-100 hover:text-red-500">
                  <Trash2 className="h-3 w-3" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Upcoming */}
      {upcoming.length > 0 && (
        <div className="mt-auto">
          <div className="mb-1 text-[10px] font-medium tracking-wide text-neutral-400 uppercase">Upcoming</div>
          <ul className="space-y-0.5">
            {upcoming.map((e) => (
              <li key={e.id} className="flex items-center gap-1.5 text-[11px]">
                <span className="w-14 shrink-0 text-neutral-500">{new Date(e.date + 'T00:00').toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</span>
                {e.time && <span className="shrink-0 text-neutral-400">{e.time}</span>}
                <span className="truncate">{e.title}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}

export function CalendarSettings() {
  return (
    <p className="text-xs text-neutral-500">
      Week start is set in Settings → Appearance. Events are stored locally on this device.
    </p>
  )
}

export default CalendarWidget
