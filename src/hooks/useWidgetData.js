import { useLocalStorage } from './useLocalStorage'

// Per-widget persistent data, stored separately from widget layout so removing
// a widget never accidentally deletes user data.
export function useWidgetData(widgetId, name, initialValue) {
  return useLocalStorage(`data.${widgetId}.${name}`, initialValue)
}

export default useWidgetData
