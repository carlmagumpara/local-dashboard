import { useMemo, useState } from 'react'
import { Clock, Search } from 'lucide-react'
import { Input } from './Input'
import { CLOCK_PRESETS, listTimeZones, timeZoneCity, isValidTimeZone } from '../../data/timezones'

// Searchable city / IANA time-zone selector.
export function TimeZonePicker({ value, onSelect, placeholder = 'Search city or time zone…', presets = CLOCK_PRESETS }) {
  const [query, setQuery] = useState('')
  const zones = useMemo(() => listTimeZones(), [])

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    const presetMatches = presets
      .filter((p) => !q || p.city.toLowerCase().includes(q) || p.timeZone.toLowerCase().includes(q))
      .map((p) => ({ key: `preset-${p.timeZone}`, city: p.city, timeZone: p.timeZone }))
    if (!q) return presetMatches
    const zoneMatches = zones
      .filter((z) => z.toLowerCase().includes(q) || timeZoneCity(z).toLowerCase().includes(q))
      .filter((z) => !presetMatches.some((p) => p.timeZone === z))
      .slice(0, 24)
      .map((z) => ({ key: `zone-${z}`, city: timeZoneCity(z), timeZone: z }))
    // Allow raw IANA input.
    if (isValidTimeZone(query.trim()) && !zoneMatches.some((z) => z.timeZone === query.trim())) {
      zoneMatches.unshift({ key: `raw-${query.trim()}`, city: timeZoneCity(query.trim()), timeZone: query.trim() })
    }
    return [...presetMatches, ...zoneMatches].slice(0, 40)
  }, [query, zones, presets])

  return (
    <div className="space-y-2">
      <div className="relative">
        <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-neutral-400" />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={placeholder}
          className="pl-8"
          aria-label="Search city or time zone"
        />
      </div>
      <div className="max-h-52 overflow-y-auto rounded-xl border border-neutral-200 dark:border-white/10">
        {results.length === 0 && <p className="p-3 text-xs text-neutral-500">No matching time zones.</p>}
        {results.map((r) => (
          <button
            key={r.key}
            type="button"
            onClick={() => {
              onSelect?.(r)
              setQuery('')
            }}
            className={`flex w-full items-center gap-2 px-3 py-2 text-left text-sm transition-colors hover:bg-indigo-500/10 ${
              value === r.timeZone ? 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-300' : ''
            }`}
          >
            <Clock className="h-3.5 w-3.5 shrink-0 text-neutral-400" />
            <span className="min-w-0 flex-1 truncate text-neutral-800 dark:text-neutral-100">{r.city}</span>
            <span className="shrink-0 text-[11px] text-neutral-400">{r.timeZone}</span>
          </button>
        ))}
      </div>
      {value && (
        <p className="text-[11px] text-neutral-500">
          Selected: <span className="font-medium">{timeZoneCity(value)}</span> ({value})
        </p>
      )}
    </div>
  )
}

export default TimeZonePicker
