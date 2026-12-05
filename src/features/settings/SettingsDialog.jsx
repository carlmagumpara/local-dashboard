import { useRef, useState } from 'react'
import { Moon, Sun, Monitor, Palette, LayoutGrid, Database, Clock, Thermometer, Calendar, ChevronUp, ChevronDown, Eye, EyeOff, Trash2, RotateCcw, Download, Upload, Plus } from 'lucide-react'
import { Dialog } from '../../components/ui/Dialog'
import { ConfirmDialog } from '../../components/ui/ConfirmDialog'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { Label } from '../../components/ui/Label'
import { Select } from '../../components/ui/Select'
import { Switch } from '../../components/ui/Switch'
import { useToast } from '../../components/ui/Toast'
import { useTheme } from '../../contexts/ThemeProvider'
import { useDashboard } from '../../contexts/dashboardContext'
import { getWidgetDefinition } from '../../data/widgetRegistry'
import { BackgroundSettings } from './BackgroundSettings'
import { exportDashboard, validateBackup, applyBackup, resetEverything } from './dashboardData'

const TABS = [
  { id: 'appearance', label: 'Appearance', icon: Palette },
  { id: 'background', label: 'Background', icon: Palette },
  { id: 'widgets', label: 'Widgets', icon: LayoutGrid },
  { id: 'data', label: 'Data', icon: Database },
]

const WEEK_STARTS = [
  { value: 0, label: 'Sunday' },
  { value: 1, label: 'Monday' },
  { value: 6, label: 'Saturday' },
]

