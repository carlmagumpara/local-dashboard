import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { twMerge } from 'tailwind-merge'
import { X } from 'lucide-react'
import { Button } from './Button'

// Accessible modal dialog. ESC closes, click on overlay closes, focus is
// trapped inside while open and restored on close.
export function Dialog({ open, onClose, title, description, children, footer, className = '', size = 'md' }) {
  const panelRef = useRef(null)
  const previouslyFocused = useRef(null)
  // Keep the latest onClose without re-running the focus effect on every render.
  const onCloseRef = useRef(onClose)
  useEffect(() => {
    onCloseRef.current = onClose
  })

  useEffect(() => {
    if (!open) return undefined
    previouslyFocused.current = document.activeElement
    const panel = panelRef.current
    const focusables = () =>
      panel
        ? [...panel.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])')].filter(
            (el) => !el.disabled && el.offsetParent !== null,
          )
        : []

    // Focus first element or the panel ONCE on open. Never re-focus on re-render,
    // so controlled inputs (e.g. "Your name (for greetings)") keep focus on typing.
    const items = focusables()
    ;(items[0] || panel)?.focus()

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation()
        onCloseRef.current?.()
        return
      }
      if (e.key === 'Tab') {
        const list = focusables()
        if (list.length === 0) {
          e.preventDefault()
          return
        }
        const first = list[0]
        const last = list[list.length - 1]
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault()
          last.focus()
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault()
          first.focus()
        }
      }
    }

    document.addEventListener('keydown', onKeyDown, true)
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKeyDown, true)
      document.body.style.overflow = prevOverflow
      // Restore focus only when the dialog closes / unmounts.
      previouslyFocused.current?.focus?.()
    }
    // Run only when `open` toggles. onClose is read via ref; `settings`/re-render
    // of children must NOT re-trigger focus stealing.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  if (!open) return null

  const SIZES = { sm: 'max-w-sm', md: 'max-w-lg', lg: 'max-w-2xl', xl: 'max-w-4xl' }

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-4">
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={typeof title === 'string' ? title : undefined}
        tabIndex={-1}
        className={twMerge(
          'glass-strong relative z-10 flex max-h-[90vh] w-full flex-col rounded-b-none sm:rounded-2xl',
          SIZES[size] || SIZES.md,
          className,
        )}
      >
        <div className="flex items-start justify-between gap-4 border-b border-neutral-200/70 p-4 dark:border-white/10">
          <div className="min-w-0">
            {title && <h2 className="text-base font-semibold text-neutral-900 dark:text-neutral-100">{title}</h2>}
            {description && <p className="mt-0.5 text-xs text-neutral-500 dark:text-neutral-400">{description}</p>}
          </div>
          <Button variant="ghost" size="icon-sm" onClick={onClose} aria-label="Close dialog">
            <X className="h-4 w-4" />
          </Button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto p-4">{children}</div>
        {footer && <div className="border-t border-neutral-200/70 p-4 dark:border-white/10">{footer}</div>}
      </div>
    </div>,
    document.body,
  )
}

export default Dialog
