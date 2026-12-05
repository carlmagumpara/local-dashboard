import { ThemeProvider } from './contexts/ThemeProvider'
import { DashboardProvider } from './contexts/DashboardContext'
import { ToastProvider } from './components/ui/Toast'
import { DashboardLayout } from './features/dashboard/DashboardLayout'

export default function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <DashboardProvider>
          <DashboardLayout />
        </DashboardProvider>
      </ToastProvider>
    </ThemeProvider>
  )
}
