import { twMerge } from 'tailwind-merge'

const TONES = {
  neutral: 'bg-neutral-900/5 text-neutral-600 dark:bg-white/10 dark:text-neutral-300',
  indigo: 'bg-indigo-500/10 text-indigo-600 dark:bg-indigo-400/15 dark:text-indigo-300',
  green: 'bg-emerald-500/10 text-emerald-600 dark:bg-emerald-400/15 dark:text-emerald-300',
  amber: 'bg-amber-500/10 text-amber-600 dark:bg-amber-400/15 dark:text-amber-300',
  red: 'bg-red-500/10 text-red-600 dark:bg-red-400/15 dark:text-red-300',
  blue: 'bg-sky-500/10 text-sky-600 dark:bg-sky-400/15 dark:text-sky-300',
}

export function Badge({ tone = 'neutral', className = '', children, ...props }) {
  return (
    <span
      className={twMerge(
        'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium',
        TONES[tone] || TONES.neutral,
        className,
      )}
      {...props}
    >
      {children}
    </span>
  )
}

export default Badge
