import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react'
import { CheckCircle2, Info, XCircle, AlertTriangle, X } from 'lucide-react'
import { twMerge } from 'tailwind-merge'

const ToastContext = createContext(null)

const ICONS = {
  success: CheckCircle2,
  info: Info,
  error: XCircle,
  warning: AlertTriangle,
}

const TONES = {
  success: 'text-emerald-500',
  info: 'text-indigo-500',
  error: 'text-red-500',
  warning: 'text-amber-500',
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])
  const idRef = useRef(0)

  const dismiss = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const toast = useCallback(
    (message, type = 'info', opts = {}) => {
      const id = ++idRef.current
      const item = { id, message, type, duration: opts.duration ?? 3200 }
      setToasts((prev) => [...prev, item])
      if (item.duration > 0) {
        setTimeout(() => dismiss(id), item.duration)
      }
      return id
    },
    [dismiss],
  )

  const value = useMemo(
    () => ({
      toast,
      dismiss,
      success: (m, o) => toast(m, 'success', o),
      error: (m, o) => toast(m, 'error', o),
      warning: (m, o) => toast(m, 'warning', o),
      info: (m, o) => toast(m, 'info', o),
    }),
    [toast, dismiss],
  )

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="pointer-events-none fixed bottom-4 right-4 z-[100] flex w-[min(92vw,360px)] flex-col gap-2">
        {toasts.map((t) => {
          const Icon = ICONS[t.type] || Info
          return (
            <div
              key={t.id}
              role="status"
              className="glass-strong pointer-events-auto flex items-start gap-3 rounded-xl p-3.5 shadow-lg"
            >
              <Icon className={twMerge('mt-0.5 h-4 w-4 shrink-0', TONES[t.type])} />
              <p className="min-w-0 flex-1 text-sm text-neutral-800 dark:text-neutral-100">{t.message}</p>
              <button
                onClick={() => dismiss(t.id)}
                aria-label="Dismiss notification"
                className="shrink-0 rounded-lg p-1 text-neutral-400 hover:bg-neutral-900/5 hover:text-neutral-700 dark:hover:bg-white/10 dark:hover:text-neutral-200"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          )
        })}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast() {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast must be used within ToastProvider')
  return ctx
}

export default ToastProvider
