import { useCallback, useEffect, useState } from 'react'
import {
  Sun, CloudSun, Cloud, CloudFog, CloudDrizzle, CloudRain, CloudSnow, CloudLightning,
  MapPin, RefreshCw, Navigation, AlertCircle, CloudOff, Search, Thermometer, Droplets, Wind, Umbrella, Sunrise, Sunset,
} from 'lucide-react'
import { useDashboard } from '../../contexts/dashboardContext'
import { useOnlineStatus } from '../../hooks/useOnlineStatus'
import { WeatherService, weatherCondition } from '../../services/WeatherService'
import { Button } from '../ui/Button'
import { Input } from '../ui/Input'
import { Label } from '../ui/Label'
import { Select } from '../ui/Select'
import { useDebounce } from '../../hooks/useDebounce'

const ICONS = { Sun, CloudSun, Cloud, CloudFog, CloudDrizzle, CloudRain, CloudSnow, CloudLightning }

function WeatherIcon({ name, className = 'h-4 w-4' }) {
  const Icon = ICONS[name] || Cloud
  return <Icon className={className} />
}

const DEFAULT_LOCATION = { name: 'Manila', latitude: 14.5995, longitude: 120.9842 }

export function WeatherWidget({ settings, onSettingsChange }) {
  const { settings: global } = useDashboard()
  const online = useOnlineStatus()
  const unit = global.temperatureUnit === 'fahrenheit' ? 'fahrenheit' : 'celsius'
  const location = settings.location || DEFAULT_LOCATION

  const [status, setStatus] = useState('idle') // idle | loading | success | error
  const [weather, setWeather] = useState(null)
  const [stale, setStale] = useState(false)
  const [cachedAt, setCachedAt] = useState(null)
  const [error, setError] = useState(null)

  const tempUnit = unit === 'fahrenheit' ? '°F' : '°C'

  const load = useCallback(async () => {
    setStatus('loading')
    setError(null)
    // Show cached immediately if present.
    const cached = WeatherService.getCached(location, { unit })
    if (cached) {
      setWeather(cached.data)
      setStale(true)
      setCachedAt(cached.cachedAt)
    }
    try {
      const result = await WeatherService.getWeather(location, { unit })
      setWeather(result.data)
      setStale(false)
      setCachedAt(result.cachedAt)
      setStatus('success')
    } catch (err) {
      if (cached) {
        setStatus('success')
        setStale(true)
      } else {
        setStatus('error')
        setError(err?.message || 'Could not load weather.')
      }
    }
  }, [location.latitude, location.longitude, location.name, unit]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    load()
  }, [load])

  // Refresh cached data periodically when online.
  useEffect(() => {
    const id = setInterval(() => { if (online) load() }, 10 * 60 * 1000)
    return () => clearInterval(id)
  }, [load, online])

  const useGeolocation = () => {
    if (!navigator.geolocation) return
    setStatus('loading')
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        onSettingsChange({
          location: {
            name: 'My location',
            latitude: pos.coords.latitude,
            longitude: pos.coords.longitude,
          },
        })
      },
      () => {
        setStatus(weather ? 'success' : 'error')
        setError('Location permission denied.')
      },
      { timeout: 8000 },
    )
  }

  const fmtTemp = (v) => (v === null || v === undefined ? '—' : `${Math.round(v)}°`)

  return (
    <div className="flex h-full flex-col gap-2">
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-1 text-xs text-neutral-500">
          <MapPin className="h-3 w-3 shrink-0" />
          <span className="truncate">{location.name}</span>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <Button variant="ghost" size="icon-sm" aria-label="Use my location" onClick={useGeolocation}><Navigation className="h-3.5 w-3.5" /></Button>
          <Button variant="ghost" size="icon-sm" aria-label="Refresh weather" onClick={load} disabled={status === 'loading'}>
            <RefreshCw className={`h-3.5 w-3.5 ${status === 'loading' ? 'animate-spin' : ''}`} />
          </Button>
        </div>
      </div>

      {!online && (
        <div className="flex items-center gap-1.5 rounded-lg bg-amber-500/10 px-2 py-1 text-[11px] text-amber-600 dark:text-amber-400">
          <CloudOff className="h-3 w-3" /> Offline{stale ? ' — showing cached data' : ''}
        </div>
      )}

      {status === 'loading' && !weather && <WeatherSkeleton />}

      {status === 'error' && !weather && (
        <div className="flex flex-1 flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-neutral-300 p-4 text-center dark:border-white/10">
          <AlertCircle className="h-5 w-5 text-red-500" />
          <p className="text-xs text-neutral-500">{error || 'Weather unavailable.'}</p>
          <Button size="sm" variant="secondary" onClick={load}>Try again</Button>
        </div>
      )}

      {weather && (
        <>
          {/* Current */}
          <div className="rounded-xl bg-neutral-900/[0.03] p-3 dark:bg-white/[0.04]">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-3xl font-semibold tabular-nums">
                  {fmtTemp(weather.current.temperature)}
                  <span className="ml-0.5 text-base font-normal text-neutral-400">{unit === 'fahrenheit' ? 'F' : 'C'}</span>
                </div>
                <div className="text-xs text-neutral-500">{weather.current.condition}</div>
              </div>
              <WeatherIcon name={weather.current.icon} className="h-10 w-10 text-indigo-400" />
            </div>
            <div className="mt-2 grid grid-cols-2 gap-1.5 text-[11px] text-neutral-500 sm:grid-cols-4">
              <span className="flex items-center gap-1"><Thermometer className="h-3 w-3" /> Feels {fmtTemp(weather.current.apparentTemperature)}</span>
              <span className="flex items-center gap-1"><Droplets className="h-3 w-3" /> {weather.current.humidity ?? '—'}%</span>
              <span className="flex items-center gap-1"><Wind className="h-3 w-3" /> {Math.round(weather.current.windSpeed ?? 0)} km/h</span>
              <span className="flex items-center gap-1"><Umbrella className="h-3 w-3" /> {weather.current.precipitation ?? 0} mm</span>
            </div>
          </div>

          {/* Hourly */}
          <div>
            <div className="mb-1 text-[10px] font-medium tracking-wide text-neutral-400 uppercase">Hourly</div>
            <div className="flex gap-1.5 overflow-x-auto pb-1">
              {weather.hourly.slice(0, 12).map((h) => {
                const cond = weatherCondition(h.weatherCode)
                return (
                  <div key={h.time} className="flex shrink-0 flex-col items-center gap-0.5 rounded-lg bg-neutral-900/[0.03] px-2 py-1.5 dark:bg-white/[0.04]">
                    <span className="text-[10px] text-neutral-500">{hourLabel(h.time)}</span>
                    <WeatherIcon name={cond.icon} className="h-4 w-4 text-neutral-400" />
                    <span className="text-[11px] font-medium tabular-nums">{fmtTemp(h.temperature)}</span>
                    {h.precipitationProbability != null && <span className="text-[9px] text-sky-500">{h.precipitationProbability}%</span>}
                  </div>
                )
              })}
            </div>
          </div>

          {/* 5-day */}
          <div className="min-h-0 flex-1">
            <div className="mb-1 text-[10px] font-medium tracking-wide text-neutral-400 uppercase">5-day forecast</div>
            <ul className="space-y-1">
              {weather.daily.slice(0, 5).map((d, i) => {
                const cond = weatherCondition(d.weatherCode)
                return (
                  <li key={d.date} className="flex items-center gap-2 text-xs">
                    <span className="w-16 shrink-0 text-neutral-500">{i === 0 ? 'Today' : dayLabel(d.date)}</span>
                    <WeatherIcon name={cond.icon} className="h-4 w-4 shrink-0 text-neutral-400" />
                    <span className="hidden min-w-0 flex-1 truncate text-[11px] text-neutral-500 sm:block">{cond.label}</span>
                    <span className="ml-auto shrink-0 tabular-nums">
                      <span className="font-medium">{fmtTemp(d.tempMax)}</span>
                      <span className="text-neutral-400"> / {fmtTemp(d.tempMin)}</span>
                    </span>
                  </li>
                )
              })}
            </ul>
          </div>

          {/* Footer: sunrise/sunset + updated + attribution */}
          <div className="flex flex-wrap items-center justify-between gap-1 text-[10px] text-neutral-400">
            <span className="flex items-center gap-2">
              {weather.daily[0]?.sunrise && <span className="flex items-center gap-0.5"><Sunrise className="h-3 w-3" />{hourLabel(weather.daily[0].sunrise)}</span>}
              {weather.daily[0]?.sunset && <span className="flex items-center gap-0.5"><Sunset className="h-3 w-3" />{hourLabel(weather.daily[0].sunset)}</span>}
            </span>
            <span>
              {stale ? 'Cached' : 'Updated'}{cachedAt ? ` ${relTime(cachedAt)}` : ''}
            </span>
          </div>
          <p className="text-[9px] text-neutral-400">
            Weather data by{' '}
            <a href={WeatherService.attribution.url} target="_blank" rel="noreferrer noopener" className="underline hover:text-neutral-500">
              {WeatherService.attribution.name}
            </a>
          </p>
        </>
      )}
    </div>
  )
}

