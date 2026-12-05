import { useMemo, useState } from 'react'
import { Search, Plus } from 'lucide-react'
import { Dialog } from '../../components/ui/Dialog'
import { Input } from '../../components/ui/Input'
import { Button } from '../../components/ui/Button'
import { Badge } from '../../components/ui/Badge'
import { useDashboard } from '../../contexts/dashboardContext'
import { WIDGET_REGISTRY, WIDGET_CATEGORIES } from '../../data/widgetRegistry'
import { useToast } from '../../components/ui/Toast'

export function AddWidgetDialog({ open, onClose }) {
  const { addWidget } = useDashboard()
  const toast = useToast()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All')

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    return WIDGET_REGISTRY.filter((w) => {
      if (category !== 'All' && w.category !== category) return false
      if (!q) return true
      return w.name.toLowerCase().includes(q) || w.description.toLowerCase().includes(q) || w.category.toLowerCase().includes(q)
    })
  }, [query, category])

  const add = (type) => {
    addWidget(type)
    toast.success('Widget added.')
    onClose?.()
  }

  return (
    <Dialog open={open} onClose={onClose} title="Add widget" description="Choose a widget to add to your dashboard." size="lg">
      <div className="space-y-3">
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-neutral-400" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search widgets…"
            className="h-10 pl-9"
            aria-label="Search widgets"
            autoFocus
          />
        </div>
        {/* Categories */}
        <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Widget categories">
          {WIDGET_CATEGORIES.map((c) => (
            <button
              key={c}
              role="tab"
              aria-selected={category === c}
              onClick={() => setCategory(c)}
              className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                category === c
                  ? 'bg-indigo-600 text-white dark:bg-indigo-500'
                  : 'bg-neutral-900/5 text-neutral-600 hover:bg-neutral-900/10 dark:bg-white/10 dark:text-neutral-300'
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        <ul className="grid max-h-[55vh] grid-cols-1 gap-2 overflow-y-auto sm:grid-cols-2">
          {results.length === 0 && <li className="col-span-full py-8 text-center text-sm text-neutral-500">No widgets match.</li>}
          {results.map((w) => {
            const Icon = w.icon
            return (
              <li key={w.type}>
                <div className="flex h-full items-start gap-3 rounded-xl border border-neutral-200 p-3 dark:border-white/10">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-500">
                    <Icon className="h-4.5 w-4.5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="truncate text-sm font-medium">{w.name}</span>
                      <Badge>{w.category}</Badge>
                    </div>
                    <p className="mt-0.5 line-clamp-2 text-xs text-neutral-500">{w.description}</p>
                  </div>
                  <Button size="sm" onClick={() => add(w.type)} aria-label={`Add ${w.name}`}>
                    <Plus className="h-3.5 w-3.5" /> Add
                  </Button>
                </div>
              </li>
            )
          })}
        </ul>
      </div>
    </Dialog>
  )
}

export default AddWidgetDialog
