import { forwardRef } from 'react'
import { twMerge } from 'tailwind-merge'

export const Input = forwardRef(function Input({ className = '', type = 'text', ...props }, ref) {
  return (
    <input
      ref={ref}
      type={type}
      className={twMerge(
        'h-9 w-full rounded-xl border border-neutral-300 bg-white/80 px-3 text-sm text-neutral-900 placeholder:text-neutral-400 transition-colors focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 disabled:opacity-50 dark:border-white/15 dark:bg-white/5 dark:text-neutral-100 dark:placeholder:text-neutral-500',
        className,
      )}
      {...props}
    />
  )
})

export default Input
