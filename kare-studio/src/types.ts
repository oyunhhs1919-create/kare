export type Lang = 'tr' | 'en'
export type Theme = 'light' | 'dark'
export type Accent = 'graphite' | 'sapphire' | 'emerald' | 'amber' | 'iris'
export type RadiusPreset = 'sharp' | 'balanced' | 'soft'
export type CursorStyle = 'arrow' | 'dot' | 'ring' | 'native'
export type AppView = 'today' | 'ambient' | 'notes' | 'relax' | 'habits' | 'settings'
export type FinderLayout = 'list' | 'grid' | 'columns'

export type FileTagColor = 'blue' | 'green' | 'amber' | 'rose' | 'violet'
export type MoodId = 'calm' | 'happy' | 'tired' | 'focused' | 'dreamy'

export interface NoteItem {
  id: string
  title: string
  folder: string
  content: string
  modified: string
  modifiedTs: number
  tag?: FileTagColor
  palette: [string, string]
  pinned?: boolean
}

export type TaskPriority = 'low' | 'medium' | 'high'

export interface DailyTask {
  id: string
  title: string
  done: boolean
  priority: TaskPriority
  tag: string
  createdAt: number
}

export interface HabitItem {
  id: string
  label: Record<Lang, string>
  color: string
  days: boolean[] // 7 days Mon..Sun
}

export interface AmbientLevels {
  rain: number
  breeze: number
  hearth: number
  drone: number
}

export interface GuideItem {
  id: string
  badge: string
  category: 'daily' | 'relax' | 'design'
  title: Record<Lang, string>
  summary: Record<Lang, string>
  details: Record<Lang, string[]>
}

export interface ToastMessage {
  id: string
  title: string
  description?: string
  actionLabel?: string
  onAction?: () => void
  tone?: 'neutral' | 'success' | 'info'
  timestamp: string
}

export interface ContextMenuState {
  open: boolean
  x: number
  y: number
  hasSelection?: boolean
  selectionText?: string
}

export interface Preferences {
  theme: Theme
  accent: Accent
  lang: Lang
  blurLevel: number
  radiusPreset: RadiusPreset
  cursorStyle: CursorStyle
  cursorLarge: boolean
  soundEnabled: boolean
  reduceMotion: boolean
  showInspector: boolean
}
