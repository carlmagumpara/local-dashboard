// StorageService — safe, namespaced persistence on top of window.localStorage.
// Falls back to an in-memory map when storage is unavailable (private mode,
// disabled cookies, quota issues, SSR) and never throws.

const PREFIX = 'mld.'
const memory = new Map()

function hasStorage() {
  try {
    const k = `${PREFIX}__probe__`
    window.localStorage.setItem(k, '1')
    window.localStorage.removeItem(k)
    return true
  } catch {
    return false
  }
}

const available = typeof window !== 'undefined' && hasStorage()

function fullKey(name) {
  return name.startsWith(PREFIX) ? name : PREFIX + name
}

export const StorageService = {
  available,

  key(name) {
    return fullKey(name)
  },

  get(name, fallback = null) {
    const k = fullKey(name)
    try {
      if (available) {
        const raw = window.localStorage.getItem(k)
        if (raw === null) return memory.has(k) ? memory.get(k) : fallback
        return JSON.parse(raw)
      }
    } catch {
      // Corrupt JSON or storage error — return fallback.
    }
    return memory.has(k) ? memory.get(k) : fallback
  },

  set(name, value) {
    const k = fullKey(name)
    memory.set(k, value)
    if (!available) return false
    try {
      window.localStorage.setItem(k, JSON.stringify(value))
      return true
    } catch {
      // QuotaExceededError or storage blocked — keep in-memory copy.
      return false
    }
  },

  remove(name) {
    const k = fullKey(name)
    memory.delete(k)
    if (!available) return
    try {
      window.localStorage.removeItem(k)
    } catch {
      /* ignore */
    }
  },

  // All app keys (without the namespace prefix).
  keys() {
    const out = new Set(memory.keys())
    if (available) {
      try {
        for (let i = 0; i < window.localStorage.length; i++) {
          const k = window.localStorage.key(i)
          if (k && k.startsWith(PREFIX) && k !== `${PREFIX}__probe__`) out.add(k)
        }
      } catch {
        /* ignore */
      }
    }
    return [...out]
      .filter((k) => k !== `${PREFIX}__probe__`)
      .map((k) => k.slice(PREFIX.length))
  },

  // Snapshot of every namespaced key -> parsed value.
  exportAll() {
    const data = {}
    for (const name of this.keys()) {
      data[name] = this.get(name, null)
    }
    return data
  },

  importAll(data) {
    for (const [name, value] of Object.entries(data)) {
      this.set(name, value)
    }
  },

  clearAll() {
    for (const name of [...this.keys()]) this.remove(name)
    // Sweep any namespaced keys we might have missed.
    if (available) {
      try {
        const kill = []
        for (let i = 0; i < window.localStorage.length; i++) {
          const k = window.localStorage.key(i)
          if (k && k.startsWith(PREFIX)) kill.push(k)
        }
        kill.forEach((k) => window.localStorage.removeItem(k))
      } catch {
        /* ignore */
      }
    }
    memory.clear()
  },
}

export default StorageService
