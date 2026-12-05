import { BACKGROUND_PRESETS } from '../data/backgrounds'

// Resolve the visual layer for a background config.
// `customImageUrl` is an object URL loaded from IndexedDB for type==='image'.
export function resolveBackground(bg, customImageUrl = null) {
  const type = bg?.type || 'none'
  const result = {
    image: null, // CSS background image value
    color: null,
    size: bg?.size || 'cover',
    position: bg?.position || 'center',
    blur: bg?.blur ?? 0,
    brightness: bg?.brightness ?? 100,
    overlayOpacity: bg?.overlayOpacity ?? 30,
  }

  if (type === 'solid') {
    result.color = bg.color || '#0f172a'
  } else if (type === 'preset') {
    const preset = BACKGROUND_PRESETS.find((p) => p.id === bg.presetId)
    if (preset?.type === 'solid') result.color = preset.color
    else if (preset?.type === 'image' && preset.url) {
      result.image = `url("${preset.url}")`
      result.size = preset.size || result.size
    }
  } else if (type === 'image' && customImageUrl) {
    result.image = `url("${customImageUrl}")`
  }

  return result
}
