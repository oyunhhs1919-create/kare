import { AnimatePresence, motion } from 'framer-motion'
import {
  CalendarCheck2,
  FilePlus2,
  FileText,
  FolderOpen,
  Gamepad2,
  Keyboard,
  Moon,
  MousePointer2,
  Search,
  Settings,
  Sun,
  SunMedium,
  Volume2,
  VolumeX,
  Wind,
} from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { EASE_OUT_EXPO } from '../lib/motion'
import type { SoundCue } from '../lib/sound'
import type { AppView, NoteItem, Preferences } from '../types'

interface CommandPaletteProps {
  open: boolean
  onClose: () => void
  prefs: Preferences
  notes: NoteItem[]
  onNavigateView: (view: AppView) => void
  onQuickLookNote: (note: NoteItem) => void
  onNewNote: () => void
  onToggleTheme: () => void
  onToggleSound: () => void
  onToggleAmbient: () => void
  onCycleCursor: () => void
  onOpenShortcuts: () => void
  onPlayCue: (cue: SoundCue) => void
}

interface PaletteAction {
  id: string
  group: string
  label: string
  hint?: string
  shortcut?: string
  icon: typeof Search
  run: () => void
}

export function CommandPalette({
  open,
  onClose,
  prefs,
  notes,
  onNavigateView,
  onQuickLookNote,
  onNewNote,
  onToggleTheme,
  onToggleSound,
  onToggleAmbient,
  onCycleCursor,
  onOpenShortcuts,
  onPlayCue,
}: CommandPaletteProps) {
  const { lang } = prefs
  const [query, setQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)

  const copy = (tr: string, en: string) => (lang === 'tr' ? tr : en)

  const actions = useMemo<PaletteAction[]>(() => {
    const viewGroup = copy('Odalar', 'Spaces')
    const actionGroup = copy('Hızlı Eylemler', 'Quick Actions')
    const noteGroup = copy('Kayıtlı Notlarım', 'Saved Notes')

    const base: PaletteAction[] = [
      { id: 'v-today', group: viewGroup, label: copy('Bugün Panosu', 'Today Hub'), shortcut: '1', icon: SunMedium, run: () => onNavigateView('today') },
      { id: 'v-amb', group: viewGroup, label: copy('Nefes & Ortam Sesleri', 'Breath & Ambient Sounds'), shortcut: '2', icon: Wind, run: () => onNavigateView('ambient') },
      { id: 'v-notes', group: viewGroup, label: copy('Notlar & Listeler', 'Notes Archive'), shortcut: '3', icon: FolderOpen, run: () => onNavigateView('notes') },
      { id: 'v-relax', group: viewGroup, label: copy('Kafa Dağıtma / Mini Oyunlar', 'Unwind & Mini Games'), shortcut: '4', icon: Gamepad2, run: () => onNavigateView('relax') },
      { id: 'v-habits', group: viewGroup, label: copy('Günlük Rutinler', 'Daily Rituals'), shortcut: '5', icon: CalendarCheck2, run: () => onNavigateView('habits') },
      { id: 'v-set', group: viewGroup, label: copy('Görünüm & İmleç Ayarları', 'Appearance & Cursor'), shortcut: '6', icon: Settings, run: () => onNavigateView('settings') },
      { id: 'a-new', group: actionGroup, label: copy('Yeni not oluştur', 'Create a new note'), shortcut: 'N', icon: FilePlus2, run: onNewNote },
      { id: 'a-amb', group: actionGroup, label: copy('Ortam sesini aç / kapat', 'Toggle ambient sounds'), icon: Wind, run: onToggleAmbient },
      { id: 'a-cur', group: actionGroup, label: copy('Fare imleci şeklini değiştir', 'Cycle black cursor shape'), icon: MousePointer2, run: onCycleCursor },
      {
        id: 'a-theme',
        group: actionGroup,
        label: prefs.theme === 'dark' ? copy('Açık moda geç', 'Switch to light mode') : copy('Koyu moda geç', 'Switch to dark mode'),
        shortcut: 'T',
        icon: prefs.theme === 'dark' ? Sun : Moon,
        run: onToggleTheme,
      },
      {
        id: 'a-sound',
        group: actionGroup,
        label: prefs.soundEnabled ? copy('Ses efektlerini kapat', 'Mute sound effects') : copy('Ses efektlerini aç', 'Enable sound effects'),
        shortcut: 'M',
        icon: prefs.soundEnabled ? VolumeX : Volume2,
        run: onToggleSound,
      },
      { id: 'a-keys', group: actionGroup, label: copy('Klavye kısayol rehberi', 'Keyboard shortcuts'), shortcut: '?', icon: Keyboard, run: onOpenShortcuts },
    ]

    const noteActions: PaletteAction[] = notes.map((n) => ({
      id: `n-${n.id}`,
      group: noteGroup,
      label: n.title,
      hint: n.folder,
      icon: FileText,
      run: () => onQuickLookNote(n),
    }))

    return [...base, ...noteActions]
  }, [prefs, notes, lang, onNavigateView, onQuickLookNote, onNewNote, onToggleTheme, onToggleSound, onToggleAmbient, onCycleCursor, onOpenShortcuts])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return actions
    return actions.filter(
      (a) => a.label.toLowerCase().includes(q) || a.group.toLowerCase().includes(q) || (a.hint ?? '').toLowerCase().includes(q)
    )
  }, [actions, query])

  useEffect(() => {
    if (open) {
      setQuery('')
      setActiveIndex(0)
      window.setTimeout(() => inputRef.current?.focus(), 20)
    }
  }, [open])

  useEffect(() => {
    setActiveIndex(0)
  }, [query])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault()
        setActiveIndex((i) => Math.min(filtered.length - 1, i + 1))
      } else if (e.key === 'ArrowUp') {
        e.preventDefault()
        setActiveIndex((i) => Math.max(0, i - 1))
      } else if (e.key === 'Enter') {
        e.preventDefault()
        const target = filtered[activeIndex]
        if (target) {
          onPlayCue('pop')
          target.run()
          onClose()
        }
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, filtered, activeIndex, onClose, onPlayCue])

  const groups = useMemo(() => {
    const map = new Map<string, Array<{ action: PaletteAction; flatIndex: number }>>()
    filtered.forEach((action, flatIndex) => {
      const list = map.get(action.group) ?? []
      list.push({ action, flatIndex })
      map.set(action.group, list)
    })
    return Array.from(map.entries())
  }, [filtered])

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={onClose}
          className="fixed inset-0 z-[150] flex items-start justify-center bg-black/28 px-4 pt-[14vh] backdrop-blur-[6px]"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: -12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: -8 }}
            transition={{ duration: 0.22, ease: EASE_OUT_EXPO }}
            onClick={(e) => e.stopPropagation()}
            className="glass-strong w-full max-w-[540px] overflow-hidden rounded-[16px]"
          >
            <div className="flex items-center gap-3 border-b border-[var(--border)] px-4 py-3.5">
              <Search className="h-[18px] w-[18px] shrink-0 text-[var(--ink-muted)]" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={copy('Oda, not veya hızlı işlem ara…', 'Search spaces, notes, or actions…')}
                className="w-full bg-transparent text-[15px] text-[var(--ink)] placeholder:text-[var(--ink-faint)] focus:outline-none"
              />
              <kbd className="keycap px-1.5 py-0.5 text-[10px]">Esc</kbd>
            </div>

            <div className="max-h-[340px] overflow-y-auto p-2 mac-scroll">
              {groups.length === 0 ? (
                <div className="py-10 text-center text-[13px] text-[var(--ink-muted)]">
                  {copy('Eşleşen sonuç yok', 'No matches found')}
                </div>
              ) : (
                groups.map(([groupName, rows]) => (
                  <div key={groupName} className="mb-2 last:mb-0">
                    <div className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.06em] text-[var(--ink-faint)]">
                      {groupName}
                    </div>
                    {rows.map(({ action, flatIndex }) => {
                      const Icon = action.icon
                      const active = flatIndex === activeIndex
                      return (
                        <button
                          key={action.id}
                          type="button"
                          onMouseEnter={() => setActiveIndex(flatIndex)}
                          onClick={() => {
                            onPlayCue('pop')
                            action.run()
                            onClose()
                          }}
                          className={`flex w-full items-center justify-between gap-3 rounded-[9px] px-2.5 py-2 text-left text-[13px] transition-colors cursor-pointer ${
                            active
                              ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                              : 'text-[var(--ink)] hover:bg-[var(--surface-hover)]'
                          }`}
                        >
                          <span className="flex min-w-0 items-center gap-2.5">
                            <Icon className="h-4 w-4 shrink-0 opacity-80" />
                            <span className="truncate font-medium">{action.label}</span>
                          </span>
                          <span className="flex shrink-0 items-center gap-2">
                            {action.hint && (
                              <span className={`text-[11px] ${active ? 'opacity-80' : 'text-[var(--ink-muted)]'}`}>
                                {action.hint}
                              </span>
                            )}
                            {action.shortcut && (
                              <kbd
                                className={`rounded px-1.5 py-0.5 font-mono-tech text-[10px] ${
                                  active
                                    ? 'bg-white/20 text-current'
                                    : 'border border-[var(--border)] bg-[var(--surface)] text-[var(--ink-muted)]'
                                }`}
                              >
                                {action.shortcut}
                              </kbd>
                            )}
                          </span>
                        </button>
                      )
                    })}
                  </div>
                ))
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
