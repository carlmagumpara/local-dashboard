import { useDashboard } from '../../contexts/dashboardContext'
import { useSecondTick } from '../../hooks/useClock'
import { formatTime, formatDate, localTimeZone } from '../../data/timezones'
import { greetingForHour } from './GreetingWidget'

// Prominent local clock + greeting shown above the widget grid.
export function ClockHero() {
  const { settings } = useDashboard()
  const now = useSecondTick()
  const tz = localTimeZone()
  const name = (settings.greetingName || '').trim()
  const greeting = greetingForHour(now.getHours())

  return (
    <section className="mb-5">
      <p className="text-sm font-medium text-neutral-500 dark:text-neutral-400">
        {greeting}
        {name ? `, ${name}` : ''}
      </p>
      <h1 className="mt-0.5 text-3xl font-semibold tracking-tight text-neutral-900 sm:text-4xl dark:text-neutral-50">
        {formatTime(now, tz, settings.hourFormat, true)}
      </h1>
      <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
        {formatDate(now, tz)} · {tz}
      </p>
    </section>
  )
}

export default ClockHero
