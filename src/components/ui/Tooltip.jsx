import { twMerge } from 'tailwind-merge'

// Lightweight tooltip shown on hover/focus. Content is also exposed to
// assistive tech via aria-label on the child when provided by the caller.
export function Tooltip({ label, children, side = 'top', className = '' }) {
  const sideClasses = {
    top: 'bottom-full left-1/2 mb-1.5 -translate-x-1/2',
    bottom: 'top-full left-1/2 mt-1.5 -translate-x-1/2',
    left: 'right-full top-1/2 mr-1.5 -translate-y-1/2',
    right: 'left-full top-1/2 ml-1.5 -translate-y-1/2',
  }
  return (
    <span className={twMerge('group relative inline-flex', className)}>
      {children}
      <span
        role="tooltip"
        className={twMerge(
          'pointer-events-none absolute z-50 whitespace-nowrap rounded-lg bg-neutral-900 px-2 py-1 text-[11px] font-medium text-white opacity-0 shadow transition-opacity group-hover:opacity-100 group-focus-within:opacity-100 dark:bg-neutral-800',
          sideClasses[side] || sideClasses.top,
        )}
      >
        {label}
      </span>
    </span>
  )
}

export default Tooltip
