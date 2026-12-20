import {
  AnimatePresence,
  motion,
  MotionConfig,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion'
import {
  ArrowUp,
  ArrowUpRight,
  Command,
  Keyboard,
  Moon,
  RotateCcw,
  Search,
  Sun,
  Volume2,
  VolumeX,
} from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { BentoShowcase } from './components/BentoShowcase'
import { CommandPalette } from './components/CommandPalette'
import { ContextMenu } from './components/ContextMenu'
import { CustomCursor } from './components/CustomCursor'
import { Dock } from './components/Dock'
import { GuideSection } from './components/GuideSection'
import { MacWindow } from './components/MacWindow'
import { QuickLookModal } from './components/QuickLookModal'
import { ShortcutsModal } from './components/ShortcutsModal'
import { ToastStack } from './components/ToastStack'
import {
  INITIAL_DAILY_TASKS,
  INITIAL_HABITS,
  INITIAL_NOTES,
} from './data/content'
import { EASE_OUT_EXPO, SPRING_GENTLE } from './lib/motion'
import { playCue, setAmbientLevels, type SoundCue } from './lib/sound'
import type {
  AmbientLevels,
  AppView,
  ContextMenuState,
  CursorStyle,
  DailyTask,
  HabitItem,
  MoodId,
  NoteItem,
  Preferences,
  ToastMessage,
} from './types'

const STORAGE_KEY = 'kare-sanctuary-v1'

const DEFAULT_PREFS: Preferences = {
  theme: 'light',
  accent: 'graphite',
  lang: 'tr',
  blurLevel: 24,
  radiusPreset: 'balanced',
  cursorStyle: 'arrow',
  cursorLarge: false,
  soundEnabled: false,
  reduceMotion: false,
  showInspector: true,
}

const DEFAULT_AMBIENT: AmbientLevels = {
  rain: 58,
  breeze: 20,
  hearth: 0,
  drone: 14,
}

interface StoredState {
  prefs: Preferences
  tasks: DailyTask[]
  notes: NoteItem[]
  habits: HabitItem[]
  scratchpad: string
  mood: MoodId | null
  sessionsToday: number
}

function loadState(): StoredState {
  const fallback: StoredState = {
    prefs: DEFAULT_PREFS,
    tasks: INITIAL_DAILY_TASKS,
    notes: INITIAL_NOTES,
    habits: INITIAL_HABITS,
    scratchpad: '',
    mood: 'calm',
    sessionsToday: 2,
  }
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return fallback
    const parsed = JSON.parse(raw) as Partial<StoredState>
    return {
      prefs: { ...DEFAULT_PREFS, ...(parsed.prefs ?? {}) },
      tasks: Array.isArray(parsed.tasks) ? parsed.tasks : fallback.tasks,
      notes: Array.isArray(parsed.notes) ? parsed.notes : fallback.notes,
      habits: Array.isArray(parsed.habits) ? parsed.habits : fallback.habits,
      scratchpad: typeof parsed.scratchpad === 'string' ? parsed.scratchpad : fallback.scratchpad,
      mood: parsed.mood ?? fallback.mood,
      sessionsToday: typeof parsed.sessionsToday === 'number' ? parsed.sessionsToday : fallback.sessionsToday,
    }
  } catch {
    return fallback
  }
}

const CURSOR_CYCLE: CursorStyle[] = ['arrow', 'dot', 'ring', 'native']

const NOTE_PALETTES: Array<[string, string]> = [
  ['#dbeafe', '#1e3a8a'],
  ['#dcfce7', '#14532d'],
  ['#ede9fe', '#4c1d95'],
  ['#fef3c7', '#78350f'],
  ['#ffe4e6', '#881337'],
]

