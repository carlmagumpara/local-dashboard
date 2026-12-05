import { useCallback, useEffect, useRef, useState } from 'react'
import { Pause, Play, RotateCcw, Check, Coffee } from 'lucide-react'
import { useWidgetData } from '../../hooks/useWidgetData'
import { Button } from '../ui/Button'
import { Label } from '../ui/Label'
import { Input } from '../ui/Input'

function dayKey(d = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

function fmt(ms) {
  const total = Math.max(0, Math.ceil(ms / 1000))
  const m = Math.floor(total / 60)
  const s = total % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

// Daily focus timer (Pomodoro-style): start / pause / reset, persisted.
export function FocusTimerWidget({ widget, settings, onSettingsChange }) {
  const workMin = settings.workMinutes ?? 25
  const breakMin = settings.breakMinutes ?? 5

  const [state, setState] = useWidgetData(widget.id, 'focus', {
    phase: 'work', // work | break
    remainingMs: workMin * 60000,
    running: false,
    completedToday: 0,
    day: dayKey(),
  })

  const endsAtRef = useRef(null)
  const timerRef = useRef(null)

  // Reset daily counter on new day; keep timer in sync with settings changes when idle.
  useEffect(() => {
    setState((prev) => {
      const today = dayKey()
      if (prev.day !== today) return { ...prev, day: today, completedToday: 0 }
      return prev
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const total = (state.phase === 'work' ? workMin : breakMin) * 60000

  const clearTimer = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current)
    timerRef.current = null
  }, [])

  useEffect(() => {
    if (!state.running) {
      clearTimer()
      return
    }
    if (endsAtRef.current === null) endsAtRef.current = Date.now() + state.remainingMs
    clearTimer()
    timerRef.current = setInterval(() => {
      setState((prev) => {
        const remaining = (endsAtRef.current ?? Date.now()) - Date.now()
        if (remaining > 0) return { ...prev, remainingMs: remaining }
        // Phase complete.
        const finishedPhase = prev.phase
        const nextPhase = finishedPhase === 'work' ? 'break' : 'work'
        const nextTotal = (nextPhase === 'work' ? workMin : breakMin) * 60000
        endsAtRef.current = Date.now() + nextTotal
        return {
          ...prev,
          phase: nextPhase,
          remainingMs: nextTotal,
          completedToday: finishedPhase === 'work' ? prev.completedToday + 1 : prev.completedToday,
          running: false, // pause between phases; user restarts (or auto-continue below)
        }
      })
      // Auto-continue into next phase.
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, 250)
    return clearTimer
  }, [state.running, workMin, breakMin, clearTimer])

  useEffect(() => () => clearTimer(), [clearTimer])

  const start = () => {
    endsAtRef.current = Date.now() + state.remainingMs
    setState((prev) => ({ ...prev, running: true }))
  }
  const pause = () => setState((prev) => ({ ...prev, running: false }))
  const reset = () => {
    clearTimer()
    endsAtRef.current = null
    setState((prev) => ({ ...prev, running: false, phase: 'work', remainingMs: workMin * 60000 }))
  }

  const progress = total > 0 ? 1 - state.remainingMs / total : 0
  const ring = 2 * Math.PI * 54

  return (
    <div className="flex h-full flex-col items-center justify-center gap-3 py-2">
      {/* Ring */}
      <div className="relative h-32 w-32">
        <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
          <circle cx="60" cy="60" r="54" fill="none" strokeWidth="8" className="stroke-neutral-200 dark:stroke-white/10" />
          <circle
            cx="60" cy="60" r="54" fill="none" strokeWidth="8" strokeLinecap="round"
            className={state.phase === 'work' ? 'stroke-indigo-500' : 'stroke-emerald-500'}
            strokeDasharray={ring}
            strokeDashoffset={ring * (1 - Math.min(1, Math.max(0, progress)))}
            style={{ transition: 'stroke-dashoffset 0.25s linear' }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-semibold tabular-nums">{fmt(state.remainingMs)}</span>
          <span className="mt-0.5 flex items-center gap-1 text-[10px] font-medium tracking-wide text-neutral-500 uppercase">
            {state.phase === 'work' ? <><Check className="h-3 w-3" /> Focus</> : <><Coffee className="h-3 w-3" /> Break</>}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-2">
        {state.running ? (
          <Button variant="secondary" onClick={pause} aria-label="Pause timer"><Pause className="h-4 w-4" /> Pause</Button>
        ) : (
          <Button onClick={start} aria-label="Start timer"><Play className="h-4 w-4" /> Start</Button>
        )}
        <Button variant="ghost" onClick={reset} aria-label="Reset timer"><RotateCcw className="h-4 w-4" /> Reset</Button>
      </div>

      <p className="text-[11px] text-neutral-500">
        {state.completedToday} focus session{state.completedToday === 1 ? '' : 's'} today
      </p>
    </div>
  )
}

export function FocusTimerSettings({ settings, onSettingsChange }) {
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-3">
        <div>
          <Label>Focus (minutes)</Label>
          <Input type="number" min={1} max={120} value={settings.workMinutes ?? 25} onChange={(e) => onSettingsChange({ workMinutes: Math.max(1, Number(e.target.value) || 1) })} />
        </div>
        <div>
          <Label>Break (minutes)</Label>
          <Input type="number" min={1} max={60} value={settings.breakMinutes ?? 5} onChange={(e) => onSettingsChange({ breakMinutes: Math.max(1, Number(e.target.value) || 1) })} />
        </div>
      </div>
    </div>
  )
}

export default FocusTimerWidget
