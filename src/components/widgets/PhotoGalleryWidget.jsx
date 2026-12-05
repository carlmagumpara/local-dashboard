import { useEffect, useRef, useState } from 'react'
import { ImagePlus, Play, Pause, Star, Trash2, X, ImageOff } from 'lucide-react'
import { ImageStore } from '../../storage/ImageStore'
import { useWidgetData } from '../../hooks/useWidgetData'
import { Button } from '../ui/Button'
import { Label } from '../ui/Label'
import { Select } from '../ui/Select'
import { Slider } from '../ui/Slider'
import { useToast } from '../ui/Toast'

const ACCEPTED = ['image/jpeg', 'image/png', 'image/webp']
const MAX_BYTES = 8 * 1024 * 1024 // 8 MB

function newId() {
  return `img-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`
}

// Load a stored image id -> object URL (revoked on cleanup).
function StoredImage({ id, className = '', alt = '', fit = 'cover' }) {
  const [url, setUrl] = useState(null)
  useEffect(() => {
    let cancelled = false
    let created = null
    ImageStore.objectURL(id).then((u) => {
      if (cancelled) {
        if (u) URL.revokeObjectURL(u)
        return
      }
      created = u
      setUrl(u)
    })
    return () => {
      cancelled = true
      if (created) URL.revokeObjectURL(created)
    }
  }, [id])
  if (!url) return <div className={`${className} bg-neutral-200 dark:bg-white/5`} />
  return <img src={url} alt={alt} className={className} style={{ objectFit: fit }} />
}

