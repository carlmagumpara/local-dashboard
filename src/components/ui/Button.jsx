import { forwardRef } from 'react'
import { twMerge } from 'tailwind-merge'

const VARIANTS = {
  primary:
    'bg-indigo-600 text-white hover:bg-indigo-500 active:bg-indigo-700 shadow-sm disabled:opacity-50 dark:bg-indigo-500 dark:hover:bg-indigo-400',
  secondary:
    'bg-neutral-900/5 text-neutral-800 hover:bg-neutral-900/10 dark:bg-white/10 dark:text-neutral-100 dark:hover:bg-white/15',
  ghost: 'bg-transparent text-neutral-600 hover:bg-neutral-900/5 hover:text-neutral-900 dark:text-neutral-300 dark:hover:bg-white/10 dark:hover:text-white',
  danger: 'bg-red-600 text-white hover:bg-red-500 active:bg-red-700 shadow-sm disabled:opacity-50 dark:bg-red-600 dark:hover:bg-red-500',
  outline:
    'border border-neutral-300 bg-transparent text-neutral-800 hover:bg-neutral-100 dark:border-white/15 dark:text-neutral-100 dark:hover:bg-white/10',
}

const SIZES = {
  sm: 'h-8 px-2.5 text-xs gap-1.5',
  md: 'h-9 px-3.5 text-sm gap-2',
  lg: 'h-11 px-5 text-sm gap-2',
  icon: 'h-9 w-9 p-0',
  'icon-sm': 'h-8 w-8 p-0',
}

export const Button = forwardRef(function Button(
  { variant = 'primary', size = 'md', className = '', children, type = 'button', ...props },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      className={twMerge(
        'inline-flex items-center justify-center rounded-xl font-medium transition-colors duration-150 focus-visible:outline-none disabled:pointer-events-none',
        VARIANTS[variant] || VARIANTS.primary,
        SIZES[size] || SIZES.md,
        className,
      )}
      {...props}
    >
      {children}
    </button>
  )
})

export default Button
