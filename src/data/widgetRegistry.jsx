import { lazy } from 'react'
import {
  Clock, Globe, CloudSun, ListTodo, StickyNote, CalendarDays, Timer, Bookmark, Image, Quote,
  Eraser, Flame, Cpu, Smile, Sparkles, Music,
} from 'lucide-react'

import WorldClockWidget, { WorldClockSettings } from '../components/widgets/WorldClockWidget'
import DigitalClockWidget, { DigitalClockSettings } from '../components/widgets/DigitalClockWidget'
import WeatherWidget, { WeatherSettings } from '../components/widgets/WeatherWidget'
import TodoWidget, { TodoSettings } from '../components/widgets/TodoWidget'
import NotesWidget, { NotesSettings } from '../components/widgets/NotesWidget'
import CalendarWidget, { CalendarSettings } from '../components/widgets/CalendarWidget'
import FocusTimerWidget, { FocusTimerSettings } from '../components/widgets/FocusTimerWidget'
import QuickLinksWidget, { QuickLinksSettings } from '../components/widgets/QuickLinksWidget'
import DailyQuoteWidget, { DailyQuoteSettings } from '../components/widgets/DailyQuoteWidget'
import ScratchpadWidget, { ScratchpadSettings } from '../components/widgets/ScratchpadWidget'
import HabitTrackerWidget, { HabitTrackerSettings } from '../components/widgets/HabitTrackerWidget'
import SystemInfoWidget, { SystemInfoSettings } from '../components/widgets/SystemInfoWidget'
import GreetingWidget, { GreetingSettings } from '../components/widgets/GreetingWidget'

// Lazy-load large / optional widgets.
const PhotoGalleryWidget = lazy(() => import('../components/widgets/PhotoGalleryWidget'))
const PhotoGallerySettings = lazy(() =>
  import('../components/widgets/PhotoGalleryWidget').then((m) => ({ default: m.PhotoGallerySettings })),
)
const SpotifyNowPlayingWidget = lazy(() => import('../components/widgets/SpotifyNowPlayingWidget'))
const SpotifyNowPlayingSettings = lazy(() =>
  import('../components/widgets/SpotifyNowPlayingWidget').then((m) => ({ default: m.SpotifyNowPlayingSettings })),
)

export const WIDGET_CATEGORIES = ['All', 'Time', 'Weather', 'Productivity', 'Notes', 'Personal', 'Media', 'System']