export function PhotoGalleryWidget({ widget, settings, onSettingsChange }) {
  const toast = useToast()
  const [data, setData] = useWidgetData(widget.id, 'gallery', { imageIds: [], featuredId: null })
  const imageIds = data.imageIds || []
  const featuredId = data.featuredId || imageIds[0] || null
  const fit = settings.fit || 'cover'
  const intervalMs = settings.slideshowMs ?? 4000

  const [pending, setPending] = useState([]) // {tempId, url, file, name}
  const [slideshow, setSlideshow] = useState(false)
  const [index, setIndex] = useState(0)
  const fileRef = useRef(null)

  // Slideshow timer.
  useEffect(() => {
    if (!slideshow || imageIds.length < 2) return
    const id = setInterval(() => setIndex((i) => (i + 1) % imageIds.length), Math.max(1000, intervalMs))
    return () => clearInterval(id)
  }, [slideshow, imageIds.length, intervalMs])

  // Cleanup temp URLs.
  useEffect(() => () => { pending.forEach((p) => URL.revokeObjectURL(p.url)) }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const onFiles = (e) => {
    const files = [...(e.target.files || [])]
    e.target.value = ''
    const accepted = []
    for (const file of files) {
      if (!ACCEPTED.includes(file.type)) {
        toast.error(`"${file.name}" isn't a JPG, PNG, or WebP image.`)
        continue
      }
      if (file.size > MAX_BYTES) {
        toast.error(`"${file.name}" is larger than 8 MB.`)
        continue
      }
      accepted.push({ tempId: newId(), url: URL.createObjectURL(file), file, name: file.name })
    }
    setPending((prev) => [...prev, ...accepted])
  }

  const removePending = (tempId) => {
    setPending((prev) => {
      const p = prev.find((x) => x.tempId === tempId)
      if (p) URL.revokeObjectURL(p.url)
      return prev.filter((x) => x.tempId !== tempId)
    })
  }

  const addPending = async () => {
    const added = []
    try {
      for (const p of pending) {
        const id = newId()
        await ImageStore.put({ id, blob: p.file, name: p.name, type: p.file.type, size: p.file.size, createdAt: Date.now() })
        added.push(id)
        URL.revokeObjectURL(p.url)
      }
      setData((prev) => ({
        imageIds: [...(prev.imageIds || []), ...added],
        featuredId: prev.featuredId || added[0] || null,
      }))
      setPending([])
      toast.success(`Added ${added.length} photo${added.length === 1 ? '' : 's'}.`)
    } catch {
      toast.error('Could not save image. Storage may be full.')
    }
  }

  const deleteImage = async (id) => {
    try {
      await ImageStore.delete(id)
    } catch {
      /* ignore */
    }
    setData((prev) => {
      const ids = (prev.imageIds || []).filter((x) => x !== id)
      return { imageIds: ids, featuredId: prev.featuredId === id ? ids[0] || null : prev.featuredId }
    })
  }

  const setFeatured = (id) => setData((prev) => ({ ...prev, featuredId: id }))

  const shownId = slideshow && imageIds.length ? imageIds[index % imageIds.length] : featuredId

  return (
    <div className="flex h-full flex-col gap-2">
      {/* Featured / slideshow */}
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-neutral-200 dark:bg-white/5">
        {shownId ? (
          <StoredImage id={shownId} className="absolute inset-0 h-full w-full" alt="Featured photo" fit={fit} />
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 text-neutral-400">
            <ImageOff className="h-6 w-6" />
            <span className="text-[11px]">No photos yet</span>
          </div>
        )}
        {imageIds.length > 1 && (
          <Button
            variant="secondary"
            size="icon-sm"
            className="absolute right-1.5 bottom-1.5 bg-white/80 dark:bg-neutral-900/80"
            aria-label={slideshow ? 'Pause slideshow' : 'Start slideshow'}
            onClick={() => { setSlideshow((s) => !s); setIndex(0) }}
          >
            {slideshow ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
          </Button>
        )}
      </div>

      {/* Gallery strip */}
      {imageIds.length > 0 && (
        <div className="flex gap-1.5 overflow-x-auto pb-1">
          {imageIds.map((id) => (
            <div key={id} className="group relative h-14 w-14 shrink-0 overflow-hidden rounded-lg">
              <button type="button" className="h-full w-full" onClick={() => setFeatured(id)} aria-label="Set featured photo">
                <StoredImage id={id} className="h-full w-full" alt="" fit={fit} />
              </button>
              {featuredId === id && <span className="absolute top-0.5 left-0.5 rounded bg-indigo-500 p-0.5 text-white"><Star className="h-2.5 w-2.5" /></span>}
              <button
                type="button"
                aria-label="Delete photo"
                onClick={() => deleteImage(id)}
                className="absolute top-0.5 right-0.5 rounded bg-black/60 p-0.5 text-white opacity-0 transition-opacity group-hover:opacity-100"
              >
                <Trash2 className="h-2.5 w-2.5" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Pending previews before adding */}
      {pending.length > 0 && (
        <div className="rounded-xl border border-neutral-200 p-2 dark:border-white/10">
          <div className="mb-1.5 flex items-center justify-between">
            <span className="text-[11px] font-medium text-neutral-500">Preview ({pending.length})</span>
            <div className="flex gap-1.5">
              <Button size="sm" variant="ghost" onClick={() => { pending.forEach((p) => URL.revokeObjectURL(p.url)); setPending([]) }}>Discard</Button>
              <Button size="sm" onClick={addPending}>Add</Button>
            </div>
          </div>
          <div className="flex gap-1.5 overflow-x-auto">
            {pending.map((p) => (
              <div key={p.tempId} className="group relative h-14 w-14 shrink-0 overflow-hidden rounded-lg">
                <img src={p.url} alt={p.name} className="h-full w-full object-cover" />
                <button type="button" aria-label="Remove" onClick={() => removePending(p.tempId)} className="absolute top-0.5 right-0.5 rounded bg-black/60 p-0.5 text-white opacity-0 group-hover:opacity-100">
                  <X className="h-2.5 w-2.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" multiple hidden onChange={onFiles} />
      <Button size="sm" variant="secondary" className="self-start" onClick={() => fileRef.current?.click()}>
        <ImagePlus className="h-3.5 w-3.5" /> Add photos
      </Button>
    </div>
  )
}

export function PhotoGallerySettings({ settings, onSettingsChange }) {
  return (
    <div className="space-y-3">
      <div>
        <Label>Image fit</Label>
        <Select value={settings.fit || 'cover'} onChange={(e) => onSettingsChange({ fit: e.target.value })}>
          <option value="cover">Cover (fill)</option>
          <option value="contain">Contain (fit)</option>
        </Select>
      </div>
      <div>
        <Label>Slideshow interval: {((settings.slideshowMs ?? 4000) / 1000).toFixed(1)}s</Label>
        <Slider min={1000} max={15000} step={500} value={settings.slideshowMs ?? 4000} onChange={(e) => onSettingsChange({ slideshowMs: Number(e.target.value) })} />
      </div>
      <p className="text-[11px] text-neutral-500">JPG, PNG, or WebP up to 8 MB. Photos are stored in IndexedDB.</p>
    </div>
  )
}

export default PhotoGalleryWidget