export function SettingsDialog({ open, onClose, onAddWidget }) {
  const [tab, setTab] = useState('appearance')
  const { theme, setTheme } = useTheme()
  const { settings, updateSettings } = useDashboard()
  const toast = useToast()

  return (
    <Dialog open={open} onClose={onClose} title="Settings" size="lg" className="sm:max-w-3xl">
      <div className="flex flex-col gap-4 sm:flex-row">
        {/* Tab list */}
        <nav className="flex shrink-0 gap-1 overflow-x-auto sm:w-40 sm:flex-col" aria-label="Settings sections">
          {TABS.map((t) => {
            const Icon = t.icon
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                aria-current={tab === t.id ? 'page' : undefined}
                className={`flex items-center gap-2 rounded-xl px-3 py-2 text-left text-sm transition-colors ${
                  tab === t.id ? 'bg-indigo-500/10 font-medium text-indigo-600 dark:text-indigo-300' : 'text-neutral-600 hover:bg-neutral-900/5 dark:text-neutral-300 dark:hover:bg-white/10'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {t.label}
              </button>
            )
          })}
        </nav>

        <div className="min-w-0 flex-1">
          {tab === 'appearance' && (
            <div className="space-y-4">
              <section>
                <Label>Theme</Label>
                <div className="flex gap-1.5">
                  {[
                    { value: 'light', label: 'Light', icon: Sun },
                    { value: 'dark', label: 'Dark', icon: Moon },
                    { value: 'system', label: 'System', icon: Monitor },
                  ].map((t) => (
                    <button
                      key={t.value}
                      onClick={() => setTheme(t.value)}
                      aria-pressed={theme === t.value}
                      className={`flex flex-1 items-center justify-center gap-2 rounded-xl border px-3 py-2 text-sm transition-colors ${
                        theme === t.value ? 'border-indigo-500 bg-indigo-500/10 text-indigo-600 dark:text-indigo-300' : 'border-neutral-200 hover:bg-neutral-900/5 dark:border-white/10 dark:hover:bg-white/10'
                      }`}
                    >
                      <t.icon className="h-4 w-4" /> {t.label}
                    </button>
                  ))}
                </div>
              </section>

              <section>
                <Label><Clock className="mr-1 inline h-3 w-3" /> Clock format</Label>
                <Select value={settings.hourFormat} onChange={(e) => updateSettings({ hourFormat: Number(e.target.value) })}>
                  <option value={12}>12-hour</option>
                  <option value={24}>24-hour</option>
                </Select>
              </section>

              <section>
                <Label><Thermometer className="mr-1 inline h-3 w-3" /> Temperature unit</Label>
                <Select value={settings.temperatureUnit} onChange={(e) => updateSettings({ temperatureUnit: e.target.value })}>
                  <option value="celsius">Celsius (°C)</option>
                  <option value="fahrenheit">Fahrenheit (°F)</option>
                </Select>
              </section>

              <section>
                <Label><Calendar className="mr-1 inline h-3 w-3" /> Week starts on</Label>
                <Select value={settings.weekStart} onChange={(e) => updateSettings({ weekStart: Number(e.target.value) })}>
                  {WEEK_STARTS.map((w) => (
                    <option key={w.value} value={w.value}>{w.label}</option>
                  ))}
                </Select>
              </section>

              <section>
                <Label htmlFor="greeting-name-setting">Your name (for greetings)</Label>
                <Input
                  id="greeting-name-setting"
                  value={settings.greetingName || ''}
                  onChange={(e) => updateSettings({ greetingName: e.target.value })}
                  placeholder="What should we call you?"
                />
              </section>
            </div>
          )}

          {tab === 'background' && <BackgroundSettings />}

          {tab === 'widgets' && <WidgetLayoutSettings onAddWidget={onAddWidget} />}

          {tab === 'data' && <DataSettings onClose={onClose} toast={toast} />}
        </div>
      </div>
    </Dialog>
  )
}

function WidgetLayoutSettings({ onAddWidget }) {
  const { widgets, toggleWidgetHidden, moveWidget, removeWidget, restoreDefaultLayout } = useDashboard()
  const toast = useToast()
  const [confirmReset, setConfirmReset] = useState(false)

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <Button size="sm" onClick={onAddWidget}><Plus className="h-3.5 w-3.5" /> Add widget</Button>
        <Button variant="ghost" size="sm" onClick={() => setConfirmReset(true)}><RotateCcw className="h-3.5 w-3.5" /> Restore defaults</Button>
      </div>
      <ul className="max-h-[50vh] space-y-1 overflow-y-auto">
        {widgets.length === 0 && <li className="py-4 text-center text-xs text-neutral-500">No widgets.</li>}
        {widgets.map((w, i) => {
          const def = getWidgetDefinition(w.type)
          const Icon = def?.icon
          return (
            <li key={w.id} className={`flex items-center gap-2 rounded-xl border px-2.5 py-2 dark:border-white/10 ${w.hidden ? 'opacity-50' : ''}`}>
              {Icon && <Icon className="h-4 w-4 shrink-0 text-neutral-400" />}
              <span className="min-w-0 flex-1 truncate text-sm">{w.title || def?.name || w.type}</span>
              <span className="shrink-0 rounded-full bg-neutral-900/5 px-2 py-0.5 text-[10px] text-neutral-500 dark:bg-white/10">{w.size}</span>
              <Button variant="ghost" size="icon-sm" aria-label={w.hidden ? 'Show' : 'Hide'} onClick={() => toggleWidgetHidden(w.id)}>
                {w.hidden ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
              </Button>
              <Button variant="ghost" size="icon-sm" aria-label="Move up" disabled={i === 0} onClick={() => moveWidget(w.id, -1)}><ChevronUp className="h-3.5 w-3.5" /></Button>
              <Button variant="ghost" size="icon-sm" aria-label="Move down" disabled={i === widgets.length - 1} onClick={() => moveWidget(w.id, 1)}><ChevronDown className="h-3.5 w-3.5" /></Button>
              <Button variant="ghost" size="icon-sm" aria-label="Remove widget" className="hover:text-red-500" onClick={() => { removeWidget(w.id); toast.info('Widget removed. Data kept.') }}><Trash2 className="h-3.5 w-3.5" /></Button>
            </li>
          )
        })}
      </ul>
      <ConfirmDialog
        open={confirmReset}
        title="Restore default layout?"
        message="This resets widget order, visibility, sizes, and settings to defaults. Your notes, tasks, and other saved data are kept."
        confirmLabel="Restore defaults"
        onConfirm={() => { setConfirmReset(false); restoreDefaultLayout(); toast.success('Layout restored.') }}
        onCancel={() => setConfirmReset(false)}
      />
    </div>
  )
}

function DataSettings({ toast }) {
  const fileRef = useRef(null)
  const [confirmImport, setConfirmImport] = useState(null) // validated payload
  const [confirmReset, setConfirmReset] = useState(false)

  const onExport = () => {
    try {
      exportDashboard()
      toast.success('Backup exported.')
    } catch {
      toast.error('Could not export backup.')
    }
  }

  const onImportFile = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    try {
      const text = await file.text()
      const parsed = JSON.parse(text)
      const result = validateBackup(parsed)
      if (!result.ok) {
        toast.error(`Invalid backup: ${result.errors.join(' ')}`)
        return
      }
      for (const w of result.warnings) toast.warning(w)
      setConfirmImport(result)
    } catch (err) {
      toast.error(`Could not read backup: ${err.message}`)
    }
  }

  const doImport = () => {
    if (!confirmImport) return
    // Save a backup of current data first — never silently overwrite.
    exportDashboard()
    applyBackup(confirmImport)
    setConfirmImport(null)
    toast.success('Backup imported. Reloading…')
    setTimeout(() => window.location.reload(), 600)
  }

  const doReset = async () => {
    await resetEverything()
    setConfirmReset(false)
    window.location.reload()
  }

  return (
    <div className="space-y-4">
      <section className="rounded-xl border border-neutral-200 p-3 dark:border-white/10">
        <Label><Download className="mr-1 inline h-3 w-3" /> Export dashboard</Label>
        <p className="mb-2 text-xs text-neutral-500">Download all settings, layout, notes, tasks, events, habits, links, and preferences as JSON. (Uploaded images live in IndexedDB and aren't inside the JSON.)</p>
        <Button variant="secondary" size="sm" onClick={onExport}><Download className="h-3.5 w-3.5" /> Export JSON</Button>
      </section>

      <section className="rounded-xl border border-neutral-200 p-3 dark:border-white/10">
        <Label><Upload className="mr-1 inline h-3 w-3" /> Import dashboard</Label>
        <p className="mb-2 text-xs text-neutral-500">Validate and restore a previously exported backup. A backup of your current data is downloaded first. Nothing is overwritten silently.</p>
        <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={onImportFile} />
        <Button variant="secondary" size="sm" onClick={() => fileRef.current?.click()}><Upload className="h-3.5 w-3.5" /> Choose backup file</Button>
      </section>

      <section className="rounded-xl border border-red-300 p-3 dark:border-red-500/30">
        <Label className="text-red-600 dark:text-red-400"><RotateCcw className="mr-1 inline h-3 w-3" /> Reset dashboard</Label>
        <p className="mb-2 text-xs text-neutral-500">Erase all local data, widgets, settings, notes, tasks, and uploaded images on this device. This cannot be undone.</p>
        <Button variant="danger" size="sm" onClick={() => setConfirmReset(true)}><Trash2 className="h-3.5 w-3.5" /> Reset everything</Button>
      </section>

      <ConfirmDialog
        open={!!confirmImport}
        title="Import backup?"
        message={confirmImport ? `This will replace your current dashboard data with ${confirmImport.keyCount} entr${confirmImport.keyCount === 1 ? 'y' : 'ies'} from the backup. A backup of your current data will be downloaded first.` : ''}
        confirmLabel="Import & replace"
        onConfirm={doImport}
        onCancel={() => setConfirmImport(null)}
      />
      <ConfirmDialog
        open={confirmReset}
        title="Reset everything?"
        message="All local data will be permanently erased. This cannot be undone."
        confirmLabel="Erase everything"
        danger
        onConfirm={doReset}
        onCancel={() => setConfirmReset(false)}
      />
    </div>
  )
}

export default SettingsDialog