function WeatherSkeleton() {
  return (
    <div className="space-y-2">
      <div className="h-20 animate-pulse rounded-xl bg-neutral-200 dark:bg-white/5" />
      <div className="h-8 animate-pulse rounded-lg bg-neutral-200 dark:bg-white/5" />
      <div className="h-24 animate-pulse rounded-lg bg-neutral-200 dark:bg-white/5" />
    </div>
  )
}

function hourLabel(iso) {
  if (!iso) return ''
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return iso.slice(11, 16)
  return d.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit', hour12: false })
}

function dayLabel(iso) {
  const d = new Date(iso + 'T00:00')
  return d.toLocaleDateString(undefined, { weekday: 'short' })
}

function relTime(ts) {
  const diff = Math.round((Date.now() - ts) / 1000)
  if (diff < 60) return 'just now'
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`
  return `${Math.floor(diff / 3600)}h ago`
}

// ---- Settings (city search + per-widget location) --------------------------
export function WeatherSettings({ settings, onSettingsChange }) {
  const { settings: global, updateSettings } = useDashboard()
  const [query, setQuery] = useState('')
  const debouncedQuery = useDebounce(query, 300)
  const [results, setResults] = useState([])
  const [searching, setSearching] = useState(false)
  const location = settings.location || DEFAULT_LOCATION

  useEffect(() => {
    let cancelled = false
    if (debouncedQuery.trim().length < 2) {
      setResults([])
      return
    }
    setSearching(true)
    WeatherService.searchLocations(debouncedQuery)
      .then((r) => { if (!cancelled) setResults(r) })
      .catch(() => { if (!cancelled) setResults([]) })
      .finally(() => { if (!cancelled) setSearching(false) })
    return () => { cancelled = true }
  }, [debouncedQuery])

  return (
    <div className="space-y-3">
      <div>
        <Label>Current location</Label>
        <p className="rounded-xl bg-neutral-900/[0.03] px-3 py-2 text-xs dark:bg-white/[0.04]">
          {location.name} ({Number(location.latitude).toFixed(2)}, {Number(location.longitude).toFixed(2)})
        </p>
      </div>
      <div>
        <Label>Search city</Label>
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-neutral-400" />
          <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search city…" className="pl-8" />
        </div>
        {searching && <p className="mt-1 text-[11px] text-neutral-500">Searching…</p>}
        {results.length > 0 && (
          <ul className="mt-1 max-h-40 overflow-y-auto rounded-xl border border-neutral-200 dark:border-white/10">
            {results.map((r) => (
              <li key={r.id ?? `${r.latitude},${r.longitude}`}>
                <button
                  type="button"
                  className="w-full px-3 py-2 text-left text-xs hover:bg-indigo-500/10"
                  onClick={() => {
                    onSettingsChange({ location: { name: r.label || r.name, latitude: r.latitude, longitude: r.longitude } })
                    setQuery('')
                    setResults([])
                  }}
                >
                  {r.label || r.name}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      <div>
        <Label>Temperature unit</Label>
        <Select value={global.temperatureUnit} onChange={(e) => updateSettings({ temperatureUnit: e.target.value })}>
          <option value="celsius">Celsius (°C)</option>
          <option value="fahrenheit">Fahrenheit (°F)</option>
        </Select>
      </div>
      <p className="text-[11px] text-neutral-500">Weather data by Open-Meteo. Unit preference is shared across the dashboard.</p>
    </div>
  )
}

export default WeatherWidget
