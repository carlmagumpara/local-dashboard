import { useCallback, useMemo } from 'react'
import { useLocalStorage } from '../hooks/useLocalStorage'
import { DEFAULT_BACKGROUND } from '../data/backgrounds'
import { buildDefaultWidgets, createWidget, getWidgetDefinition } from '../data/widgetRegistry'
import { DashboardContext } from './dashboardContext'

export const DEFAULT_SETTINGS = {
  hourFormat: 24, // 12 | 24
  temperatureUnit: 'celsius', // celsius | fahrenheit
  weekStart: 1, // 0 = Sunday, 1 = Monday
  greetingName: '',
  background: DEFAULT_BACKGROUND,
}

export function DashboardProvider({ children }) {
  const [settings, setSettings] = useLocalStorage('settings', DEFAULT_SETTINGS, { debounce: 250 })
  const [widgets, setWidgets] = useLocalStorage('widgets', buildDefaultWidgets)

  // Merge persisted settings with defaults so new keys appear after updates.
  const mergedSettings = useMemo(
    () => ({
      ...DEFAULT_SETTINGS,
      ...(settings || {}),
      background: { ...DEFAULT_BACKGROUND, ...((settings && settings.background) || {}) },
    }),
    [settings],
  )

  const updateSettings = useCallback(
    (patch) => {
      setSettings((prev) => {
        const base = { ...DEFAULT_SETTINGS, ...(prev || {}), background: { ...DEFAULT_BACKGROUND, ...((prev && prev.background) || {}) } }
        const next = typeof patch === 'function' ? patch(base) : { ...base, ...patch }
        return next
      })
    },
    [setSettings],
  )

  const updateBackground = useCallback(
    (patch) => {
      setSettings((prev) => {
        const base = { ...DEFAULT_SETTINGS, ...(prev || {}) }
        const bg = { ...DEFAULT_BACKGROUND, ...(base.background || {}) }
        return { ...base, background: { ...bg, ...patch } }
      })
    },
    [setSettings],
  )

  // ---- Widget layout actions -------------------------------------------------
  const setWidgetList = useCallback((next) => setWidgets(next), [setWidgets])

  const addWidget = useCallback(
    (type) => {
      const def = getWidgetDefinition(type)
      if (!def) return null
      const widget = createWidget(type)
      setWidgets((prev) => [...(prev || []), widget])
      return widget
    },
    [setWidgets],
  )

  const removeWidget = useCallback(
    (id) => setWidgets((prev) => (prev || []).filter((w) => w.id !== id)),
    [setWidgets],
  )

  const updateWidget = useCallback(
    (id, patch) =>
      setWidgets((prev) =>
        (prev || []).map((w) => (w.id === id ? { ...w, ...patch, settings: patch.settings ? { ...w.settings, ...patch.settings } : w.settings } : w)),
      ),
    [setWidgets],
  )

  const updateWidgetSettings = useCallback(
    (id, patch) =>
      setWidgets((prev) =>
        (prev || []).map((w) => (w.id === id ? { ...w, settings: { ...w.settings, ...patch } } : w)),
      ),
    [setWidgets],
  )

  const toggleWidgetHidden = useCallback(
    (id) => setWidgets((prev) => (prev || []).map((w) => (w.id === id ? { ...w, hidden: !w.hidden } : w))),
    [setWidgets],
  )

  const duplicateWidget = useCallback(
    (id) =>
      setWidgets((prev) => {
        const list = prev || []
        const idx = list.findIndex((w) => w.id === id)
        if (idx === -1) return list
        const original = list[idx]
        const def = getWidgetDefinition(original.type)
        const copy = {
          ...original,
          id: `${original.type}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
          hidden: false,
          settings: JSON.parse(JSON.stringify(original.settings || def?.defaultSettings || {})),
        }
        const next = [...list]
        next.splice(idx + 1, 0, copy)
        return next
      }),
    [setWidgets],
  )

  const moveWidget = useCallback(
    (id, direction) =>
      setWidgets((prev) => {
        const list = [...(prev || [])]
        const idx = list.findIndex((w) => w.id === id)
        const target = idx + direction
        if (idx === -1 || target < 0 || target >= list.length) return list
        const [item] = list.splice(idx, 1)
        list.splice(target, 0, item)
        return list
      }),
    [setWidgets],
  )

  const reorderWidgets = useCallback(
    (orderedIds) =>
      setWidgets((prev) => {
        const list = prev || []
        const map = new Map(list.map((w) => [w.id, w]))
        const next = orderedIds.map((id) => map.get(id)).filter(Boolean)
        // Append any not mentioned (shouldn't happen).
        for (const w of list) if (!orderedIds.includes(w.id)) next.push(w)
        return next
      }),
    [setWidgets],
  )

  const restoreDefaultLayout = useCallback(() => setWidgets(buildDefaultWidgets()), [setWidgets])

  const value = useMemo(
    () => ({
      settings: mergedSettings,
      updateSettings,
      updateBackground,
      widgets: widgets || [],
      setWidgetList,
      addWidget,
      removeWidget,
      updateWidget,
      updateWidgetSettings,
      toggleWidgetHidden,
      duplicateWidget,
      moveWidget,
      reorderWidgets,
      restoreDefaultLayout,
    }),
    [
      mergedSettings,
      updateSettings,
      updateBackground,
      widgets,
      setWidgetList,
      addWidget,
      removeWidget,
      updateWidget,
      updateWidgetSettings,
      toggleWidgetHidden,
      duplicateWidget,
      moveWidget,
      reorderWidgets,
      restoreDefaultLayout,
    ],
  )

  return <DashboardContext.Provider value={value}>{children}</DashboardContext.Provider>
}

export { useDashboard } from './dashboardContext'

export default DashboardProvider
