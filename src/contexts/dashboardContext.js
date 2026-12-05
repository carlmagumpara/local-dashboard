import { createContext, useContext } from 'react'

// Context object + hook live in their own module to avoid a circular import
// (provider -> widget registry -> widgets -> context).
export const DashboardContext = createContext(null)

export function useDashboard() {
  const ctx = useContext(DashboardContext)
  if (!ctx) throw new Error('useDashboard must be used within DashboardProvider')
  return ctx
}
