import { Eraser } from 'lucide-react'
import { useLocalStorage } from '../../hooks/useLocalStorage'
import { Button } from '../ui/Button'
import { TextArea } from '../ui/TextArea'

export function ScratchpadWidget() {
  const [text, setText] = useLocalStorage('scratchpad', '')
  return (
    <div className="flex h-full min-h-[140px] flex-col gap-1.5">
      <TextArea
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Temporary notes…"
        className="min-h-0 flex-1 resize-none"
        aria-label="Scratchpad"
      />
      <div className="flex items-center justify-between">
        <span className="text-[10px] text-neutral-400">{(text || '').length} chars</span>
        <Button variant="ghost" size="sm" onClick={() => setText('')} disabled={!text}>
          <Eraser className="h-3.5 w-3.5" /> Clear
        </Button>
      </div>
    </div>
  )
}

export function ScratchpadSettings() {
  return <p className="text-xs text-neutral-500">A quick scratch area. Contents are kept until you clear them.</p>
}

export default ScratchpadWidget
