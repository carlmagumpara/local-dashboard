// Time-zone helpers built on Intl + valid IANA identifiers. No hardcoded
// offsets — daylight saving is handled by the platform.

export const CLOCK_PRESETS = [
  { city: 'Manila', timeZone: 'Asia/Manila', label: 'Manila' },
  { city: 'New York', timeZone: 'America/New_York', label: 'New York' },
  { city: 'London', timeZone: 'Europe/London', label: 'London' },
  { city: 'Tokyo', timeZone: 'Asia/Tokyo', label: 'Tokyo' },
  { city: 'Singapore', timeZone: 'Asia/Singapore', label: 'Singapore' },
  { city: 'Sydney', timeZone: 'Australia/Sydney', label: 'Sydney' },
  { city: 'Los Angeles', timeZone: 'America/Los_Angeles', label: 'Los Angeles' },
  { city: 'Chicago', timeZone: 'America/Chicago', label: 'Chicago' },
  { city: 'Dubai', timeZone: 'Asia/Dubai', label: 'Dubai' },
  { city: 'Paris', timeZone: 'Europe/Paris', label: 'Paris' },
  { city: 'Berlin', timeZone: 'Europe/Berlin', label: 'Berlin' },
  { city: 'Madrid', timeZone: 'Europe/Madrid', label: 'Madrid' },
  { city: 'Amsterdam', timeZone: 'Europe/Amsterdam', label: 'Amsterdam' },
  { city: 'Mumbai', timeZone: 'Asia/Kolkata', label: 'Mumbai' },
  { city: 'Bangkok', timeZone: 'Asia/Bangkok', label: 'Bangkok' },
  { city: 'Seoul', timeZone: 'Asia/Seoul', label: 'Seoul' },
  { city: 'Shanghai', timeZone: 'Asia/Shanghai', label: 'Shanghai' },
  { city: 'Hong Kong', timeZone: 'Asia/Hong_Kong', label: 'Hong Kong' },
  { city: 'Auckland', timeZone: 'Pacific/Auckland', label: 'Auckland' },
  { city: 'UTC', timeZone: 'UTC', label: 'UTC' },
]

let cachedZones = null

export function listTimeZones() {
  if (cachedZones) return cachedZones
  try {
    if (typeof Intl.supportedValuesOf === 'function') {
      cachedZones = Intl.supportedValuesOf('timeZone')
      return cachedZones
    }
  } catch {
    /* fall through */
  }
  cachedZones = CLOCK_PRESETS.map((p) => p.timeZone)
  return cachedZones
}

export function isValidTimeZone(tz) {
  if (!tz || typeof tz !== 'string') return false
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: tz })
    return true
  } catch {
    return false
  }
}

// Human label derived from an IANA identifier: 'America/New_York' -> 'New York'.
export function timeZoneCity(timeZone) {
  if (!timeZone) return ''
  const parts = timeZone.split('/')
  const last = parts[parts.length - 1] || timeZone
  return last.replace(/_/g, ' ')
}

export function localTimeZone() {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'
  } catch {
    return 'UTC'
  }
}

// Current UTC offset in minutes for a zone at `date`, e.g. UTC+8 -> 480.
// Uses only Intl; handles DST automatically.
export function getTimeZoneOffsetMinutes(timeZone, date = new Date()) {
  const dtf = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  })
  const parts = dtf.formatToParts(date)
  const map = {}
  for (const p of parts) {
    if (p.type !== 'literal') map[p.type] = p.value
  }
  let hour = Number(map.hour)
  if (hour === 24) hour = 0 // some engines emit '24' for midnight
  const asUTC = Date.UTC(
    Number(map.year),
    Number(map.month) - 1,
    Number(map.day),
    hour,
    Number(map.minute),
    Number(map.second),
  )
  const utcMs = Math.floor(date.getTime() / 1000) * 1000
  return Math.round((asUTC - utcMs) / 60000)
}

export function formatUTCOffset(timeZone, date = new Date()) {
  const minutes = getTimeZoneOffsetMinutes(timeZone, date)
  const sign = minutes < 0 ? '-' : '+'
  const abs = Math.abs(minutes)
  const h = Math.floor(abs / 60)
  const m = abs % 60
  return `UTC${sign}${h}${m ? `:${String(m).padStart(2, '0')}` : ''}`
}

// Format a Date in a zone. hourFormat: 12 | 24.
export function formatTime(date, timeZone, hourFormat = 24, withSeconds = true) {
  return new Intl.DateTimeFormat(undefined, {
    timeZone: timeZone || undefined,
    hour: '2-digit',
    minute: '2-digit',
    second: withSeconds ? '2-digit' : undefined,
    hour12: hourFormat === 12,
  }).format(date)
}

export function formatDate(date, timeZone, options = {}) {
  return new Intl.DateTimeFormat(undefined, {
    timeZone: timeZone || undefined,
    weekday: 'short',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    ...options,
  }).format(date)
}