// Extensible widget registry. Add a new widget by appending a definition here.
export const WIDGET_REGISTRY = [
  {
    type: 'greeting',
    name: 'Greeting',
    description: 'Time-of-day greeting with an editable name.',
    category: 'Personal',
    icon: Smile,
    Component: GreetingWidget,
    SettingsComponent: GreetingSettings,
    defaultSize: 'sm',
    sizes: ['sm', 'md', 'lg'],
    defaultSettings: { name: '' },
    canDuplicate: true,
  },
  {
    type: 'digital-clock',
    name: 'Digital Clock',
    description: 'Large digital clock with styles and time-zone options.',
    category: 'Time',
    icon: Clock,
    Component: DigitalClockWidget,
    SettingsComponent: DigitalClockSettings,
    defaultSize: 'sm',
    sizes: ['sm', 'md', 'lg'],
    defaultSettings: { style: 'default', showSeconds: false, showDate: true, showZone: false, hourFormat: null, timeZone: null },
    canDuplicate: true,
  },
  {
    type: 'world-clock',
    name: 'World Clock',
    description: 'Multiple time zones side by side with UTC offsets.',
    category: 'Time',
    icon: Globe,
    Component: WorldClockWidget,
    SettingsComponent: WorldClockSettings,
    defaultSize: 'md',
    sizes: ['sm', 'md', 'lg'],
    defaultSettings: {
      hourFormat: null,
      clocks: [
        { id: 'm', city: 'Manila', timeZone: 'Asia/Manila' },
        { id: 'ny', city: 'New York', timeZone: 'America/New_York' },
        { id: 'lon', city: 'London', timeZone: 'Europe/London' },
        { id: 'tok', city: 'Tokyo', timeZone: 'Asia/Tokyo' },
      ],
    },
    canDuplicate: true,
  },
  {
    type: 'weather',
    name: 'Weather',
    description: 'Current conditions, hourly + 5-day forecast (Open-Meteo).',
    category: 'Weather',
    icon: CloudSun,
    Component: WeatherWidget,
    SettingsComponent: WeatherSettings,
    defaultSize: 'lg',
    sizes: ['md', 'lg'],
    defaultSettings: { location: { name: 'Manila', latitude: 14.5995, longitude: 120.9842 } },
    canDuplicate: true,
  },
  {
    type: 'todo',
    name: 'To-Do List',
    description: 'Tasks with priorities, due dates, filters, and progress.',
    category: 'Productivity',
    icon: ListTodo,
    Component: TodoWidget,
    SettingsComponent: TodoSettings,
    defaultSize: 'md',
    sizes: ['sm', 'md', 'lg'],
    defaultSettings: {},
    canDuplicate: false,
  },
  {
    type: 'notes',
    name: 'Notes',
    description: 'Rich quick notes with pinning, colors, search, autosave.',
    category: 'Notes',
    icon: StickyNote,
    Component: NotesWidget,
    SettingsComponent: NotesSettings,
    defaultSize: 'md',
    sizes: ['sm', 'md', 'lg'],
    defaultSettings: {},
    canDuplicate: false,
  },
  {
    type: 'calendar',
    name: 'Calendar',
    description: 'Monthly calendar with events and upcoming items.',
    category: 'Productivity',
    icon: CalendarDays,
    Component: CalendarWidget,
    SettingsComponent: CalendarSettings,
    defaultSize: 'md',
    sizes: ['md', 'lg'],
    defaultSettings: {},
    canDuplicate: true,
  },
  {
    type: 'focus-timer',
    name: 'Daily Focus Timer',
    description: 'Pomodoro-style focus + break timer with daily stats.',
    category: 'Productivity',
    icon: Timer,
    Component: FocusTimerWidget,
    SettingsComponent: FocusTimerSettings,
    defaultSize: 'sm',
    sizes: ['sm', 'md', 'lg'],
    defaultSettings: { workMinutes: 25, breakMinutes: 5 },
    canDuplicate: true,
  },
  {
    type: 'quick-links',
    name: 'Quick Links',
    description: 'Bookmarks for your favorite sites.',
    category: 'Personal',
    icon: Bookmark,
    Component: QuickLinksWidget,
    SettingsComponent: QuickLinksSettings,
    defaultSize: 'sm',
    sizes: ['sm', 'md', 'lg'],
    defaultSettings: {},
    canDuplicate: true,
  },
  {
    type: 'spotify-now-playing',
    name: 'Spotify Now Playing',
    description: 'Current or last-played track with live progress and up-next (Spotify credentials).',
    category: 'Media',
    icon: Music,
    Component: SpotifyNowPlayingWidget,
    SettingsComponent: SpotifyNowPlayingSettings,
    defaultSize: 'md',
    sizes: ['sm', 'md', 'lg'],
    defaultSettings: { clientId: '', clientSecret: '', refreshToken: '' },
    canDuplicate: true,
  },
  {
    type: 'photo-gallery',
    name: 'Photo Gallery',
    description: 'Upload photos, slideshow, featured image (IndexedDB).',
    category: 'Media',
    icon: Image,
    Component: PhotoGalleryWidget,
    SettingsComponent: PhotoGallerySettings,
    defaultSize: 'md',
    sizes: ['sm', 'md', 'lg'],
    defaultSettings: { fit: 'cover', slideshowMs: 4000 },
    canDuplicate: true,
  },
  {
    type: 'daily-quote',
    name: 'Daily Inspiration',
    description: 'A daily inspirational quote.',
    category: 'Personal',
    icon: Quote,
    Component: DailyQuoteWidget,
    SettingsComponent: DailyQuoteSettings,
    defaultSize: 'sm',
    sizes: ['sm', 'md', 'lg'],
    defaultSettings: {},
    canDuplicate: true,
  },
  {
    type: 'scratchpad',
    name: 'Scratchpad',
    description: 'Temporary text area.',
    category: 'Notes',
    icon: Eraser,
    Component: ScratchpadWidget,
    SettingsComponent: ScratchpadSettings,
    defaultSize: 'sm',
    sizes: ['sm', 'md', 'lg'],
    defaultSettings: {},
    canDuplicate: true,
  },
  {
    type: 'habit-tracker',
    name: 'Habit Tracker',
    description: 'Track daily habits with streaks.',
    category: 'Productivity',
    icon: Flame,
    Component: HabitTrackerWidget,
    SettingsComponent: HabitTrackerSettings,
    defaultSize: 'md',
    sizes: ['sm', 'md', 'lg'],
    defaultSettings: {},
    canDuplicate: false,
  },
  {
    type: 'system-info',
    name: 'System Info',
    description: 'Local date, browser, and device details.',
    category: 'System',
    icon: Cpu,
    Component: SystemInfoWidget,
    SettingsComponent: SystemInfoSettings,
    defaultSize: 'sm',
    sizes: ['sm', 'md', 'lg'],
    defaultSettings: {},
    canDuplicate: true,
  },
  {
    type: 'spacer',
    name: 'Spacer',
    description: 'Empty space to tune your layout.',
    category: 'System',
    icon: Sparkles,
    Component: () => <div className="h-full min-h-16" aria-hidden="true" />,
    SettingsComponent: () => <p className="text-xs text-neutral-500">A blank spacer widget.</p>,
    defaultSize: 'sm',
    sizes: ['sm', 'md', 'lg'],
    defaultSettings: {},
    canDuplicate: true,
  },
]

const BY_TYPE = new Map(WIDGET_REGISTRY.map((w) => [w.type, w]))

export function getWidgetDefinition(type) {
  return BY_TYPE.get(type) || null
}

export function createWidget(type) {
  const def = getWidgetDefinition(type)
  if (!def) return null
  return {
    id: `${type}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
    type,
    hidden: false,
    size: def.defaultSize || 'md',
    w: null,
    h: null,
    settings: JSON.parse(JSON.stringify(def.defaultSettings || {})),
  }
}

export function buildDefaultWidgets() {
  return [
    { ...createWidget('greeting'), id: 'greeting-default', size: 'sm' },
    { ...createWidget('digital-clock'), id: 'digital-clock-default', size: 'sm' },
    { ...createWidget('weather'), id: 'weather-default', size: 'lg' },
    { ...createWidget('todo'), id: 'todo-default', size: 'md' },
    { ...createWidget('notes'), id: 'notes-default', size: 'md' },
    { ...createWidget('world-clock'), id: 'world-clock-default', size: 'md' },
    { ...createWidget('calendar'), id: 'calendar-default', size: 'md' },
    { ...createWidget('focus-timer'), id: 'focus-timer-default', size: 'sm' },
    { ...createWidget('quick-links'), id: 'quick-links-default', size: 'sm' },
    { ...createWidget('daily-quote'), id: 'daily-quote-default', size: 'sm' },
  ].filter(Boolean)
}
