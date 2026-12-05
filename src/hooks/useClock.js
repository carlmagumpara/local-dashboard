import { useEffect, useState } from 'react'

// Ticking Date, updated every `intervalMs`. Cleans up its interval.
export function useClock(intervalMs = 1000) {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), intervalMs)
    return () => clearInterval(id)
  }, [intervalMs])
  return now
}

// Shared per-second tick for widgets that need wall-clock updates.
export function useSecondTick() {
  return useClock(1000)
}

export default useClock
