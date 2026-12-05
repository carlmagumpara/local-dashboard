# My Local Dashboard

A polished, responsive, **local-first** personal dashboard. No backend, no account, no tracking — everything runs in your browser and persists to **LocalStorage** + **IndexedDB**. Real weather from [Open-Meteo](https://open-meteo.com/) (no API key).

- **React 19** + **Vite 8**
- **Tailwind CSS v4** (`@tailwindcss/vite`, `@custom-variant dark`, `@apply`, reduced-motion)
- **JavaScript JSX only** — no TypeScript
- **[lucide-react](https://lucide.dev/)** icons + **`tailwind-merge`** (`twMerge`)
- Single quotes, modular, reusable components, `React.lazy` for heavy widgets, memoization, debounced writes

## Quick start

```bash
npm install
npm run dev        # http://localhost:5173
```

Production build + local preview:

```bash
npm run build      # -> dist/
npm run preview
```

### Scripts

| Script            | What it does                              |
| ----------------- | ----------------------------------------- |
| `npm run dev`     | Vite dev server                           |
| `npm run build`   | Production build to `dist/`               |
| `npm run preview` | Serve the production build locally        |
| `npm run lint`    | ESLint                                    |

### Reset Vite cache (stale pre-bundle / "Invalid hook call")

```bash
# Ctrl+C the dev server first
rm -rf node_modules/.vite          # macOS/Linux  (Windows: rmdir /s /q node_modules\.vite)
npm run dev -- --force             # or: npx vite --force
# then hard-refresh the browser (Ctrl/Cmd+Shift+R) or clear site data
```

Nuclear: `rm -rf node_modules/.vite node_modules && npm install`. `npm run build && npm run preview` verifies a clean production build. See `vite.config.js` (`resolve.dedupe`, `optimizeDeps`).

## Features

- **Customizable widget grid** — drag & drop + keyboard reorder, per-widget size, hide/show, remove, duplicate, restore defaults, responsive (mobile / tablet / desktop, no horizontal scroll).
- **Add Widget dialog** — search + categories, keyboard accessible + touch.
- **Theme** — dark / light / **system**, persisted.
- **Custom background** — upload image (IndexedDB + id + LocalStorage), built-in presets, solid color, blur, brightness, overlay opacity, cover/contain + positioning, dark overlay, **preview-before-apply**, restore default; full-page, glassmorphism surfaces.
- **Persistence** — namespaced `mld.*` LocalStorage + `mld-images` IndexedDB; graceful quota / unavailable-storage fallback; debounced writes; cleanup of intervals / listeners / object URLs.
- **Settings** — 12/24h clock, °C/°F, week start, widget layout & visibility, background, **Export JSON**, **Import JSON (validated + backup-first + confirm, no silent overwrite, prototype-pollution-safe)**, **Reset (confirm; clears LocalStorage + IndexedDB + restores defaults)**.
- **First launch** ships usable sample widgets. No placeholder buttons, no fake data.

## Widgets

Extensible **widget registry** (`src/data/widgetRegistry.jsx`): each widget has its own component + settings + defaults + lazy loading.

**Default sample set:** Greeting (editable name) · Digital Clock · Weather · To-Do · Notes · World Clock · Calendar · Daily Focus Timer · Quick Links · Daily Inspiration.

**Also available:** Scratchpad · Habit Tracker · Photo Gallery · System Info (+ World Clock / To-Do / Notes / Weather / Calendar / Focus Timer / Quick Links / Daily Inspiration).

- **World Clock** — real **IANA time zones** via `Intl.DateTimeFormat` (no hardcoded offsets, DST-correct, UTC offset), per-second tick, 12/24h, searchable cities/zones, add/remove, side-by-side, **presets** (Manila, New York, London, Tokyo, Singapore, Sydney), LocalStorage.
- **Photo Gallery** — upload JPG/PNG/WebP, **preview-before-add**, type + size validation, slideshow + interval, featured, delete individual, object-fit, **IndexedDB** storage + ids in LocalStorage, object-URL cleanup.
- **To-Do** — add/edit/complete/delete, description, due date, low/medium/high, all/active/completed filter, progress, sort (priority/due), quick-add, clear-completed, persisted.
- **Notes** — create/edit/pin/delete, title + multiline, **debounced autosave**, last-modified, search, colors, compact preview + expanded editor, **no edit loss** switching notes, persisted.
- **Weather** — real **Open-Meteo**, **no fabricated data**; current temp + condition + icon, feels-like, humidity, wind, precipitation, hourly + 5-day, city search geocoding, **optional explicit geolocation**, °C/°F, loading / error / **offline**, cached + last-updated, attribution. Isolated **`WeatherService`**.
- **Calendar** — events + upcoming + configurable week start. **Daily Focus Timer** — start / pause / reset. **Quick Links**, **Scratchpad**, **Habit Tracker**, **System Info**, **Daily Inspiration**, **Greeting**, **Digital Clock**.

Removing a widget **never deletes its data** unless explicitly requested.

## Architecture

Components / structure under `src/`:

```
src/
  components/
    ui/        Button(primary/secondary/ghost/danger) Input TextArea Label Badge
               Checkbox Switch Select Slider Dialog ConfirmDialog DropdownMenu
               Tooltip Toast TimeZonePicker
    widgets/   DigitalClockWidget WorldClockWidget WeatherWidget TodoWidget
               NotesWidget CalendarWidget FocusTimerWidget QuickLinksWidget
               DailyQuoteWidget ScratchpadWidget HabitTrackerWidget
               PhotoGalleryWidget(lazy) SystemInfoWidget GreetingWidget ClockHero
  features/
    dashboard/ DashboardLayout DashboardHeader WidgetGrid WidgetCard AddWidgetDialog
    settings/  SettingsDialog BackgroundSettings dashboardData
  contexts/    ThemeProvider DashboardContext dashboardContext
  services/    WeatherService   (isolated Open-Meteo + cache + stale fallback)
  storage/     StorageService   (namespaced JSON-safe LS + memory fallback)
               ImageStore      (IndexedDB, object-URL revoke)
  hooks/       useLocalStorage useDebouncedCallback useMediaQuery …
  utils/       time tw (twMerge) formatters …
  data/        widgetRegistry.jsx timezones backgrounds quotes
  assets/
```

Key named components: `DashboardLayout`, `DashboardHeader`, `WidgetGrid`, `WidgetCard`, `AddWidgetDialog`, `WorldClockWidget`, `PhotoGalleryWidget`, `BackgroundSettings`, `TodoWidget`, `NotesWidget`, `WeatherWidget`, `CalendarWidget`, `FocusTimerWidget`, `QuickLinksWidget`, `SettingsDialog`, `ThemeProvider`, `StorageService`, `WeatherService`. `useDashboard` ← `src/contexts/dashboardContext`; `DashboardProvider`/`DEFAULT_SETTINGS` ← `src/contexts/DashboardContext`.

## Persistence

- **LocalStorage** (namespaced `mld.*`): `mld.theme`, `mld.settings`, `mld.widgets`, `mld.todos`, `mld.notes`, `mld.calendar.events`, `mld.scratchpad`, `mld.habits`, `mld.data.*`, `mld.weather.cache.*`, gallery **ids**, background id/settings.
- **IndexedDB**: `mld-images` (`images`) — photo blobs + custom background; per-widget data keys separate from layout.
- **Removing a widget keeps its data**; Reset clears **both** LocalStorage + IndexedDB.
- Import/Export operate on a validated backup; import downloads a **backup first**, requires confirm, **blocks unsafe keys** (`__proto__`, `constructor`, `prototype`).

## Weather

`src/services/WeatherService.js` — **Open-Meteo** forecast + geocoding APIs, **no API key**, WMO→icon mapping, **cache** `mld.weather.cache.*` TTL 10m + stale/offline fallback. Weather attribution shown in the widget. **No fabricated weather.** Network is only needed at runtime for weather; the app is fully usable offline with cached data.

## Accessibility

Keyboard accessible (focus rings, keyboard reorder, `Escape`, `Enter`), labelled controls, `aria-*`, touch-friendly, `prefers-reduced-motion`, responsive, dark/light. **No TypeScript, no backend, no registration.**

## License

Private / local-only project. Weather data © [Open-Meteo](https://open-meteo.com/) (open, no API key).
