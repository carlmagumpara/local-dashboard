import { StorageService } from '../../storage/StorageService'
import { ImageStore } from '../../storage/ImageStore'
import { DEFAULT_BACKGROUND } from '../../data/backgrounds'
import { DEFAULT_SETTINGS } from '../../contexts/DashboardContext'

export const BACKUP_APP = 'My Local Dashboard'
export const BACKUP_VERSION = 1

const BLOCKED_KEYS = new Set(['__proto__', 'prototype', 'constructor'])

// Gather everything (settings, widgets, notes, tasks, habits, links, images ids…)
export function buildBackup() {
  return {
    app: BACKUP_APP,
    version: BACKUP_VERSION,
    exportedAt: new Date().toISOString(),
    data: StorageService.exportAll(),
  }
}

export function downloadJSON(filename, obj) {
  const blob = new Blob([JSON.stringify(obj, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function exportDashboard() {
  const stamp = new Date().toISOString().slice(0, 10)
  downloadJSON(`my-local-dashboard-backup-${stamp}.json`, buildBackup())
}

// Validate a parsed backup. Returns { ok, errors, warnings, data, keyCount }.
export function validateBackup(raw) {
  const errors = []
  const warnings = []

  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { ok: false, errors: ['File is not a valid dashboard backup (expected a JSON object).'], warnings, data: {}, keyCount: 0 }
  }

  if (raw.app && raw.app !== BACKUP_APP) warnings.push(`Backup app name is "${raw.app}".`)
  if (raw.version !== undefined && typeof raw.version !== 'number') warnings.push('Missing or invalid version; attempting import anyway.')
  else if (typeof raw.version === 'number' && raw.version > BACKUP_VERSION) warnings.push(`Backup version ${raw.version} is newer than supported (${BACKUP_VERSION}).`)

  const data = raw.data && typeof raw.data === 'object' && !Array.isArray(raw.data) ? raw.data : null
  if (!data) {
    // Also accept a bare key/value object (legacy exports).
    const looksBare = Object.keys(raw).some((k) => k === 'settings' || k === 'widgets' || k === 'todos' || k === 'notes')
    if (looksBare) {
      const { app, version, exportedAt, data: _d, ...rest } = raw
      return validateBackup({ app: app || BACKUP_APP, version: version || BACKUP_VERSION, data: rest })
    }
    return { ok: false, errors: ['No "data" section found in backup.'], warnings, data: {}, keyCount: 0 }
  }

  const clean = {}
  for (const [key, value] of Object.entries(data)) {
    if (BLOCKED_KEYS.has(key)) {
      warnings.push(`Skipped unsafe key "${key}".`)
      continue
    }
    if (typeof key !== 'string' || key.length === 0 || key.length > 200) {
      warnings.push('Skipped an invalid key.')
      continue
    }
    // Structural spot-checks for critical keys.
    if (key === 'settings' && (typeof value !== 'object' || value === null || Array.isArray(value))) {
      errors.push('"settings" must be an object.')
      continue
    }
    if (key === 'widgets' && !Array.isArray(value)) {
      errors.push('"widgets" must be an array.')
      continue
    }
    if (key === 'todos' && !Array.isArray(value)) {
      errors.push('"todos" must be an array.')
      continue
    }
    if (key === 'notes' && !Array.isArray(value)) {
      errors.push('"notes" must be an array.')
      continue
    }
    if (key === 'habits' && !Array.isArray(value)) {
      errors.push('"habits" must be an array.')
      continue
    }
    clean[key] = value
  }

  if (Object.keys(clean).length === 0 && errors.length === 0) {
    errors.push('Backup contains no data.')
  }

  return { ok: errors.length === 0, errors, warnings, data: clean, keyCount: Object.keys(clean).length }
}

export function applyBackup(validated) {
  StorageService.importAll(validated.data)
}

export async function resetEverything() {
  StorageService.clearAll()
  try {
    await ImageStore.clear()
  } catch {
    /* ignore */
  }
  // Restore defaults explicitly so reset always lands on DEFAULT_SETTINGS,
  // including the default background (Preset, 7th choice).
  StorageService.set('settings', { ...DEFAULT_SETTINGS, background: { ...DEFAULT_BACKGROUND } })
  // Remove all widgets on reset — start with an empty dashboard.
  StorageService.set('widgets', [])
}
