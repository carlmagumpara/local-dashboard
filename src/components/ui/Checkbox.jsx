import { forwardRef } from 'react'
import { twMerge } from 'tailwind-merge'
import { Check } from 'lucide-react'

export const Checkbox = forwardRef(function Checkbox({ className = '', label, checked, onChange, id, ...props }, ref) {
  const checkboxId = id || (label ? `cb-${String(label).toLowerCase().replace(/\s+/g, '-')}` : undefined)
  return (
    <label htmlFor={checkboxId} className={twMerge('inline-flex cursor-pointer items-center gap-2 text-sm', className)}>
      <span className="relative inline-flex h-4 w-4 items-center justify-center">
        <input
          ref={ref}
          id={checkboxId}
          type="checkbox"
          checked={checked}
          onChange={onChange}
          className="peer h-4 w-4 cursor-pointer appearance-none rounded border border-neutral-300 bg-white/80 transition-colors checked:border-indigo-600 checked:bg-indigo-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40 dark:border-white/20 dark:bg-white/5 dark:checked:border-indigo-500 dark:checked:bg-indigo-500"
          {...props}
        />
        <Check className="pointer-events-none absolute h-3 w-3 text-white opacity-0 transition-opacity peer-checked:opacity-100" strokeWidth={3} />
      </span>
      {label && <span className="text-neutral-700 dark:text-neutral-200">{label}</span>}
    </label>
  )
})

export default Checkbox
