// Built-in background presets. Solid colors + subtle abstract SVGs (no network
// assets). Custom uploaded images are referenced by id and stored in IndexedDB.

function svgDataUri(svg) {
  return `data:image/svg+xml,${encodeURIComponent(svg)}`
}

const grid = svgDataUri(
  `<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120"><rect width="120" height="120" fill="#0f172a"/><path d="M120 0H0v120" stroke="#1e293b" stroke-width="1" fill="none"/></svg>`,
)

const dots = svgDataUri(
  `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24"><rect width="24" height="24" fill="#f8fafc"/><circle cx="2" cy="2" r="1" fill="#e2e8f0"/></svg>`,
)

const waves = svgDataUri(
  `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="400"><rect width="800" height="400" fill="#0b1220"/><path d="M0 220 Q200 160 400 220 T800 220 V400 H0 Z" fill="#101a2e"/><path d="M0 280 Q200 230 400 280 T800 280 V400 H0 Z" fill="#0d1524"/></svg>`,
)

const mesh = svgDataUri(
  `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600"><rect width="600" height="600" fill="#111827"/><circle cx="120" cy="120" r="180" fill="#1e1b4b" opacity="0.55"/><circle cx="480" cy="480" r="200" fill="#0c4a6e" opacity="0.45"/></svg>`,
)

export const BACKGROUND_PRESETS = [
  { id: 'none', name: 'None', type: 'none' },
  { id: 'slate', name: 'Slate', type: 'solid', color: '#0f172a' },
  { id: 'warm', name: 'Warm paper', type: 'solid', color: '#f5f1ea' },
  { id: 'mist', name: 'Mist', type: 'solid', color: '#e8eef4' },
  { id: 'ink', name: 'Ink', type: 'solid', color: '#0a0a0a' },
  { id: 'grid-dark', name: 'Grid', type: 'image', url: grid, size: 'cover' },
  { id: 'dots-light', name: 'Dots', type: 'image', url: dots, size: 'cover' },
  { id: 'waves', name: 'Waves', type: 'image', url: waves, size: 'cover' },
  { id: 'mesh', name: 'Mesh', type: 'image', url: mesh, size: 'cover' },
]

export const BACKGROUND_POSITIONS = [
  { value: 'center', label: 'Center' },
  { value: 'top', label: 'Top' },
  { value: 'bottom', label: 'Bottom' },
  { value: 'left', label: 'Left' },
  { value: 'right', label: 'Right' },
  { value: 'top left', label: 'Top left' },
  { value: 'top right', label: 'Top right' },
  { value: 'bottom left', label: 'Bottom left' },
  { value: 'bottom right', label: 'Bottom right' },
]

export const DEFAULT_BACKGROUND = {
  type: 'preset', // none | solid | preset | image
  presetId: 'waves',
  imageId: null,
  color: '#0f172a',
  blur: 0,
  brightness: 100,
  overlayOpacity: 30,
  size: 'cover', // cover | contain
  position: 'center',
}
