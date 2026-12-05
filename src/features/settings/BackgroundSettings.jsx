import { useEffect, useRef, useState } from 'react'
import { ImagePlus, RotateCcw, Check } from 'lucide-react'
import { useDashboard } from '../../contexts/dashboardContext'
import { ImageStore } from '../../storage/ImageStore'
import { BACKGROUND_PRESETS, BACKGROUND_POSITIONS, DEFAULT_BACKGROUND } from '../../data/backgrounds'
import { resolveBackground } from '../../utils/background'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { Label } from '../../components/ui/Label'
import { Select } from '../../components/ui/Select'
import { Slider } from '../../components/ui/Slider'
import { useToast } from '../../components/ui/Toast'

const BG_ACCEPTED = ['image/jpeg', 'image/png', 'image/webp']
const MAX_BG_BYTES = 12 * 1024 * 1024 // 12 MB

function loadImageURL(id, setter) {
  let created = null
  let cancelled = false
  if (!id) {
    setter(null)
    return () => {}
  }
  ImageStore.objectURL(id).then((u) => {
    if (cancelled) {
      if (u) URL.revokeObjectURL(u)
      return
    }
    created = u
    setter(u)
  })
  return () => {
    cancelled = true
    if (created) URL.revokeObjectURL(created)
  }
}

