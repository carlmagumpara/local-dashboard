import { forwardRef } from 'react'
import { twMerge } from 'tailwind-merge'

export const Select = forwardRef(function Select({ className = '', children, ...props }, ref) {
  return (
    <select
      ref={ref}
      className={twMerge(
        'h-9 w-full rounded-xl border border-neutral-300 bg-white/80 px-2.5 text-sm text-neutral-900 transition-colors focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 disabled:opacity-50 dark:border-white/15 dark:bg-white/5 dark:text-neutral-100',
        className,
      )}
      {...props}
    >
      {children}
    </select>
  )
})

export default Select
