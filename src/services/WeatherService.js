// WeatherService — isolated provider logic for Open-Meteo (https://open-meteo.com).
// No API key required. Offline-safe: callers receive cached data or a clean error.

const GEOCODING_API = 'https://geocoding-api.open-meteo.com/v1/search'
const FORECAST_API = 'https://api.open-meteo.com/v1/forecast'
const CACHE_PREFIX = 'mld.weather.cache.'
const CACHE_TTL_MS = 10 * 60 * 1000 // 10 minutes

// WMO Weather interpretation codes -> friendly condition + lucide icon name.
const WMO = {
  0: { label: 'Clear sky', icon: 'Sun' },
  1: { label: 'Mainly clear', icon: 'CloudSun' },
  2: { label: 'Partly cloudy', icon: 'CloudSun' },
  3: { label: 'Overcast', icon: 'Cloud' },
  45: { label: 'Fog', icon: 'CloudFog' },
  48: { label: 'Depositing rime fog', icon: 'CloudFog' },
  51: { label: 'Light drizzle', icon: 'CloudDrizzle' },
  53: { label: 'Moderate drizzle', icon: 'CloudDrizzle' },
  55: { label: 'Dense drizzle', icon: 'CloudDrizzle' },
  56: { label: 'Freezing drizzle', icon: 'CloudDrizzle' },
  57: { label: 'Freezing drizzle', icon: 'CloudDrizzle' },
  61: { label: 'Slight rain', icon: 'CloudRain' },
  63: { label: 'Moderate rain', icon: 'CloudRain' },
  65: { label: 'Heavy rain', icon: 'CloudRain' },
  66: { label: 'Freezing rain', icon: 'CloudRain' },
  67: { label: 'Freezing rain', icon: 'CloudRain' },
  71: { label: 'Slight snow', icon: 'CloudSnow' },
  73: { label: 'Moderate snow', icon: 'CloudSnow' },
  75: { label: 'Heavy snow', icon: 'CloudSnow' },
  77: { label: 'Snow grains', icon: 'CloudSnow' },
  80: { label: 'Slight rain showers', icon: 'CloudRain' },
  81: { label: 'Moderate rain showers', icon: 'CloudRain' },
  82: { label: 'Violent rain showers', icon: 'CloudRain' },
  85: { label: 'Slight snow showers', icon: 'CloudSnow' },
  86: { label: 'Heavy snow showers', icon: 'CloudSnow' },
  95: { label: 'Thunderstorm', icon: 'CloudLightning' },
  96: { label: 'Thunderstorm with hail', icon: 'CloudLightning' },
  99: { label: 'Thunderstorm with hail', icon: 'CloudLightning' },
}

export function weatherCondition(code) {
  return WMO[code] || { label: 'Unknown', icon: 'Cloud' }
}

function cacheKey(lat, lon, unit) {
  return `${CACHE_PREFIX}${Number(lat).toFixed(3)},${Number(lon).toFixed(3)},${unit}`
}

