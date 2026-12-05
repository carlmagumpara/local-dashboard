import { useState } from 'react'
import { Plus, X } from 'lucide-react'
import { useDashboard } from '../../contexts/dashboardContext'
import { useSecondTick } from '../../hooks/useClock'
import { formatTime, formatDate, formatUTCOffset, CLOCK_PRESETS } from '../../data/timezones'
import { Button } from '../ui/Button'
import { Label } from '../ui/Label'
import { Select } from '../ui/Select'
import { TimeZonePicker } from '../ui/TimeZonePicker'

let clockId = 0
function newClockId() {
  clockId += 1
  return `clock-${Date.now().toString(36)}-${clockId}`
}

export function WorldClockWidget({ settings, onSettingsChange }) {
  const { settings: global } = useDashboard()
  const now = useSecondTick()
  const clocks = settings.clocks || []
  const hourFormat = settings.hourFormat || global.hourFormat
  const [adding, setAdding] = useState(false)

  const addClock = (zone) => {
    onSettingsChange({
      clocks: [...clocks, { id: newClockId(), city: zone.city, timeZone: zone.timeZone }],
    })
    setAdding(false)
  }

  const removeClock = (id) => onSettingsChange({ clocks: clocks.filter((c) => c.id !== id) })

  return (
    <div className="flex h-full flex-col gap-2">
      {clocks.length === 0 && !adding && (
        <p className="rounded-xl border border-dashed border-neutral-300 p-3 text-center text-xs text-neutral-500 dark:border-white/10">
          No clocks yet. Add a city or time zone.
        </p>
      )}
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {clocks.map((c) => (
          <div key={c.id} className="group relative rounded-xl bg-neutral-900/[0.03] p-3 dark:bg-white/[0.04]">
            <button
              type="button"
              onClick={() => removeClock(c.id)}
              aria-label={`Remove ${c.city}`}
              className="absolute top-1.5 right-1.5 rounded-lg p-1 text-neutral-400 opacity-0 transition-opacity hover:bg-red-500/10 hover:text-red-500 focus-visible:opacity-100 group-hover:opacity-100"
            >
              <X className="h-3.5 w-3.5" />
            </button>
            <div className="truncate text-[11px] font-medium tracking-wide text-neutral-500 uppercase dark:text-neutral-400">
              {c.city}
            </div>
            <div className="mt-0.5 text-xl font-semibold tabular-nums">{formatTime(now, c.timeZone, hourFormat, true)}</div>
            <div className="mt-0.5 flex items-center justify-between gap-2 text-[11px] text-neutral-500 dark:text-neutral-400">
              <span className="truncate">{formatDate(now, c.timeZone, { weekday: 'short', year: undefined })}</span>
              <span className="shrink-0">{formatUTCOffset(c.timeZone, now)}</span>
            </div>
          </div>
        ))}
      </div>
      {adding ? (
        <div className="rounded-xl border border-neutral-200 p-2 dark:border-white/10">
          <TimeZonePicker presets={CLOCK_PRESETS} onSelect={addClock} placeholder="Search city or time zone…" />
          <div className="mt-1.5 flex justify-end">
            <Button size="sm" variant="ghost" onClick={() => setAdding(false)}>
              Cancel
            </Button>
          </div>
        </div>
      ) : (
        <Button size="sm" variant="secondary" className="mt-auto self-start" onClick={() => setAdding(true)}>
          <Plus className="h-3.5 w-3.5" /> Add clock
        </Button>
      )}
    </div>
  )
}

export function WorldClockSettings({ settings, onSettingsChange }) {
  return (
    <div className="space-y-3">
      <div>
        <Label>Clock format</Label>
        <Select
          value={settings.hourFormat || ''}
          onChange={(e) => onSettingsChange({ hourFormat: e.target.value ? Number(e.target.value) : null })}
        >
          <option value="">Use global setting</option>
          <option value={12}>12-hour</option>
          <option value={24}>24-hour</option>
        </Select>
      </div>
      <div className="rounded-xl bg-neutral-900/[0.03] p-3 dark:bg-white/[0.04]">
        <Label>Quick presets</Label>
        <div className="flex flex-wrap gap-1.5">
          {CLOCK_PRESETS.slice(0, 6).map((p) => (
            <button
              key={p.timeZone}
              type="button"
              className="rounded-full border border-neutral-300 px-2.5 py-1 text-[11px] hover:bg-indigo-500/10 dark:border-white/15"
              onClick={() =>
                onSettingsChange({
                  clocks: [...(settings.clocks || []), { id: newClockId(), city: p.city, timeZone: p.timeZone }],
                })
              }
            >
              + {p.city}
            </button>
          ))}
        </div>
      </div>
      <p className="text-[11px] text-neutral-500">
        Clocks are listed in the widget. Use the + button there to search any city or IANA time zone, and remove
        individual clocks with ×.
      </p>
    </div>
  )
}

export default WorldClockWidget
