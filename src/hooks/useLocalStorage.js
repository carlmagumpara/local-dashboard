import { useCallback, useEffect, useRef, useState } from 'react'
import { StorageService } from '../storage/StorageService'

// React state synchronized with namespaced LocalStorage.
// `options.debounce` (ms) debounces writes for frequently-changing values;
// pending writes are flushed on unmount.
export function useLocalStorage(key, initialValue, options = {}) {
  const { debounce = 0 } = options
  const [value, setValue] = useState(() => {
    const stored = StorageService.get(key, undefined)
    if (stored !== undefined && stored !== null) return stored
    return typeof initialValue === 'function' ? initialValue() : initialValue
  })

  const keyRef = useRef(key)
  keyRef.current = key

  const pendingRef = useRef(null)
  const timerRef = useRef(null)

  useEffect(() => {
    if (!debounce) {
      StorageService.set(key, value)
      return
    }
    pendingRef.current = { key, value }
    clearTimeout(timerRef.current)
    timerRef.current = setTimeout(() => {
      StorageService.set(key, value)
      pendingRef.current = null
    }, debounce)
    return () => clearTimeout(timerRef.current)
  }, [key, value, debounce])

  // Flush any pending debounced write on unmount.
  useEffect(
    () => () => {
      clearTimeout(timerRef.current)
      if (pendingRef.current) {
        StorageService.set(pendingRef.current.key, pendingRef.current.value)
        pendingRef.current = null
      }
    },
    [],
  )

  // Sync across tabs.
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key !== StorageService.key(keyRef.current)) return
      try {
        setValue(e.newValue === null ? (typeof initialValue === 'function' ? initialValue() : initialValue) : JSON.parse(e.newValue))
      } catch {
        /* ignore */
      }
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const update = useCallback((next) => {
    setValue((prev) => (typeof next === 'function' ? next(prev) : next))
  }, [])

  return [value, update]
}

export default useLocalStorage
