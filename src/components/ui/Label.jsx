import { twMerge } from 'tailwind-merge'

export function Label({ className = '', children, ...props }) {
  return (
    <label
      className={twMerge('mb-1.5 block text-xs font-medium text-neutral-500 dark:text-neutral-400', className)}
      {...props}
    >
      {children}
    </label>
  )
}

export default Label