export function BackgroundSettings({ appliedOnly = false }) {
  const { settings, updateBackground } = useDashboard()
  const toast = useToast()
  const applied = settings.background

  const [draft, setDraft] = useState(() => ({ ...DEFAULT_BACKGROUND, ...applied }))
  const [customUrl, setCustomUrl] = useState(null)
  const [pendingFile, setPendingFile] = useState(null) // {url,file}
  const fileRef = useRef(null)

  // Sync draft when applied changes externally (and dialog reopens).
  useEffect(() => {
    setDraft({ ...DEFAULT_BACKGROUND, ...applied })
  }, [applied])

  useEffect(() => loadImageURL(draft.imageId, setCustomUrl), [draft.imageId])

  const patch = (p) => setDraft((prev) => ({ ...prev, ...p }))

  const onUpload = (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    if (!BG_ACCEPTED.includes(file.type)) {
      toast.error('Choose a JPG, PNG, or WebP image.')
      return
    }
    if (file.size > MAX_BG_BYTES) {
      toast.error('Image is larger than 12 MB.')
      return
    }
    // Preview before applying; only persisted on Apply.
    setPendingFile({ url: URL.createObjectURL(file), file })
    patch({ type: 'image' })
  }

  const previewBg = pendingFile ? { ...draft, type: 'image' } : draft
  const previewImageUrl = pendingFile ? pendingFile.url : customUrl
  const preview = resolveBackground(previewBg, previewImageUrl)

  const apply = async () => {
    try {
      if (pendingFile) {
        const id = `bg-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`
        await ImageStore.put({ id, blob: pendingFile.file, name: pendingFile.file.name, type: pendingFile.file.type, size: pendingFile.file.size, createdAt: Date.now() })
        URL.revokeObjectURL(pendingFile.url)
        setPendingFile(null)
        const next = { ...draft, type: 'image', imageId: id }
        updateBackground(next)
        setDraft({ ...DEFAULT_BACKGROUND, ...next })
        toast.success('Background applied.')
        return
      }
      updateBackground(draft)
      toast.success('Background applied.')
    } catch {
      toast.error('Could not save background. Storage may be full.')
    }
  }

  const restoreDefault = () => {
    updateBackground({ ...DEFAULT_BACKGROUND })
    setDraft({ ...DEFAULT_BACKGROUND })
    setPendingFile(null)
    toast.success('Background reset.')
  }

  if (appliedOnly) return null

  return (
    <div className="space-y-4">
      {/* Live preview */}
      <div>
        <Label>Preview</Label>
        <div className="relative h-32 w-full overflow-hidden rounded-xl border border-neutral-200 dark:border-white/10" style={preview.color ? { backgroundColor: preview.color } : undefined}>
          {preview.image && (
            <div
              className="absolute inset-0"
              style={{
                backgroundImage: preview.image,
                backgroundSize: preview.size,
                backgroundPosition: preview.position,
                filter: `blur(${preview.blur}px) brightness(${preview.brightness}%)`,
              }}
            />
          )}
          <div className="absolute inset-0" style={{ backgroundColor: `rgba(0,0,0,${(preview.overlayOpacity ?? 0) / 100})` }} />
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="rounded-lg bg-white/60 px-3 py-1.5 text-[11px] font-medium text-neutral-800 backdrop-blur dark:bg-black/40 dark:text-white">Sample card</div>
          </div>
        </div>
      </div>

      {/* Type */}
      <div>
        <Label>Background type</Label>
        <div className="flex flex-wrap gap-1.5">
          {[
            { value: 'none', label: 'None' },
            { value: 'solid', label: 'Solid color' },
            { value: 'preset', label: 'Preset' },
            { value: 'image', label: 'Custom image' },
          ].map((t) => (
            <button
              key={t.value}
              type="button"
              onClick={() => patch({ type: t.value })}
              className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                draft.type === t.value ? 'bg-indigo-600 text-white dark:bg-indigo-500' : 'bg-neutral-900/5 text-neutral-600 dark:bg-white/10 dark:text-neutral-300'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {draft.type === 'solid' && (
        <div>
          <Label>Color</Label>
          <div className="flex items-center gap-2">
            <Input type="color" value={draft.color} onChange={(e) => patch({ color: e.target.value })} className="h-9 w-14 p-1" />
            <Input value={draft.color} onChange={(e) => patch({ color: e.target.value })} className="flex-1" />
          </div>
        </div>
      )}

      {draft.type === 'preset' && (
        <div>
          <Label>Presets</Label>
          <div className="grid grid-cols-4 gap-2 sm:grid-cols-5">
            {BACKGROUND_PRESETS.filter((p) => p.type !== 'none')
              // Default background first choice.
              .sort((a, b) => (a.id === DEFAULT_BACKGROUND.presetId ? -1 : b.id === DEFAULT_BACKGROUND.presetId ? 1 : 0))
              .map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => patch({ presetId: p.id })}
                  aria-label={`Preset ${p.name}`}
                  aria-pressed={draft.presetId === p.id}
                  className={`relative h-12 overflow-hidden rounded-lg border ${draft.presetId === p.id ? 'border-indigo-500 ring-2 ring-indigo-500/40' : 'border-neutral-200 dark:border-white/10'}`}
                  style={p.type === 'solid' ? { backgroundColor: p.color } : p.url ? { backgroundImage: `url("${p.url}")`, backgroundSize: 'cover' } : undefined}
                >
                  {draft.presetId === p.id && (
                    <span className="absolute top-0.5 right-0.5 rounded-full bg-indigo-500 p-0.5 text-white"><Check className="h-2.5 w-2.5" /></span>
                  )}
                </button>
              ))}
          </div>
        </div>
      )}

      {draft.type === 'image' && (
        <div className="space-y-2">
          <Label>Custom image (JPG, PNG, WebP · max 12 MB)</Label>
          <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={onUpload} />
          <Button variant="secondary" size="sm" onClick={() => fileRef.current?.click()}>
            <ImagePlus className="h-3.5 w-3.5" /> {draft.imageId || pendingFile ? 'Replace image' : 'Upload image'}
          </Button>
          {(draft.imageId || pendingFile) && <p className="text-[11px] text-neutral-500">Image selected. Click Apply to save.</p>}
        </div>
      )}

      {/* Fit + position for image/preset */}
      {(draft.type === 'image' || draft.type === 'preset') && (
        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label>Size</Label>
            <Select value={draft.size} onChange={(e) => patch({ size: e.target.value })}>
              <option value="cover">Cover</option>
              <option value="contain">Contain</option>
            </Select>
          </div>
          <div>
            <Label>Position</Label>
            <Select value={draft.position} onChange={(e) => patch({ position: e.target.value })}>
              {BACKGROUND_POSITIONS.map((p) => (
                <option key={p.value} value={p.value}>{p.label}</option>
              ))}
            </Select>
          </div>
        </div>
      )}

      {/* Effects */}
      {draft.type !== 'none' && (
        <div className="space-y-3 rounded-xl bg-neutral-900/[0.03] p-3 dark:bg-white/[0.04]">
          <div>
            <Label>Overlay opacity: {draft.overlayOpacity}%</Label>
            <Slider min={0} max={90} value={draft.overlayOpacity} onChange={(e) => patch({ overlayOpacity: Number(e.target.value) })} />
          </div>
          {(draft.type === 'image' || draft.type === 'preset') && (
            <>
              <div>
                <Label>Blur: {draft.blur}px</Label>
                <Slider min={0} max={24} value={draft.blur} onChange={(e) => patch({ blur: Number(e.target.value) })} />
              </div>
              <div>
                <Label>Brightness: {draft.brightness}%</Label>
                <Slider min={30} max={140} value={draft.brightness} onChange={(e) => patch({ brightness: Number(e.target.value) })} />
              </div>
            </>
          )}
        </div>
      )}

      <div className="flex items-center justify-between gap-2">
        <Button variant="ghost" size="sm" onClick={restoreDefault}><RotateCcw className="h-3.5 w-3.5" /> Restore default</Button>
        <Button size="sm" onClick={apply}><Check className="h-3.5 w-3.5" /> Apply background</Button>
      </div>
    </div>
  )
}

export default BackgroundSettings
