import { useMemo, useState } from 'react'
import { Check, Pencil, Plus, Trash2, X, Calendar as CalendarIcon } from 'lucide-react'
import { useLocalStorage } from '../../hooks/useLocalStorage'
import { Button } from '../ui/Button'
import { Input } from '../ui/Input'
import { TextArea } from '../ui/TextArea'
import { Select } from '../ui/Select'
import { Badge } from '../ui/Badge'

const PRIORITIES = { low: 0, medium: 1, high: 2 }
const PRIORITY_TONE = { low: 'neutral', medium: 'amber', high: 'red' }

function newId() {
  return `todo-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`
}

function emptyDraft() {
  return { title: '', description: '', due: '', priority: 'medium' }
}

export function TodoWidget() {
  const [todos, setTodos] = useLocalStorage('todos', [])
  const [filter, setFilter] = useState('all') // all | active | completed
  const [sort, setSort] = useState('created') // created | priority | due
  const [quickAdd, setQuickAdd] = useState('')
  const [editing, setEditing] = useState(null) // id | null
  const [draft, setDraft] = useState(emptyDraft)

  const list = todos || []

  const addTodo = (fields) => {
    const title = (fields.title || '').trim()
    if (!title) return
    setTodos((prev) => [
      { id: newId(), createdAt: Date.now(), done: false, description: '', due: '', priority: 'medium', ...fields, title },
      ...(prev || []),
    ])
  }

  const toggle = (id) => setTodos((prev) => prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t)))
  const remove = (id) => setTodos((prev) => prev.filter((t) => t.id !== id))
  const clearCompleted = () => setTodos((prev) => prev.filter((t) => !t.done))
  const update = (id, patch) => setTodos((prev) => prev.map((t) => (t.id === id ? { ...t, ...patch } : t)))

  const visible = useMemo(() => {
    let items = list
    if (filter === 'active') items = items.filter((t) => !t.done)
    if (filter === 'completed') items = items.filter((t) => t.done)
    const sorted = [...items]
    if (sort === 'priority') sorted.sort((a, b) => (PRIORITIES[b.priority] ?? 1) - (PRIORITIES[a.priority] ?? 1) || (a.due || '9999').localeCompare(b.due || '9999'))
    if (sort === 'due') sorted.sort((a, b) => (a.due || '9999-12-31').localeCompare(b.due || '9999-12-31'))
    if (sort === 'created') sorted.sort((a, b) => b.createdAt - a.createdAt)
    return sorted
  }, [list, filter, sort])

  const completedCount = list.filter((t) => t.done).length
  const progress = list.length ? Math.round((completedCount / list.length) * 100) : 0

  const startEdit = (t) => {
    setEditing(t.id)
    setDraft({ title: t.title, description: t.description || '', due: t.due || '', priority: t.priority || 'medium' })
  }

  return (
    <div className="flex h-full flex-col gap-2">
      {/* Quick add */}
      <form
        className="flex gap-1.5"
        onSubmit={(e) => {
          e.preventDefault()
          addTodo({ title: quickAdd })
          setQuickAdd('')
        }}
      >
        <Input value={quickAdd} onChange={(e) => setQuickAdd(e.target.value)} placeholder="Add a task…" aria-label="Quick add task" />
        <Button type="submit" size="md" aria-label="Add task">
          <Plus className="h-4 w-4" />
        </Button>
      </form>

      {/* Progress */}
      <div className="space-y-1">
        <div className="flex items-center justify-between text-[11px] text-neutral-500 dark:text-neutral-400">
          <span>
            {completedCount}/{list.length} done
          </span>
          <span>{progress}%</span>
        </div>
        <div className="h-1.5 overflow-hidden rounded-full bg-neutral-200 dark:bg-white/10">
          <div className="h-full rounded-full bg-indigo-500 transition-all" style={{ width: `${progress}%` }} />
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-wrap items-center gap-1.5">
        <Select value={filter} onChange={(e) => setFilter(e.target.value)} className="h-8 w-auto flex-1" aria-label="Filter tasks">
          <option value="all">All</option>
          <option value="active">Active</option>
          <option value="completed">Completed</option>
        </Select>
        <Select value={sort} onChange={(e) => setSort(e.target.value)} className="h-8 w-auto flex-1" aria-label="Sort tasks">
          <option value="created">Newest</option>
          <option value="priority">Priority</option>
          <option value="due">Due date</option>
        </Select>
        <Button variant="outline" size="sm" onClick={() => { setEditing('new'); setDraft(emptyDraft()) }}>
          <Plus className="h-3.5 w-3.5" /> Task
        </Button>
      </div>

      {editing && (
        <form
          className="space-y-1.5 rounded-xl border border-neutral-200 p-2 dark:border-white/10"
          onSubmit={(e) => {
            e.preventDefault()
            if (editing === 'new') addTodo(draft)
            else update(editing, draft)
            setEditing(null)
          }}
        >
          <Input value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} placeholder="Title" required autoFocus />
          <TextArea value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} placeholder="Description" rows={2} />
          <div className="flex gap-1.5">
            <Input type="date" value={draft.due} onChange={(e) => setDraft({ ...draft, due: e.target.value })} className="flex-1" />
            <Select value={draft.priority} onChange={(e) => setDraft({ ...draft, priority: e.target.value })} className="w-28">
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </Select>
          </div>
          <div className="flex justify-end gap-1.5">
            <Button size="sm" variant="ghost" type="button" onClick={() => setEditing(null)}>Cancel</Button>
            <Button size="sm" type="submit">Save</Button>
          </div>
        </form>
      )}

      {/* List */}
      <ul className="min-h-0 flex-1 space-y-1 overflow-y-auto">
        {visible.length === 0 && <li className="py-4 text-center text-xs text-neutral-500">No tasks here. Add one above.</li>}
        {visible.map((t) => (
          <li key={t.id} className="group flex items-start gap-2 rounded-xl px-2 py-1.5 transition-colors hover:bg-neutral-900/[0.03] dark:hover:bg-white/[0.04]">
            <button
              type="button"
              role="checkbox"
              aria-checked={t.done}
              aria-label={t.done ? `Mark "${t.title}" active` : `Complete "${t.title}"`}
              onClick={() => toggle(t.id)}
              className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
                t.done ? 'border-indigo-500 bg-indigo-500 text-white' : 'border-neutral-300 dark:border-white/20'
              }`}
            >
              {t.done && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
            </button>
            <div className="min-w-0 flex-1">
              <div className={`text-sm ${t.done ? 'text-neutral-400 line-through' : ''}`}>{t.title}</div>
              {t.description && <div className="truncate text-[11px] text-neutral-500">{t.description}</div>}
              <div className="mt-0.5 flex items-center gap-1.5">
                <Badge tone={PRIORITY_TONE[t.priority] || 'neutral'}>{t.priority || 'medium'}</Badge>
                {t.due && (
                  <span className="flex items-center gap-1 text-[10px] text-neutral-500">
                    <CalendarIcon className="h-3 w-3" /> {t.due}
                  </span>
                )}
              </div>
            </div>
            <div className="flex shrink-0 items-center opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100">
              <Button variant="ghost" size="icon-sm" aria-label={`Edit "${t.title}"`} onClick={() => startEdit(t)}>
                <Pencil className="h-3.5 w-3.5" />
              </Button>
              <Button variant="ghost" size="icon-sm" aria-label={`Delete "${t.title}"`} onClick={() => remove(t.id)} className="hover:text-red-500">
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </div>
          </li>
        ))}
      </ul>

      {completedCount > 0 && (
        <Button variant="ghost" size="sm" className="self-end" onClick={clearCompleted}>
          <X className="h-3.5 w-3.5" /> Clear completed
        </Button>
      )}
    </div>
  )
}

export function TodoSettings() {
  return <p className="text-xs text-neutral-500">Filters and sorting are in the widget. Tasks are saved automatically.</p>
}

export default TodoWidget
