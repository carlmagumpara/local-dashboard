import { useEffect, useRef, useState } from 'react'

// Debounced value — useful for search inputs and frequent writes.
export function useDebounce(value, delay = 300) {
  const [debounced, setDebounced] = useState(value)
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(id)
  }, [value, delay])
  return debounced
}

// Debounced callback.
export function useDebouncedCallback(fn, delay = 300) {
  const fnRef = useRef(fn)
  fnRef.current = fn
  const timer = useRef(null)

  const debounced = useRef((...args) => {
    clearTimeout(timer.current)
    timer.current = setTimeout(() => fnRef.current(...args), delay)
  }).current

  useEffect(() => () => clearTimeout(timer.current), [])

  const flush = useRef((...args) => {
    clearTimeout(timer.current)
    fnRef.current(...args)
  }).current

  return [debounced, flush]
}

export default useDebounce
