import { useEffect, useState } from 'react'
import { useSecondTick } from '../../hooks/useClock'
import { useOnlineStatus } from '../../hooks/useOnlineStatus'
import { localTimeZone } from '../../data/timezones'

function gather() {
  const nav = typeof navigator !== 'undefined' ? navigator : {}
  return {
    userAgent: nav.userAgent || 'Unknown',
    language: nav.language || 'Unknown',
    languages: (nav.languages || []).join(', '),
    platform: nav.platform || nav.userAgentData?.platform || 'Unknown',
    vendor: nav.vendor || 'Unknown',
    cookiesEnabled: nav.cookieEnabled ?? 'Unknown',
    hardwareConcurrency: nav.hardwareConcurrency ?? 'Unknown',
    deviceMemory: nav.deviceMemory ? `${nav.deviceMemory} GB` : 'Unknown',
    maxTouchPoints: nav.maxTouchPoints ?? 0,
    timeZone: localTimeZone(),
  }
}

export function SystemInfoWidget() {
  const now = useSecondTick()
  const online = useOnlineStatus()
  const [info, setInfo] = useState(gather)
  const [screen, setScreen] = useState(() => ({ w: window.innerWidth, h: window.innerHeight, dpr: window.devicePixelRatio || 1 }))

  useEffect(() => {
    const onResize = () => setScreen({ w: window.innerWidth, h: window.innerHeight, dpr: window.devicePixelRatio || 1 })
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  const rows = [
    ['Local date', now.toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })],
    ['Local time', now.toLocaleTimeString()],
    ['Time zone', info.timeZone],
    ['Status', online ? 'Online' : 'Offline'],
    ['Browser', shortBrowser(info.userAgent)],
    ['Language', info.language],
    ['Platform', info.platform],
    ['Screen', `${screen.w} × ${screen.h} @${screen.dpr}x`],
    ['CPU cores', String(info.hardwareConcurrency)],
    ['Memory', String(info.deviceMemory)],
    ['Touch points', String(info.maxTouchPoints)],
    ['Cookies', String(info.cookiesEnabled)],
  ]

  return (
    <div className="flex h-full flex-col gap-1 text-xs">
      {rows.map(([label, value]) => (
        <div key={label} className="flex items-center justify-between gap-2 border-b border-neutral-200/60 py-1 last:border-none dark:border-white/5">
          <span className="text-neutral-500">{label}</span>
          <span className="min-w-0 truncate font-medium" title={value}>{value}</span>
        </div>
      ))}
      <details className="mt-1">
        <summary className="cursor-pointer text-[10px] text-neutral-400">User agent</summary>
        <p className="mt-1 break-all text-[10px] text-neutral-500">{info.userAgent}</p>
      </details>
    </div>
  )
}

function shortBrowser(ua) {
  if (!ua) return 'Unknown'
  const m = ua.match(/(Edg|OPR|Chrome|Firefox|Safari|Chromium)\/[\d.]+/)
  if (m) {
    const name = m[1] === 'OPR' ? 'Opera' : m[1] === 'Edg' ? 'Edge' : m[1]
    return `${name} ${m[0].split('/')[1]?.split('.')[0] || ''}`.trim()
  }
  return ua.slice(0, 32)
}

export function SystemInfoSettings() {
  return <p className="text-xs text-neutral-500">Read-only details about your browser and device.</p>
}

export default SystemInfoWidget
