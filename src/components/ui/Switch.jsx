import { forwardRef } from 'react'
import { twMerge } from 'tailwind-merge'

export const Switch = forwardRef(function Switch({ className = '', checked, onChange, label, id, ...props }, ref) {
  const switchId = id || (label ? `sw-${String(label).toLowerCase().replace(/\s+/g, '-')}` : undefined)
  return (
    <label htmlFor={switchId} className={twMerge('inline-flex cursor-pointer items-center gap-2.5 text-sm', className)}>
      <button
        ref={ref}
        id={switchId}
        type="button"
        role="switch"
        aria-checked={!!checked}
        onClick={(e) => {
          e.preventDefault()
          onChange?.(!checked)
        }}
        className={twMerge(
          'relative h-5 w-9 shrink-0 rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40',
          checked ? 'bg-indigo-600 dark:bg-indigo-500' : 'bg-neutral-300 dark:bg-white/15',
        )}
        {...props}
      >
        <span
          className={twMerge(
            'absolute top-0.5 left-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform',
            checked ? 'translate-x-4' : 'translate-x-0',
          )}
        />
      </button>
      {label && <span className="text-neutral-700 dark:text-neutral-200">{label}</span>}
    </label>
  )
})

export default Switch
