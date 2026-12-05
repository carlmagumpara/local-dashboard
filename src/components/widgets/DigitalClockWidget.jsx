import { useDashboard } from '../../contexts/dashboardContext'
import { useSecondTick } from '../../hooks/useClock'
import { formatTime, formatDate, localTimeZone } from '../../data/timezones'
import { Label } from '../ui/Label'
import { Switch } from '../ui/Switch'
import { Select } from '../ui/Select'
import { TimeZonePicker } from '../ui/TimeZonePicker'

const STYLES = {
  default: 'text-3xl font-semibold tracking-tight tabular-nums',
  minimal: 'text-2xl font-light tracking-wide tabular-nums text-neutral-500 dark:text-neutral-400',
  bold: 'text-4xl font-bold tracking-tight tabular-nums',
  mono: 'font-mono text-2xl font-medium tracking-tight tabular-nums',
  outline: 'text-3xl font-semibold tracking-tight tabular-nums text-transparent [-webkit-text-stroke:1px] [-webkit-text-stroke-color:currentColor]',
}

export function DigitalClockWidget({ settings, onSettingsChange }) {
  const { settings: global } = useDashboard()
  const now = useSecondTick()
  const style = settings.style || 'default'
  const hourFormat = settings.hourFormat || global.hourFormat
  const tz = settings.timeZone || localTimeZone()

  return (
    <div className="flex h-full flex-col items-center justify-center gap-1 py-2 text-center">
      <div className={STYLES[style] || STYLES.default}>
        {formatTime(now, tz, hourFormat, !!settings.showSeconds)}
      </div>
      {settings.showDate && (
        <div className="text-xs text-neutral-500 dark:text-neutral-400">{formatDate(now, tz)}</div>
      )}
      {settings.showZone && <div className="text-[11px] text-neutral-400">{tz}</div>}
    </div>
  )
}

export function DigitalClockSettings({ settings, onSettingsChange }) {
  return (
    <div className="space-y-3">
      <div>
        <Label>Style</Label>
        <Select value={settings.style || 'default'} onChange={(e) => onSettingsChange({ style: e.target.value })}>
          <option value="default">Default</option>
          <option value="minimal">Minimal</option>
          <option value="bold">Bold</option>
          <option value="mono">Monospace</option>
          <option value="outline">Outline</option>
        </Select>
      </div>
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
      <Switch label="Show seconds" checked={!!settings.showSeconds} onChange={(v) => onSettingsChange({ showSeconds: v })} />
      <Switch label="Show date" checked={!!settings.showDate} onChange={(v) => onSettingsChange({ showDate: v })} />
      <Switch label="Show time zone" checked={!!settings.showZone} onChange={(v) => onSettingsChange({ showZone: v })} />
      <div>
        <Label>Time zone (defaults to local)</Label>
        <TimeZonePicker value={settings.timeZone} onSelect={(z) => onSettingsChange({ timeZone: z.timeZone })} />
        {settings.timeZone && (
          <button
            type="button"
            className="mt-1 text-[11px] text-indigo-500 hover:underline"
            onClick={() => onSettingsChange({ timeZone: null })}
          >
            Use local time zone
          </button>
        )}
      </div>
    </div>
  )
}

export default DigitalClockWidget
