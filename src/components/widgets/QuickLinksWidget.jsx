import { useState } from 'react'
import { Bookmark, ExternalLink, Pencil, Plus, Trash2, Link2 } from 'lucide-react'
import { useWidgetData } from '../../hooks/useWidgetData'
import { Button } from '../ui/Button'
import { Input } from '../ui/Input'

function newId() {
  return `link-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`
}

function normalizeUrl(url) {
  const u = (url || '').trim()
  if (!u) return ''
  if (/^https?:\/\//i.test(u)) return u
  return `https://${u}`
}

export function QuickLinksWidget({ widget }) {
  const [links, setLinks] = useWidgetData(widget.id, 'links', [])
  const list = links || []
  const [editing, setEditing] = useState(null)
  const [draft, setDraft] = useState({ title: '', url: '' })

  const save = () => {
    const url = normalizeUrl(draft.url)
    if (!url) return
    let fallbackTitle = url
    try {
      fallbackTitle = new URL(url).hostname.replace(/^www\./, '') || url
    } catch {
      /* keep raw url as title */
    }
    const title = draft.title.trim() || fallbackTitle
    if (editing && editing !== 'new') {
      setLinks((prev) => prev.map((l) => (l.id === editing ? { ...l, title, url } : l)))
    } else {
      setLinks((prev) => [...prev, { id: newId(), title, url }])
    }
    setEditing(null)
    setDraft({ title: '', url: '' })
  }

  const remove = (id) => setLinks((prev) => prev.filter((l) => l.id !== id))

  return (
    <div className="flex h-full flex-col gap-2">
      {list.length === 0 && !editing && (
        <p className="rounded-xl border border-dashed border-neutral-300 p-3 text-center text-xs text-neutral-500 dark:border-white/10">
          No links yet. Add your favorite sites.
        </p>
      )}
      <ul className="min-h-0 flex-1 space-y-1 overflow-y-auto">
        {list.map((l) => (
          <li key={l.id} className="group flex items-center gap-1.5 rounded-xl px-1.5 py-1 transition-colors hover:bg-neutral-900/[0.03] dark:hover:bg-white/[0.04]">
            <a
              href={l.url}
              target="_blank"
              rel="noreferrer noopener"
              className="flex min-w-0 flex-1 items-center gap-2 text-sm"
              title={l.url}
            >
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-neutral-900/5 text-xs font-semibold uppercase dark:bg-white/10">
                {(l.title || '?').charAt(0)}
              </span>
              <span className="truncate">{l.title}</span>
              <ExternalLink className="h-3 w-3 shrink-0 text-neutral-400 opacity-0 group-hover:opacity-100" />
            </a>
            <Button variant="ghost" size="icon-sm" aria-label={`Edit ${l.title}`} className="opacity-0 group-hover:opacity-100 focus-visible:opacity-100"
              onClick={() => { setEditing(l.id); setDraft({ title: l.title, url: l.url }) }}>
              <Pencil className="h-3.5 w-3.5" />
            </Button>
            <Button variant="ghost" size="icon-sm" aria-label={`Delete ${l.title}`} className="opacity-0 group-hover:opacity-100 hover:text-red-500 focus-visible:opacity-100" onClick={() => remove(l.id)}>
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          </li>
        ))}
      </ul>
      {editing ? (
        <div className="space-y-1.5 rounded-xl border border-neutral-200 p-2 dark:border-white/10">
          <Input value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} placeholder="Title" autoFocus />
          <Input value={draft.url} onChange={(e) => setDraft({ ...draft, url: e.target.value })} placeholder="https://example.com" />
          <div className="flex justify-end gap-1.5">
            <Button size="sm" variant="ghost" onClick={() => { setEditing(null); setDraft({ title: '', url: '' }) }}>Cancel</Button>
            <Button size="sm" onClick={save} disabled={!draft.url.trim()}>Save</Button>
          </div>
        </div>
      ) : (
        <Button size="sm" variant="secondary" className="self-start" onClick={() => { setEditing('new'); setDraft({ title: '', url: '' }) }}>
          <Plus className="h-3.5 w-3.5" /> Add link
        </Button>
      )}
    </div>
  )
}

export function QuickLinksSettings() {
  return <p className="text-xs text-neutral-500">Links open in a new tab. Add, edit, or remove them in the widget.</p>
}

export default QuickLinksWidget
