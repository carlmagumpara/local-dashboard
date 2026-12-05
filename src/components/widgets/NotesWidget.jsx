import { useEffect, useMemo, useRef, useState } from 'react'
import { Pin, PinOff, Plus, Search, Trash2 } from 'lucide-react'
import { useLocalStorage } from '../../hooks/useLocalStorage'
import { useDebouncedCallback } from '../../hooks/useDebounce'
import { Button } from '../ui/Button'
import { Input } from '../ui/Input'
import { TextArea } from '../ui/TextArea'

const NOTE_COLORS = {
  default: { dot: 'bg-neutral-400', tint: 'border-neutral-300 dark:border-white/10' },
  amber: { dot: 'bg-amber-400', tint: 'border-amber-400/50' },
  rose: { dot: 'bg-rose-400', tint: 'border-rose-400/50' },
  emerald: { dot: 'bg-emerald-400', tint: 'border-emerald-400/50' },
  sky: { dot: 'bg-sky-400', tint: 'border-sky-400/50' },
  violet: { dot: 'bg-violet-400', tint: 'border-violet-400/50' },
}

function newId() {
  return `note-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`
}

function fmtTime(ts) {
  if (!ts) return ''
  return new Date(ts).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
}

export function NotesWidget({ settings }) {
  const [notes, setNotes] = useLocalStorage('notes', [])
  const list = notes || []
  const [selectedId, setSelectedId] = useState(() => list[0]?.id ?? null)
  const [query, setQuery] = useState('')
  const [expanded, setExpanded] = useState(!!settings?.expandedDefault)

  // Local editor drafts so unsaved keystrokes aren't lost when switching notes.
  const [drafts, setDrafts] = useState({})
  const pendingRef = useRef({})

  const selected = list.find((n) => n.id === selectedId) || null

  // Keep a valid selection.
  useEffect(() => {
    if (selectedId && list.some((n) => n.id === selectedId)) return
    setSelectedId(list[0]?.id ?? null)
  }, [list, selectedId])

  const persist = (id, patch) => {
    setNotes((prev) =>
      (prev || []).map((n) => (n.id === id ? { ...n, ...patch, updatedAt: Date.now() } : n)).sort(sortNotes),
    )
  }

  const [debouncedPersist, flushPersist] = useDebouncedCallback((id, patch) => persist(id, patch), 500)

  const updateDraft = (id, patch) => {
    setDrafts((prev) => ({ ...prev, [id]: { ...(prev[id] || {}), ...patch } }))
    pendingRef.current[id] = { ...(pendingRef.current[id] || {}), ...patch }
    debouncedPersist(id, { ...pendingRef.current[id] })
  }

  // Flush pending edits when switching notes or unmounting — no accidental loss.
  const switchTo = (id) => {
    flushPending(selectedId)
    setSelectedId(id)
    setExpanded(true)
  }

  const flushPending = (id) => {
    if (!id || !pendingRef.current[id]) return
    const patch = pendingRef.current[id]
    pendingRef.current[id] = null
    flushPersist(id, patch)
  }

  useEffect(() => () => {
    for (const id of Object.keys(pendingRef.current)) flushPending(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const createNote = () => {
    flushPending(selectedId)
    const note = { id: newId(), title: 'Untitled', content: '', color: 'default', pinned: false, createdAt: Date.now(), updatedAt: Date.now() }
    setNotes((prev) => [note, ...(prev || [])])
    setSelectedId(note.id)
    setExpanded(true)
  }

  const deleteNote = (id) => {
    flushPending(id)
    setNotes((prev) => (prev || []).filter((n) => n.id !== id))
    if (selectedId === id) setSelectedId(null)
  }

  const togglePin = (id) => {
    const n = list.find((x) => x.id === id)
    persist(id, { pinned: !n?.pinned })
  }

  const setColor = (id, color) => persist(id, { color })

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return list.filter((n) => !q || (n.title || '').toLowerCase().includes(q) || (n.content || '').toLowerCase().includes(q))
  }, [list, query])

  const draftFor = (n) => ({ ...n, ...(drafts[n.id] || {}), ...(pendingRef.current[n.id] || {}) })

  return (
    <div className="flex h-full min-h-[260px] flex-col gap-2">
      <div className="flex gap-1.5">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-neutral-400" />
          <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search notes…" className="h-8 pl-8" aria-label="Search notes" />
        </div>
        <Button size="md" onClick={createNote} aria-label="New note">
          <Plus className="h-4 w-4" />
        </Button>
      </div>

      <div className="grid min-h-0 flex-1 grid-cols-1 gap-2 sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        {/* Compact preview list */}
        <ul className="max-h-72 min-h-0 space-y-1 overflow-y-auto rounded-xl border border-neutral-200 p-1 dark:border-white/10 sm:max-h-none">
          {filtered.length === 0 && <li className="p-3 text-center text-xs text-neutral-500">No notes. Create one!</li>}
          {filtered.map((n) => {
            const d = draftFor(n)
            const color = NOTE_COLORS[d.color] || NOTE_COLORS.default
            return (
              <li key={n.id}>
                <button
                  type="button"
                  onClick={() => switchTo(n.id)}
                  className={`w-full rounded-lg border px-2.5 py-2 text-left transition-colors ${
                    selectedId === n.id ? 'bg-indigo-500/10' : 'hover:bg-neutral-900/[0.03] dark:hover:bg-white/[0.04]'
                  } ${color.tint}`}
                >
                  <div className="flex items-center gap-1.5">
                    <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${color.dot}`} />
                    <span className="truncate text-xs font-medium">{d.title || 'Untitled'}</span>
                    {d.pinned && <Pin className="ml-auto h-3 w-3 shrink-0 text-indigo-400" />}
                  </div>
                  <p className="mt-0.5 line-clamp-1 text-[11px] text-neutral-500">{(d.content || '').split('\n')[0] || 'Empty note'}</p>
                  <p className="mt-0.5 text-[10px] text-neutral-400">{fmtTime(d.updatedAt)}</p>
                </button>
              </li>
            )
          })}
        </ul>

        {/* Editor */}
        {selected ? (
          (() => {
            const d = draftFor(selected)
            const color = NOTE_COLORS[d.color] || NOTE_COLORS.default
            return (
              <div className={`flex min-h-0 flex-col gap-1.5 rounded-xl border p-2 ${color.tint}`}>
                <div className="flex items-center gap-1.5">
                  <Input
                    value={d.title}
                    onChange={(e) => updateDraft(selected.id, { title: e.target.value })}
                    className="h-8 flex-1 border-none bg-transparent px-1 font-medium"
                    placeholder="Title"
                    aria-label="Note title"
                  />
                  <Button variant="ghost" size="icon-sm" aria-label={d.pinned ? 'Unpin note' : 'Pin note'} onClick={() => togglePin(selected.id)}>
                    {d.pinned ? <PinOff className="h-3.5 w-3.5" /> : <Pin className="h-3.5 w-3.5" />}
                  </Button>
                  <Button variant="ghost" size="icon-sm" aria-label="Delete note" onClick={() => deleteNote(selected.id)} className="hover:text-red-500">
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
                <TextArea
                  value={d.content}
                  onChange={(e) => updateDraft(selected.id, { content: e.target.value })}
                  placeholder="Write something…"
                  className="min-h-0 flex-1 resize-none border-none bg-transparent px-1 dark:bg-transparent"
                  rows={expanded ? 8 : 5}
                  aria-label="Note content"
                />
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1">
                    {Object.entries(NOTE_COLORS).map(([name, c]) => (
                      <button
                        key={name}
                        type="button"
                        aria-label={`Color ${name}`}
                        onClick={() => setColor(selected.id, name)}
                        className={`h-4 w-4 rounded-full border ${c.dot} ${d.color === name ? 'ring-2 ring-indigo-500 ring-offset-1' : ''}`}
                      />
                    ))}
                  </div>
                  <span className="text-[10px] text-neutral-400">Saved · {fmtTime(d.updatedAt)}</span>
                </div>
              </div>
            )
          })()
        ) : (
          <div className="flex items-center justify-center rounded-xl border border-dashed border-neutral-300 text-xs text-neutral-500 dark:border-white/10">
            Select or create a note.
          </div>
        )}
      </div>
    </div>
  )
}

function sortNotes(a, b) {
  if (!!b.pinned !== !!a.pinned) return b.pinned ? 1 : -1
  return (b.updatedAt || 0) - (a.updatedAt || 0)
}

export function NotesSettings() {
  return <p className="text-xs text-neutral-500">Notes autosave. Pin, color-code, search, and organize inside the widget.</p>
}

export default NotesWidget