function readCache(key) {
  try {
    const raw = window.localStorage.getItem(key)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

function writeCache(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* quota — ignore */
  }
}

export const WeatherService = {
  // Geocoding search for cities/places. Returns normalized locations.
  async searchLocations(query, { count = 8, signal } = {}) {
    const q = (query || '').trim()
    if (q.length < 2) return []
    const url = `${GEOCODING_API}?name=${encodeURIComponent(q)}&count=${count}&language=en&format=json`
    const res = await fetch(url, { signal })
    if (!res.ok) throw new Error(`Geocoding failed (${res.status})`)
    const data = await res.json()
    return (data.results || []).map((r) => ({
      id: r.id,
      name: r.name,
      label: [r.name, r.admin1, r.country].filter(Boolean).join(', '),
      country: r.country || '',
      countryCode: r.country_code || '',
      admin1: r.admin1 || '',
      latitude: r.latitude,
      longitude: r.longitude,
      timezone: r.timezone || undefined,
    }))
  },

  // Current + hourly + 5-day forecast. Returns normalized data.
  // Throws on hard failure; callers can fall back to `getCached`.
  async getWeather(location, { unit = 'celsius', signal } = {}) {
    const { latitude, longitude } = location
    const unitParam = unit === 'fahrenheit' ? 'fahrenheit' : 'celsius'
    const params = new URLSearchParams({
      latitude: String(latitude),
      longitude: String(longitude),
      timezone: 'auto',
      temperature_unit: unitParam,
      wind_speed_unit: 'kmh',
      precipitation_unit: 'mm',
      current:
        'temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m,is_day,wind_gusts_10m',
      hourly: 'temperature_2m,weather_code,precipitation_probability,relative_humidity_2m',
      daily:
        'weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,sunrise,sunset',
      forecast_days: '7',
      past_days: '0',
    })
    const res = await fetch(`${FORECAST_API}?${params.toString()}`, { signal })
    if (!res.ok) throw new Error(`Weather request failed (${res.status})`)
    const raw = await res.json()
    const normalized = normalizeWeather(raw, location, unitParam)

    const key = cacheKey(latitude, longitude, unitParam)
    writeCache(key, { savedAt: Date.now(), data: normalized })
    return { data: normalized, stale: false, cachedAt: Date.now() }
  },

  // Last cached payload for a location + unit, or null.
  getCached(location, { unit = 'celsius' } = {}) {
    const unitParam = unit === 'fahrenheit' ? 'fahrenheit' : 'celsius'
    const cached = readCache(cacheKey(location.latitude, location.longitude, unitParam))
    if (!cached) return null
    return { data: cached.data, stale: true, cachedAt: cached.savedAt }
  },

  isCacheFresh(location, { unit = 'celsius' } = {}) {
    const cached = this.getCached(location, { unit })
    return cached ? Date.now() - cached.cachedAt < CACHE_TTL_MS : false
  },

  attribution: {
    name: 'Open-Meteo',
    url: 'https://open-meteo.com/',
    license: 'https://open-meteo.com/en/terms',
  },
}

function normalizeWeather(raw, location, unit) {
  const current = raw.current || {}
  const cond = weatherCondition(current.weather_code)
  const hourly = raw.hourly || { time: [] }
  const daily = raw.daily || { time: [] }

  // Hourly: next 24 entries starting from current hour.
  const nowIso = current.time
  let startIndex = 0
  if (nowIso && hourly.time) {
    const idx = hourly.time.findIndex((t) => t >= nowIso)
    startIndex = idx >= 0 ? idx : 0
  }
  const hours = (hourly.time || []).slice(startIndex, startIndex + 24).map((time, i) => {
    const h = startIndex + i
    return {
      time,
      temperature: hourly.temperature_2m?.[h],
      weatherCode: hourly.weather_code?.[h],
      precipitationProbability: hourly.precipitation_probability?.[h],
      humidity: hourly.relative_humidity_2m?.[h],
    }
  })

  const days = (daily.time || []).slice(0, 5).map((time, i) => ({
    date: time,
    weatherCode: daily.weather_code?.[i],
    tempMax: daily.temperature_2m_max?.[i],
    tempMin: daily.temperature_2m_min?.[i],
    precipitationSum: daily.precipitation_sum?.[i],
    precipitationProbabilityMax: daily.precipitation_probability_max?.[i],
    sunrise: daily.sunrise?.[i],
    sunset: daily.sunset?.[i],
  }))

  return {
    location: {
      name: location.name || location.label || 'Unknown',
      latitude: location.latitude,
      longitude: location.longitude,
    },
    unit,
    timezone: raw.timezone || 'auto',
    current: {
      temperature: current.temperature_2m,
      apparentTemperature: current.apparent_temperature,
      humidity: current.relative_humidity_2m,
      windSpeed: current.wind_speed_10m,
      windGusts: current.wind_gusts_10m,
      precipitation: current.precipitation,
      weatherCode: current.weather_code,
      condition: cond.label,
      icon: cond.icon,
      isDay: current.is_day === 1,
      time: current.time,
    },
    hourly: hours,
    daily: days,
    fetchedAt: Date.now(),
  }
}

export default WeatherService