export default function App() {
  const initial = useRef<StoredState>(loadState()).current

  const [prefs, setPrefs] = useState<Preferences>(initial.prefs)
  const [tasks, setTasks] = useState<DailyTask[]>(initial.tasks)
  const [notes, setNotes] = useState<NoteItem[]>(initial.notes)
  const [habits, setHabits] = useState<HabitItem[]>(initial.habits)
  const [scratchpad, setScratchpad] = useState<string>(initial.scratchpad)
  const [mood, setMood] = useState<MoodId | null>(initial.mood)
  const [sessionsToday, setSessionsToday] = useState<number>(initial.sessionsToday)

  const [activeView, setActiveView] = useState<AppView>('today')
  const [selectedNoteId, setSelectedNoteId] = useState<string | null>(initial.notes[0]?.id ?? null)
  const [quickLookNote, setQuickLookNote] = useState<NoteItem | null>(null)
  const [ambientLevels, setAmbientLevelsState] = useState<AmbientLevels>(DEFAULT_AMBIENT)
  const [ambientPlaying, setAmbientPlaying] = useState(false)

  const [paletteOpen, setPaletteOpen] = useState(false)
  const [shortcutsOpen, setShortcutsOpen] = useState(false)
  const [windowState, setWindowState] = useState<'normal' | 'minimized' | 'closed' | 'expanded'>('normal')
  const [contextMenu, setContextMenu] = useState<ContextMenuState>({ open: false, x: 0, y: 0 })
  const [toasts, setToasts] = useState<ToastMessage[]>([])
  const [clock, setClock] = useState('')
  const [scrolled, setScrolled] = useState(false)

  const heroStageRef = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll()
  const topBarProgress = useSpring(scrollYProgress, { stiffness: 220, damping: 32, restDelta: 0.001 })

  const { scrollYProgress: heroScroll } = useScroll({
    target: heroStageRef,
    offset: ['start end', 'center center'],
  })
  const windowTiltX = useTransform(heroScroll, [0, 1], [5, 0])
  const windowScale = useTransform(heroScroll, [0, 1], [0.98, 1])

  const copy = useCallback((tr: string, en: string) => (prefs.lang === 'tr' ? tr : en), [prefs.lang])

  // Sync DOM attributes
  useEffect(() => {
    const root = document.documentElement
    root.setAttribute('data-theme', prefs.theme)
    root.setAttribute('data-accent', prefs.accent)
    root.setAttribute('data-radius', prefs.radiusPreset)
    root.setAttribute('lang', prefs.lang)
    root.style.setProperty('--glass-blur', `${prefs.blurLevel}px`)
    root.classList.toggle('reduce-motion', prefs.reduceMotion)
  }, [prefs])

  // Persist user data locally
  useEffect(() => {
    try {
      const payload: StoredState = { prefs, tasks, notes, habits, scratchpad, mood, sessionsToday }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload))
    } catch {
      // ignore quota errors
    }
  }, [prefs, tasks, notes, habits, scratchpad, mood, sessionsToday])

  // Sync ambient sound mixer engine
  useEffect(() => {
    setAmbientLevels(ambientLevels, ambientPlaying)
  }, [ambientLevels, ambientPlaying])

  // Live Istanbul clock
  useEffect(() => {
    const tick = () => {
      try {
        setClock(
          new Intl.DateTimeFormat('tr-TR', {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            timeZone: 'Europe/Istanbul',
          }).format(new Date())
        )
      } catch {
        setClock(new Date().toLocaleTimeString())
      }
    }
    tick()
    const timer = window.setInterval(tick, 1000)
    return () => window.clearInterval(timer)
  }, [])

  // Header elevation
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // GLOBAL custom right-click menu replacing Edge / browser default EVERYWHERE
  useEffect(() => {
    const onContext = (e: MouseEvent) => {
      e.preventDefault()
      const sel = window.getSelection()?.toString().trim() ?? ''
      setContextMenu({
        open: true,
        x: e.clientX,
        y: e.clientY,
        hasSelection: sel.length > 0,
        selectionText: sel,
      })
    }
    window.addEventListener('contextmenu', onContext)
    return () => window.removeEventListener('contextmenu', onContext)
  }, [])

  const updatePrefs = useCallback((patch: Partial<Preferences>) => {
    setPrefs((prev) => ({ ...prev, ...patch }))
  }, [])

  const emitCue = useCallback(
    (cue: SoundCue, force = false) => {
      playCue(cue, force, prefs.soundEnabled)
    },
    [prefs.soundEnabled]
  )

  const pushToast = useCallback(
    (
      title: string,
      description?: string,
      opts?: { actionLabel?: string; onAction?: () => void; tone?: ToastMessage['tone'] }
    ) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`
      const timestamp = prefs.lang === 'tr' ? 'şimdi' : 'now'
      setToasts((prev) => [{ id, title, description, timestamp, ...opts }, ...prev].slice(0, 3))
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id))
      }, 5000)
    },
    [prefs.lang]
  )

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const toggleTheme = useCallback(() => {
    setPrefs((prev) => ({ ...prev, theme: prev.theme === 'dark' ? 'light' : 'dark' }))
  }, [])

  const toggleSound = useCallback(() => {
    setPrefs((prev) => {
      const next = !prev.soundEnabled
      if (next) playCue('success', true, true)
      return { ...prev, soundEnabled: next }
    })
  }, [])

  const cycleCursor = useCallback(() => {
    setPrefs((prev) => {
      const next = CURSOR_CYCLE[(CURSOR_CYCLE.indexOf(prev.cursorStyle) + 1) % CURSOR_CYCLE.length]
      return { ...prev, cursorStyle: next }
    })
    emitCue('tick')
  }, [emitCue])

  const jumpToWorkspace = useCallback((view?: AppView) => {
    if (view) setActiveView(view)
    setWindowState((st) => (st === 'expanded' ? 'expanded' : 'normal'))
    window.setTimeout(() => {
      document.getElementById('workspace')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }, 30)
  }, [])

  // Handlers
  const handleAddTask = useCallback(
    (title: string) => {
      setTasks((prev) => [
        { id: `t-${Date.now()}`, title, done: false, priority: 'medium', tag: copy('Günlük', 'Daily'), createdAt: Date.now() },
        ...prev,
      ])
    },
    [copy]
  )

  const handleToggleTask = useCallback(
    (id: string) => {
      setTasks((prev) =>
        prev.map((t) => {
          if (t.id !== id) return t
          const next = !t.done
          emitCue(next ? 'success' : 'tick')
          return { ...t, done: next }
        })
      )
    },
    [emitCue]
  )

  const handleDeleteTask = useCallback(
    (id: string) => {
      const target = tasks.find((t) => t.id === id)
      setTasks((prev) => prev.filter((t) => t.id !== id))
      if (target) {
        pushToast(copy('Görev silindi', 'Task removed'), target.title, {
          actionLabel: copy('Geri al', 'Undo'),
          onAction: () => setTasks((prev) => [target, ...prev]),
          tone: 'info',
        })
      }
    },
    [tasks, pushToast, copy]
  )

  const handleCreateNote = useCallback(
    (title: string, folder: string, content: string) => {
      const palette = NOTE_PALETTES[Math.floor(Math.random() * NOTE_PALETTES.length)]
      const item: NoteItem = {
        id: `n-${Date.now()}`,
        title,
        folder,
        content,
        modified: copy('Bugün', 'Today'),
        modifiedTs: Math.floor(Date.now() / 1000),
        palette,
        tag: 'blue',
      }
      setNotes((prev) => [item, ...prev])
      setSelectedNoteId(item.id)
      pushToast(copy('Yeni not kaydedildi', 'Note saved'), title, { tone: 'success' })
    },
    [copy, pushToast]
  )

  const handleTogglePinNote = useCallback(
    (id: string) => {
      setNotes((prev) => prev.map((n) => (n.id === id ? { ...n, pinned: !n.pinned } : n)))
      emitCue('tick')
    },
    [emitCue]
  )

  const handleDeleteNote = useCallback(
    (id: string) => {
      const target = notes.find((n) => n.id === id)
      setNotes((prev) => prev.filter((n) => n.id !== id))
      if (target) {
        pushToast(copy('Not silindi', 'Note deleted'), target.title, {
          actionLabel: copy('Geri al', 'Undo'),
          onAction: () => setNotes((prev) => [target, ...prev]),
          tone: 'info',
        })
      }
    },
    [notes, pushToast, copy]
  )

  const handleToggleHabitDay = useCallback((habitId: string, dayIdx: number) => {
    setHabits((prev) =>
      prev.map((h) =>
        h.id !== habitId ? h : { ...h, days: h.days.map((v, i) => (i === dayIdx ? !v : v)) }
      )
    )
  }, [])

  const handleExportBackup = useCallback(() => {
    const blob = new Blob([JSON.stringify({ prefs, tasks, notes, habits, scratchpad, mood, sessionsToday }, null, 2)], {
      type: 'application/json',
    })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `kare-yedek-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
    emitCue('success')
    pushToast(copy('Yedek indirildi', 'Backup exported'), copy('Tüm verilerin JSON olarak kaydedildi.', 'Saved locally as JSON.'), { tone: 'success' })
  }, [prefs, tasks, notes, habits, scratchpad, mood, sessionsToday, emitCue, pushToast, copy])

  const handleResetAll = useCallback(() => {
    setPrefs(DEFAULT_PREFS)
    setTasks(INITIAL_DAILY_TASKS)
    setNotes(INITIAL_NOTES)
    setHabits(INITIAL_HABITS)
    setScratchpad('')
    setMood('calm')
    setSessionsToday(0)
    try {
      localStorage.removeItem(STORAGE_KEY)
    } catch {
      // ignore
    }
    emitCue('pop')
    pushToast(copy('Veriler sıfırlandı', 'Workspace reset'), copy('Varsayılan örnek içerikler geri yüklendi.', 'Default samples restored.'))
  }, [emitCue, pushToast, copy])

  // Global keyboard shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName
      const isTyping = tag === 'INPUT' || tag === 'TEXTAREA' || (e.target as HTMLElement | null)?.isContentEditable

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setPaletteOpen((v) => !v)
        emitCue('pop')
        return
      }
      if (e.key === 'Escape') {
        setPaletteOpen(false)
        setQuickLookNote(null)
        setShortcutsOpen(false)
        setContextMenu((m) => ({ ...m, open: false }))
        if (windowState === 'expanded') setWindowState('normal')
        return
      }
      if (isTyping || e.metaKey || e.ctrlKey || e.altKey) return

      const k = e.key.toLowerCase()
      if (k === 't') { toggleTheme(); emitCue('toggle') }
      else if (k === 'm') toggleSound()
      else if (k === 'i') { updatePrefs({ showInspector: !prefs.showInspector }); emitCue('toggle') }
      else if (k === 'f') { setWindowState((s) => (s === 'expanded' ? 'normal' : 'expanded')); emitCue('pop') }
      else if (k === 'n') { jumpToWorkspace('notes'); emitCue('pop') }
      else if (e.key === '?') { e.preventDefault(); setShortcutsOpen((v) => !v); emitCue('pop') }
      else if (k === '1') { setActiveView('today'); setWindowState('normal'); emitCue('tick') }
      else if (k === '2') { setActiveView('ambient'); setWindowState('normal'); emitCue('tick') }
      else if (k === '3') { setActiveView('notes'); setWindowState('normal'); emitCue('tick') }
      else if (k === '4') { setActiveView('relax'); setWindowState('normal'); emitCue('tick') }
      else if (k === '5') { setActiveView('habits'); setWindowState('normal'); emitCue('tick') }
      else if (k === '6') { setActiveView('settings'); setWindowState('normal'); emitCue('tick') }
      else if (e.key === ' ' && activeView === 'notes' && !paletteOpen && !shortcutsOpen) {
        e.preventDefault()
        if (quickLookNote) setQuickLookNote(null)
        else {
          const target = notes.find((n) => n.id === selectedNoteId) ?? notes[0]
          if (target) { setQuickLookNote(target); emitCue('pop') }
        }
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [activeView, notes, selectedNoteId, quickLookNote, paletteOpen, shortcutsOpen, windowState, prefs.showInspector, emitCue, toggleTheme, toggleSound, updatePrefs, jumpToWorkspace])

  const headlineWords =
    prefs.lang === 'tr'
      ? ['Günün', 'sakin', 'köşesi,', 'elinin', 'altında.']
      : ['Your', 'quiet', 'corner,', 'always', 'close.']

  return (
    <MotionConfig reducedMotion={prefs.reduceMotion ? 'always' : 'user'}>
      <div className="relative min-h-screen bg-[var(--bg)] pb-28 text-[var(--ink)]">
        {/* Custom Sculptural Matte-Black Mouse Cursor */}
        <CustomCursor style={prefs.cursorStyle} large={prefs.cursorLarge} theme={prefs.theme} />

        {/* Tactile Film Grain */}
        <div aria-hidden className="noise-layer" />

        {/* Subtle Architectural Grid + Calm Ambient Glow */}
        <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
          <div
            className="absolute inset-0 bg-hairline-grid opacity-65"
            style={{
              maskImage: 'radial-gradient(ellipse 85% 65% at 50% 0%, black 20%, transparent 100%)',
              WebkitMaskImage: 'radial-gradient(ellipse 85% 65% at 50% 0%, black 20%, transparent 100%)',
            }}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.4, ease: EASE_OUT_EXPO }}
            className="absolute -top-48 left-1/2 h-[540px] w-[960px] -translate-x-1/2 rounded-full blur-[110px]"
            style={{
              background: `radial-gradient(circle, var(--ambient-1) 0%, var(--ambient-2) 48%, transparent 72%)`,
            }}
          />
        </div>

        {/* Fine Top Scroll Progress Hairline */}
        <motion.div
          aria-hidden
          style={{ scaleX: topBarProgress, background: 'var(--accent)' }}
          className="fixed inset-x-0 top-0 z-[70] h-[2px] origin-left"
        />

        {/* Floating macOS Navigation Pill */}
        <motion.header
          initial={{ y: -24, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.65, ease: EASE_OUT_EXPO }}
          className="fixed inset-x-0 top-3 z-50 flex justify-center px-3 sm:px-6"
        >
          <div
            className={`flex w-full max-w-[1160px] items-center justify-between gap-3 rounded-[16px] px-3 py-2 transition-all duration-300 sm:px-4 ${
              scrolled ? 'glass-strong' : 'glass-panel'
            }`}
          >
            <a
              href="#"
              onClick={() => emitCue('tick')}
              className="flex shrink-0 items-center gap-2.5 text-[13.5px] font-semibold tracking-[-0.02em] text-[var(--ink)]"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-[8px] bg-[var(--ink)] text-[var(--surface)] shadow-sm">
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none">
                  <rect x="4" y="5" width="11" height="11" rx="3" fill="currentColor" fillOpacity="0.34" />
                  <rect x="9" y="8" width="11" height="11" rx="3" fill="currentColor" />
                </svg>
              </span>
              <span>Kare</span>
            </a>

            <nav className="hidden items-center gap-1 md:flex">
              {[
                { href: '#workspace', label: copy('Masaüstü', 'Desk') },
                { href: '#details', label: copy('Küçük Keyifler', 'Delights') },
                { href: '#guide', label: copy('Keşfet', 'Explore') },
              ].map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => emitCue('tick')}
                  className="rounded-[8px] px-3 py-1.5 text-[12.5px] font-medium text-[var(--ink-secondary)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--ink)]"
                >
                  {link.label}
                </a>
              ))}
            </nav>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setPaletteOpen(true)
                  emitCue('pop')
                }}
                className="hidden h-8 items-center gap-2 rounded-[9px] border border-[var(--border)] bg-[var(--surface)]/75 px-2.5 text-[11.5px] text-[var(--ink-muted)] hover:border-[var(--border-strong)] hover:text-[var(--ink)] sm:inline-flex cursor-pointer"
              >
                <Search className="h-3.5 w-3.5" />
                <span>{copy('Ara', 'Search')}</span>
                <kbd className="keycap px-1 py-0 text-[9.5px]">⌘K</kbd>
              </button>

              <button
                type="button"
                aria-label="Language"
                onClick={() => {
                  updatePrefs({ lang: prefs.lang === 'tr' ? 'en' : 'tr' })
                  emitCue('tick')
                }}
                className="h-8 rounded-[9px] border border-[var(--border)] bg-[var(--surface)]/75 px-2 font-mono-tech text-[11px] font-semibold uppercase text-[var(--ink-secondary)] hover:text-[var(--ink)] cursor-pointer"
              >
                {prefs.lang}
              </button>

              <button
                type="button"
                aria-label="Sound"
                onClick={toggleSound}
                className="hidden h-8 w-8 items-center justify-center rounded-[9px] border border-[var(--border)] bg-[var(--surface)]/75 text-[var(--ink-secondary)] hover:text-[var(--ink)] sm:flex cursor-pointer"
              >
                {prefs.soundEnabled ? <Volume2 className="h-3.5 w-3.5 text-[var(--accent)]" /> : <VolumeX className="h-3.5 w-3.5" />}
              </button>

              <button
                type="button"
                aria-label="Theme"
                onClick={() => {
                  toggleTheme()
                  emitCue('toggle')
                }}
                className="flex h-8 w-8 items-center justify-center rounded-[9px] border border-[var(--border)] bg-[var(--surface)]/75 text-[var(--ink-secondary)] hover:text-[var(--ink)] cursor-pointer"
              >
                {prefs.theme === 'dark' ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
              </button>
            </div>
          </div>
        </motion.header>

        {/* Main Content */}
        <main>
          <section className="relative mx-auto max-w-[1160px] px-4 pt-32 sm:px-6 sm:pt-36">
            <div className="mx-auto max-w-[760px] text-center">
              <motion.div
                initial={{ opacity: 0, y: 12, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.5, ease: EASE_OUT_EXPO }}
                className="mb-7 inline-flex items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--surface)]/80 px-3 py-1 text-[11.5px] font-medium text-[var(--ink-secondary)] shadow-sm backdrop-blur-md"
              >
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-65" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
                </span>
                <span>{copy('Sakin, reklamsız · tarayıcında kayıtlı', 'Calm, ad-free · saved locally')}</span>
              </motion.div>

              <h1 className="text-[clamp(2.4rem,6vw,4.5rem)] font-semibold leading-[1.03] tracking-[-0.04em] text-[var(--ink)]">
                {headlineWords.map((word, idx) => {
                  const isAccent = idx >= headlineWords.length - 2
                  return (
                    <span
                      key={word}
                      className="mr-[0.22em] inline-block overflow-hidden pb-[0.06em] align-bottom"
                    >
                      <motion.span
                        initial={{ y: '108%', opacity: 0 }}
                        animate={{ y: '0%', opacity: 1 }}
                        transition={{ duration: 0.72, delay: 0.1 + idx * 0.08, ease: EASE_OUT_EXPO }}
                        className={`inline-block ${
                          isAccent ? 'font-serif-editorial font-normal italic text-[var(--ink-secondary)]' : ''
                        }`}
                      >
                        {word}
                      </motion.span>
                    </span>
                  )
                })}
              </h1>

              <motion.p
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, delay: 0.42, ease: EASE_OUT_EXPO }}
                className="mx-auto mt-6 max-w-[520px] text-[clamp(0.98rem,1.5vw,1.1rem)] leading-[1.6] text-[var(--ink-secondary)]"
              >
                {copy(
                  'Günlük küçük planlar, canlı yağmur ve nefes egzersizi, kişisel notlar ve kafa dağıtmak için rahatlatıcı mini oyunlar — tek bir huzurlu macOS penceresinde.',
                  'Daily checklists, live rain & breathing rituals, personal notes, and calming mini-games—all inside one serene macOS window.'
                )}
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.52, ease: EASE_OUT_EXPO }}
                className="mt-8 flex flex-wrap items-center justify-center gap-3"
              >
                <button
                  type="button"
                  onClick={() => {
                    emitCue('pop')
                    jumpToWorkspace('relax')
                  }}
                  className="group inline-flex h-11 items-center gap-2 rounded-[12px] px-5 text-[13.5px] font-medium text-[var(--accent-ink)] shadow-sm transition-all hover:opacity-92 active:scale-[0.97] cursor-pointer"
                  style={{
                    background: 'var(--accent)',
                    boxShadow: '0 8px 20px -8px var(--accent-glow), inset 0 1px 0 rgba(255,255,255,0.2)',
                  }}
                >
                  <span>{copy('Kafa Dağıt & Rahatla', 'Unwind & Play')}</span>
                  <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    emitCue('pop')
                    setPaletteOpen(true)
                  }}
                  className="inline-flex h-11 items-center gap-2.5 rounded-[12px] border border-[var(--border-strong)] bg-[var(--surface)]/85 px-4 text-[13.5px] font-medium text-[var(--ink)] shadow-sm hover:bg-[var(--surface-hover)] active:scale-[0.97] cursor-pointer"
                >
                  <Command className="h-3.5 w-3.5 text-[var(--ink-muted)]" />
                  <span>{copy('Hızlı Arama', 'Quick Search')}</span>
                  <kbd className="keycap px-1.5 py-0.5 text-[10px]">⌘K</kbd>
                </button>
              </motion.div>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.7, duration: 0.5 }}
                className="mt-5 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 font-mono-tech text-[10.5px] text-[var(--ink-faint)]"
              >
                <span>{copy('her yerde sağ tık: özel menü', 'right-click anywhere: custom menu')}</span>
                <span>·</span>
                <span>{copy('T: tema', 'T: theme')}</span>
                <span>·</span>
                <span>{copy('F: tam odak', 'F: focus mode')}</span>
              </motion.div>
            </div>

            {/* Live Flagship macOS Window */}
            <div id="workspace" ref={heroStageRef} className="relative mt-14 sm:mt-16" style={{ perspective: '1600px' }}>
              <AnimatePresence mode="wait">
                {windowState === 'closed' || windowState === 'minimized' ? (
                  <motion.div
                    key="placeholder"
                    initial={{ opacity: 0, scale: 0.94 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.94 }}
                    transition={SPRING_GENTLE}
                    className="flex h-[260px] flex-col items-center justify-center rounded-[var(--radius-window)] border border-dashed border-[var(--border-strong)] bg-[var(--surface)]/45 text-center backdrop-blur-sm"
                  >
                    <p className="text-[14px] font-medium text-[var(--ink-secondary)]">
                      {windowState === 'minimized'
                        ? copy('Pencere Dock’a küçültüldü.', 'Window minimized to Dock.')
                        : copy('Pencere kapatıldı.', 'Window closed.')}
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setWindowState('normal')
                        emitCue('pop')
                      }}
                      className="mt-4 inline-flex items-center gap-2 rounded-[10px] bg-[var(--accent)] px-4 py-2 text-[12.5px] font-medium text-[var(--accent-ink)] active:scale-95 transition-transform cursor-pointer"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      {copy('Tekrar Aç', 'Restore Window')}
                    </button>
                  </motion.div>
                ) : (
                  <motion.div
                    key="mac-window-live"
                    initial={{ opacity: 0, y: 34, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 32, scale: 0.9 }}
                    transition={{ duration: 0.8, delay: 0.25, ease: EASE_OUT_EXPO }}
                    style={
                      windowState === 'expanded' || prefs.reduceMotion
                        ? undefined
                        : { rotateX: windowTiltX, scale: windowScale, transformOrigin: 'center top' }
                    }
                  >
                    <MacWindow
                      activeView={activeView}
                      onChangeView={setActiveView}
                      prefs={prefs}
                      onUpdatePrefs={updatePrefs}
                      tasks={tasks}
                      scratchpad={scratchpad}
                      mood={mood}
                      sessionsToday={sessionsToday}
                      onChangeScratchpad={setScratchpad}
                      onChangeMood={setMood}
                      onAddTask={handleAddTask}
                      onToggleTask={handleToggleTask}
                      onDeleteTask={handleDeleteTask}
                      onSessionComplete={() => {
                        setSessionsToday((s) => s + 1)
                        pushToast(copy('Seans tamamlandı!', 'Session complete!'), copy('Kısa bir mola ve su iyi gider.', 'Take a calm breath and sip some water.'), { tone: 'success' })
                      }}
                      ambientLevels={ambientLevels}
                      ambientPlaying={ambientPlaying}
                      onChangeAmbient={setAmbientLevelsState}
                      onToggleAmbient={() => setAmbientPlaying((v) => !v)}
                      notes={notes}
                      selectedNoteId={selectedNoteId}
                      onSelectNote={setSelectedNoteId}
                      onQuickLook={setQuickLookNote}
                      onCreateNote={handleCreateNote}
                      onTogglePinNote={handleTogglePinNote}
                      onDeleteNote={handleDeleteNote}
                      habits={habits}
                      onToggleHabitDay={handleToggleHabitDay}
                      onExportBackup={handleExportBackup}
                      onResetAll={handleResetAll}
                      onOpenPalette={() => setPaletteOpen(true)}
                      onCloseWindow={() => {
                        setWindowState('closed')
                        pushToast(copy('Pencere kapatıldı', 'Window closed'), copy('Tek tıkla geri açabilirsin.', 'Restore anytime.'), {
                          actionLabel: copy('Geri al', 'Undo'),
                          onAction: () => { setWindowState('normal'); emitCue('pop') },
                          tone: 'info',
                        })
                      }}
                      onMinimizeWindow={() => {
                        setWindowState('minimized')
                        pushToast(copy('Dock’a küçültüldü', 'Minimized to Dock'), copy('Alttaki “K” ikonundan açabilirsin.', 'Click “K” in the Dock.'), {
                          actionLabel: copy('Aç', 'Open'),
                          onAction: () => { setWindowState('normal'); emitCue('pop') },
                          tone: 'info',
                        })
                      }}
                      expanded={windowState === 'expanded'}
                      onToggleExpand={() => setWindowState((s) => (s === 'expanded' ? 'normal' : 'expanded'))}
                      onPlayCue={emitCue}
                      onToast={(title, desc) => pushToast(title, desc, { tone: 'success' })}
                    />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </section>

          {/* Everyday Interactive Micro-Joys Bento */}
          <BentoShowcase
            prefs={prefs}
            onUpdatePrefs={updatePrefs}
            onPlayCue={emitCue}
            onOpenPalette={() => setPaletteOpen(true)}
            onToggleTheme={toggleTheme}
          />

          {/* Features & Details Accordion */}
          <GuideSection lang={prefs.lang} onPlayCue={emitCue} />
        </main>

        {/* Minimal Footer */}
        <footer className="mx-auto max-w-[1160px] px-4 pt-6 sm:px-6">
          <div className="flex flex-col items-center justify-between gap-4 border-t border-[var(--border)] py-8 text-[12px] text-[var(--ink-muted)] sm:flex-row">
            <div className="flex items-center gap-3">
              <span className="font-semibold text-[var(--ink)]">Kare</span>
              <span className="text-[var(--border-strong)]">·</span>
              <span className="font-mono-tech tabular-nums">İstanbul · {clock}</span>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-4">
              <button
                type="button"
                onClick={() => {
                  setShortcutsOpen(true)
                  emitCue('pop')
                }}
                className="inline-flex items-center gap-1.5 hover:text-[var(--ink)] cursor-pointer"
              >
                <Keyboard className="h-3.5 w-3.5" />
                <span>{copy('Kısayollar', 'Shortcuts')}</span>
                <kbd className="keycap px-1 py-0 text-[9.5px]">?</kbd>
              </button>

              <button
                type="button"
                onClick={() => {
                  emitCue('tick')
                  window.scrollTo({ top: 0, behavior: 'smooth' })
                }}
                className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1 text-[11.5px] font-medium text-[var(--ink-secondary)] hover:text-[var(--ink)] cursor-pointer"
              >
                <ArrowUp className="h-3 w-3" />
                {copy('Yukarı', 'Top')}
              </button>
            </div>
          </div>
        </footer>

        {/* Magnifying macOS Dock */}
        <Dock
          activeView={activeView}
          windowHidden={windowState === 'minimized' || windowState === 'closed'}
          prefs={prefs}
          onSelectView={(v) => jumpToWorkspace(v)}
          onOpenPalette={() => setPaletteOpen(true)}
          onToggleTheme={toggleTheme}
          onToggleSound={toggleSound}
          onRestoreWindow={() => jumpToWorkspace()}
          onPlayCue={emitCue}
        />

        {/* Global Spotlight Palette */}
        <CommandPalette
          open={paletteOpen}
          onClose={() => setPaletteOpen(false)}
          prefs={prefs}
          notes={notes}
          onNavigateView={(v) => jumpToWorkspace(v)}
          onQuickLookNote={(n) => setQuickLookNote(n)}
          onNewNote={() => jumpToWorkspace('notes')}
          onToggleTheme={toggleTheme}
          onToggleSound={toggleSound}
          onToggleAmbient={() => setAmbientPlaying((v) => !v)}
          onCycleCursor={cycleCursor}
          onOpenShortcuts={() => setShortcutsOpen(true)}
          onPlayCue={emitCue}
        />

        {/* Quick Look Modal */}
        <QuickLookModal
          note={quickLookNote}
          lang={prefs.lang}
          onClose={() => setQuickLookNote(null)}
          onToast={(title, desc) => pushToast(title, desc, { tone: 'success' })}
          onPlayCue={emitCue}
        />

        {/* Global Custom Right-Click Menu (Replaces Edge Menu Everywhere) */}
        <ContextMenu
          menu={contextMenu}
          prefs={prefs}
          onClose={() => setContextMenu((m) => ({ ...m, open: false }))}
          onCopySelection={async () => {
            if (contextMenu.selectionText) {
              try {
                await navigator.clipboard.writeText(contextMenu.selectionText)
              } catch {
                // ignore
              }
              emitCue('success')
              pushToast(copy('Metin kopyalandı', 'Selection copied'))
            }
          }}
          onOpenPalette={() => setPaletteOpen(true)}
          onGoToday={() => jumpToWorkspace('today')}
          onGoAmbient={() => jumpToWorkspace('ambient')}
          onGoRelax={() => jumpToWorkspace('relax')}
          onNewNote={() => jumpToWorkspace('notes')}
          onToggleTheme={toggleTheme}
          onToggleSound={toggleSound}
          onToggleExpand={() => setWindowState((s) => (s === 'expanded' ? 'normal' : 'expanded'))}
          onCycleCursor={cycleCursor}
          onOpenShortcuts={() => setShortcutsOpen(true)}
        />

        <ShortcutsModal
          open={shortcutsOpen}
          lang={prefs.lang}
          onClose={() => setShortcutsOpen(false)}
        />

        <ToastStack toasts={toasts} onDismiss={dismissToast} />
      </div>
    </MotionConfig>
  )
}
