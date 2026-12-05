import { useSecondTick } from '../../hooks/useClock'
import { Input } from '../ui/Input'
import { Label } from '../ui/Label'

export function greetingForHour(hour) {
  if (hour < 5) return 'Good night'
  if (hour < 12) return 'Good morning'
  if (hour < 18) return 'Good afternoon'
  return 'Good evening'
}

export function GreetingWidget({ settings, onSettingsChange }) {
  const now = useSecondTick()
  const name = (settings.name || '').trim()
  const greeting = greetingForHour(now.getHours())

  return (
    <div className="flex h-full flex-col justify-center py-2">
      <h2 className="text-lg font-semibold tracking-tight text-neutral-900 dark:text-neutral-50">
        {greeting}
        {name ? `, ${name}` : ''}
      </h2>
      <p className="mt-0.5 text-xs text-neutral-500 dark:text-neutral-400">
        {now.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}
      </p>
    </div>
  )
}

export function GreetingSettings({ settings, onSettingsChange }) {
  return (
    <div className="space-y-3">
      <div>
        <Label htmlFor="greeting-name">Display name</Label>
        <Input
          id="greeting-name"
          value={settings.name || ''}
          onChange={(e) => onSettingsChange({ name: e.target.value })}
          placeholder="Your name"
        />
      </div>
    </div>
  )
}

export default GreetingWidget
