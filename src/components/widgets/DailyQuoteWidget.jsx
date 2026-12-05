import { RotateCcw } from 'lucide-react'
import { QUOTES, quoteForDate } from '../../data/quotes'
import { useWidgetData } from '../../hooks/useWidgetData'
import { Button } from '../ui/Button'

export function DailyQuoteWidget({ widget }) {
  // Manual offset persists; daily quote is deterministic per date.
  const [offset, setOffset] = useWidgetData(widget.id, 'offset', 0)
  const quote = quoteForDate(new Date(), offset || 0)

  return (
    <div className="flex h-full flex-col justify-center gap-3 py-2">
      <blockquote className="text-sm leading-relaxed text-neutral-800 italic dark:text-neutral-100">
        “{quote.text}”
      </blockquote>
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-neutral-500">— {quote.author}</span>
        <div className="flex gap-1">
          <Button variant="ghost" size="sm" onClick={() => setOffset((o) => (o || 0) + 1)} aria-label="Next quote">Next</Button>
          <Button variant="ghost" size="icon-sm" aria-label="Reset to today's quote" onClick={() => setOffset(0)}>
            <RotateCcw className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>
      <p className="text-[10px] text-neutral-400">{QUOTES.length} quotes · rotates daily</p>
    </div>
  )
}

export function DailyQuoteSettings() {
  return <p className="text-xs text-neutral-500">A fresh quote each day, picked from a bundled collection.</p>
}

export default DailyQuoteWidget
