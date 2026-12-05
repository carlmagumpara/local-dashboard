import { useEffect, useRef, useState } from 'react'
import { twMerge } from 'tailwind-merge'

// Minimal accessible dropdown menu. Keyboard: ESC closes, arrows not required;
// trigger is a real button; items are keyboard focusable.
export function DropdownMenu({ trigger, children, align = 'end', className = '', menuClassName = '' }) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef(null)

  useEffect(() => {
    if (!open) return
    const onDown = (e) => {
      if (rootRef.current && !rootRef.current.contains(e.target)) setOpen(false)
    }
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div ref={rootRef} className={twMerge('relative inline-flex', className)}>
      <span onClick={() => setOpen((o) => !o)} className="inline-flex">
        {typeof trigger === 'function' ? trigger(open) : trigger}
      </span>
      {open && (
        <div
          role="menu"
          className={twMerge(
            'glass-strong absolute top-full z-40 mt-1.5 min-w-44 rounded-xl p-1.5',
            align === 'end' ? 'right-0' : 'left-0',
            menuClassName,
          )}
        >
          <div onClick={() => setOpen(false)}>{children}</div>
        </div>
      )}
    </div>
  )
}

export function DropdownMenuItem({ icon: Icon, danger = false, className = '', children, ...props }) {
  return (
    <button
      role="menuitem"
      type="button"
      className={twMerge(
        'flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-sm transition-colors',
        danger
          ? 'text-red-600 hover:bg-red-500/10 dark:text-red-400'
          : 'text-neutral-700 hover:bg-neutral-900/5 dark:text-neutral-200 dark:hover:bg-white/10',
        className,
      )}
      {...props}
    >
      {Icon && <Icon className="h-4 w-4 shrink-0" />}
      {children}
    </button>
  )
}

export default DropdownMenu
