import { useEffect, useState } from 'react'
import { Plus } from 'lucide-react'
import { useDashboard } from '../../contexts/dashboardContext'
import { ImageStore } from '../../storage/ImageStore'
import { resolveBackground } from '../../utils/background'
import { Button } from '../../components/ui/Button'
import { DashboardHeader } from './DashboardHeader'
import { WidgetGrid } from './WidgetGrid'
import { AddWidgetDialog } from './AddWidgetDialog'
import { ClockHero } from '../../components/widgets/ClockHero'
import { SettingsDialog } from '../settings/SettingsDialog'

export function DashboardLayout() {
  const { settings } = useDashboard()
  const [addOpen, setAddOpen] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [bgUrl, setBgUrl] = useState(null)

  const bg = settings.background || {}
  const imageId = bg.type === 'image' ? bg.imageId : null

  useEffect(() => {
    let cancelled = false
    let created = null
    if (!imageId) {
      setBgUrl(null)
      return
    }
    ImageStore.objectURL(imageId).then((u) => {
      if (cancelled) {
        if (u) URL.revokeObjectURL(u)
        return
      }
      created = u
      setBgUrl(u)
    })
    return () => {
      cancelled = true
      if (created) URL.revokeObjectURL(created)
    }
  }, [imageId])

  const resolved = resolveBackground(bg, bgUrl)

  return (
    <div className="relative min-h-screen">
      {/* Background layer */}
      <div className="fixed inset-0 -z-20 overflow-hidden" aria-hidden="true">
        <div className="absolute inset-0 bg-neutral-100 dark:bg-neutral-950" />
        {resolved.color && <div className="absolute inset-0" style={{ backgroundColor: resolved.color }} />}
        {resolved.image && (
          <div
            className="absolute inset-0 scale-105"
            style={{
              backgroundImage: resolved.image,
              backgroundSize: resolved.size,
              backgroundPosition: resolved.position,
              backgroundRepeat: 'no-repeat',
              filter: `blur(${resolved.blur}px) brightness(${resolved.brightness}%)`,
            }}
          />
        )}
        {/* Dark overlay for readability */}
        <div className="absolute inset-0" style={{ backgroundColor: `rgba(0,0,0,${resolved.overlayOpacity / 100})` }} />
      </div>

      <main className="mx-auto w-full max-w-7xl px-3 py-5 sm:px-5 lg:px-8">
        <DashboardHeader onOpenSettings={() => setSettingsOpen(true)} />
        <ClockHero />

        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="text-xs font-medium tracking-wide text-neutral-500 uppercase dark:text-neutral-400">Widgets</h2>
          <Button onClick={() => setAddOpen(true)} aria-label="Add widget">
            <Plus className="h-4 w-4" /> Add Widget
          </Button>
        </div>

        <WidgetGrid />
      </main>

      <AddWidgetDialog open={addOpen} onClose={() => setAddOpen(false)} />
      <SettingsDialog
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        onAddWidget={() => { setSettingsOpen(false); setAddOpen(true) }}
      />
    </div>
  )
}

export default DashboardLayout
