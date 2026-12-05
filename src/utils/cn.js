import { twMerge } from 'tailwind-merge'

// Merge Tailwind classes safely; later classes win on conflicts.
export function cn(...inputs) {
  return twMerge(inputs.filter(Boolean).join(' '))
}

export { twMerge }
