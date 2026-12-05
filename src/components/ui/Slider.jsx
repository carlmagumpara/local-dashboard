import { forwardRef } from 'react'
import { twMerge } from 'tailwind-merge'

export const Slider = forwardRef(function Slider({ className = '', ...props }, ref) {
  return (
    <input
      ref={ref}
      type="range"
      className={twMerge(
        'h-1.5 w-full cursor-pointer appearance-none rounded-full bg-neutral-300 accent-indigo-600 dark:bg-white/15 dark:accent-indigo-500',
        className,
      )}
      {...props}
    />
  )
})

export default Slider
