import { Settings } from 'lucide-react'
import { Button } from '../../components/ui/Button'
import { useDashboard } from '../../contexts/dashboardContext'
import { useClock } from '../../hooks/useClock'

export function DashboardHeader({ onOpenSettings }) {
  const { settings } = useDashboard()
  const now = useClock(60000)

  return (
    <header className="mb-5 flex items-center justify-between gap-3">
      <div className="min-w-0">
        <h1 className="truncate text-sm font-semibold tracking-tight text-neutral-900 dark:text-neutral-100">My Local Dashboard</h1>
        <p className="truncate text-xs text-neutral-500 dark:text-neutral-400">
          {now.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
          {settings.greetingName ? ` · ${settings.greetingName}` : ''}
        </p>
      </div>
      <Button variant="secondary" size="md" onClick={onOpenSettings} aria-label="Open settings">
        <Settings className="h-4 w-4" /> <span className="hidden sm:inline">Settings</span>
      </Button>
    </header>
  )
}

export default DashboardHeader
