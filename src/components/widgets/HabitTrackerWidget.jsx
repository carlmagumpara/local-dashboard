import { useMemo, useState } from 'react'
import { Flame, Plus, Trash2, Check } from 'lucide-react'
import { useLocalStorage } from '../../hooks/useLocalStorage'
import { Button } from '../ui/Button'
import { Input } from '../ui/Input'

function newId() {
  return `habit-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`
}

function dayKey(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

function recentDays(n) {
  const days = []
  const today = new Date()
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(today)
    d.setDate(today.getDate() - i)
    days.push(dayKey(d))
  }
  return days
}

function streak(checks) {
  // consecutive days ending today (or yesterday if today not yet checked)
  let count = 0
  const today = new Date()
  const start = checks[dayKey(today)] ? 0 : 1
  for (let i = start; ; i++) {
    const d = new Date(today)
    d.setDate(today.getDate() - i)
    if (checks[dayKey(d)]) count++
    else break
  }
  return count
}

export function HabitTrackerWidget() {
  const [habits, setHabits] = useLocalStorage('habits', [])
  const list = habits || []
  const [name, setName] = useState('')
  const week = useMemo(() => recentDays(7), [])
  const today = dayKey(new Date())

  const add = () => {
    if (!name.trim()) return
    setHabits((prev) => [...(prev || []), { id: newId(), name: name.trim(), createdAt: Date.now(), checks: {} }])
    setName('')
  }

  const toggle = (id, key) =>
    setHabits((prev) => prev.map((h) => (h.id === id ? { ...h, checks: { ...h.checks, [key]: !h.checks?.[key] } } : h)))

  const remove = (id) => setHabits((prev) => (prev || []).filter((h) => h.id !== id))

  return (
    <div className="flex h-full flex-col gap-2">
      <form className="flex gap-1.5" onSubmit={(e) => { e.preventDefault(); add() }}>
        <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="New habit…" aria-label="New habit" />
        <Button type="submit" aria-label="Add habit"><Plus className="h-4 w-4" /></Button>
      </form>

      {list.length === 0 ? (
        <p className="rounded-xl border border-dashed border-neutral-300 p-3 text-center text-xs text-neutral-500 dark:border-white/10">
          Track daily habits. Add one above.
        </p>
      ) : (
        <ul className="min-h-0 flex-1 space-y-1 overflow-y-auto">
          {list.map((h) => (
            <li key={h.id} className="group rounded-xl px-1.5 py-1.5 hover:bg-neutral-900/[0.03] dark:hover:bg-white/[0.04]">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => toggle(h.id, today)}
                  aria-label={`Mark ${h.name} ${h.checks?.[today] ? 'incomplete' : 'done'} today`}
                  aria-pressed={!!h.checks?.[today]}
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border transition-colors ${
                    h.checks?.[today] ? 'border-emerald-500 bg-emerald-500 text-white' : 'border-neutral-300 dark:border-white/20'
                  }`}
                >
                  {h.checks?.[today] && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
                </button>
                <span className="min-w-0 flex-1 truncate text-sm">{h.name}</span>
                {streak(h.checks || {}) > 0 && (
                  <span className="flex shrink-0 items-center gap-0.5 text-[11px] text-amber-500">
                    <Flame className="h-3 w-3" /> {streak(h.checks || {})}
                  </span>
                )}
                <Button variant="ghost" size="icon-sm" aria-label={`Delete ${h.name}`} className="opacity-0 group-hover:opacity-100 hover:text-red-500" onClick={() => remove(h.id)}>
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
              <div className="mt-1 ml-8 flex gap-1">
                {week.map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => toggle(h.id, d)}
                    aria-label={`Toggle ${h.name} on ${d}`}
                    className={`h-3 w-3 rounded-sm transition-colors ${h.checks?.[d] ? 'bg-emerald-500' : 'bg-neutral-200 dark:bg-white/10'} ${d === today ? 'ring-1 ring-indigo-400' : ''}`}
                  />
                ))}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export function HabitTrackerSettings() {
  return <p className="text-xs text-neutral-500">Check habits daily; streaks track consecutive days.</p>
}

export default HabitTrackerWidget
