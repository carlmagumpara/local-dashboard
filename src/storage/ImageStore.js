// ImageStore — IndexedDB-backed storage for large image files (gallery photos,
// custom backgrounds). Only lightweight identifiers go into LocalStorage.

const DB_NAME = 'mld-images'
const STORE = 'images'
const VERSION = 1

let dbPromise = null

function openDB() {
  if (dbPromise) return dbPromise
  dbPromise = new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB is not available in this browser.'))
      return
    }
    const req = indexedDB.open(DB_NAME, VERSION)
    req.onupgradeneeded = () => {
      const db = req.result
      if (!db.objectStoreNames.contains(STORE)) {
        db.createObjectStore(STORE, { keyPath: 'id' })
      }
    }
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error || new Error('Failed to open IndexedDB.'))
  })
  return dbPromise
}

function tx(mode, fn) {
  return openDB().then(
    (db) =>
      new Promise((resolve, reject) => {
        const t = db.transaction(STORE, mode)
        const store = t.objectStore(STORE)
        let result
        try {
          result = fn(store)
        } catch (err) {
          reject(err)
          return
        }
        t.oncomplete = () => resolve(result?.result !== undefined ? result.result : result)
        t.onerror = () => reject(t.error)
        t.onabort = () => reject(t.error || new Error('IndexedDB transaction aborted.'))
      }),
  )
}

export const ImageStore = {
  async put(record) {
    // record: { id, blob, name, type, size, createdAt, ...meta }
    await tx('readwrite', (s) => s.put(record))
    return record.id
  },

  async get(id) {
    return tx('readonly', (s) => s.get(id)).then((r) => r ?? null)
  },

  async delete(id) {
    await tx('readwrite', (s) => s.delete(id))
  },

  async list() {
    return tx('readonly', (s) => s.getAll()).then((r) => r ?? [])
  },

  async clear() {
    await tx('readwrite', (s) => s.clear())
  },

  // Convenience: object URL for a stored image. Caller must revoke.
  async objectURL(id) {
    const rec = await this.get(id)
    if (!rec || !rec.blob) return null
    return URL.createObjectURL(rec.blob)
  },
}

export default ImageStore
