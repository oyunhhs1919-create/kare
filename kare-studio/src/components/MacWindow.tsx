import { AnimatePresence, motion } from 'framer-motion'
import {
  CalendarCheck2,
  ChevronRight,
  Copy,
  FolderOpen,
  Gamepad2,
  Maximize2,
  Minimize2,
  PanelRight,
  Search,
  Settings,
  Sparkles,
  SunMedium,
  Wind,
} from 'lucide-react'
import { useState } from 'react'
import { EASE_OUT_EXPO, SPRING_GENTLE, SPRING_SNAPPY } from '../lib/motion'
import type { SoundCue } from '../lib/sound'
import type {
  AmbientLevels,
  AppView,
  DailyTask,
  HabitItem,
  MoodId,
  NoteItem,
  Preferences,
} from '../types'
import { AmbientView } from './views/AmbientView'
import { HabitsView } from './views/HabitsView'
import { NotesView } from './views/NotesView'
import { RelaxArcadeView } from './views/RelaxArcadeView'
import { SettingsView } from './views/SettingsView'
import { TodayView } from './views/TodayView'

interface MacWindowProps {
  activeView: AppView
  onChangeView: (view: AppView) => void
  prefs: Preferences
  onUpdatePrefs: (patch: Partial<Preferences>) => void
  tasks: DailyTask[]
  scratchpad: string
  mood: MoodId | null
  sessionsToday: number
  onChangeScratchpad: (val: string) => void
  onChangeMood: (m: MoodId) => void
  onAddTask: (title: string) => void
  onToggleTask: (id: string) => void
  onDeleteTask: (id: string) => void
  onSessionComplete: () => void
  ambientLevels: AmbientLevels
  ambientPlaying: boolean
  onChangeAmbient: (next: AmbientLevels) => void
  onToggleAmbient: () => void
  notes: NoteItem[]
  selectedNoteId: string | null
  onSelectNote: (id: string) => void
  onQuickLook: (note: NoteItem) => void
  onCreateNote: (title: string, folder: string, content: string) => void
  onTogglePinNote: (id: string) => void
  onDeleteNote: (id: string) => void
  habits: HabitItem[]
  onToggleHabitDay: (habitId: string, dayIdx: number) => void
  onExportBackup: () => void
  onResetAll: () => void
  onOpenPalette: () => void
  onCloseWindow: () => void
  onMinimizeWindow: () => void
  expanded: boolean
  onToggleExpand: () => void
  onPlayCue: (cue: SoundCue, force?: boolean) => void
  onToast: (title: string, description?: string) => void
}

const NAV_ITEMS: Array<{
  id: AppView
  label: { tr: string; en: string }
  icon: typeof SunMedium
  keyHint: string
}> = [
  { id: 'today', label: { tr: 'Bugün', en: 'Today' }, icon: SunMedium, keyHint: '1' },
  { id: 'ambient', label: { tr: 'Nefes & Ses', en: 'Breath & Sound' }, icon: Wind, keyHint: '2' },
  { id: 'notes', label: { tr: 'Notlar', en: 'Notes' }, icon: FolderOpen, keyHint: '3' },
  { id: 'relax', label: { tr: 'Rahatla', en: 'Unwind' }, icon: Gamepad2, keyHint: '4' },
  { id: 'habits', label: { tr: 'Rutinler', en: 'Rituals' }, icon: CalendarCheck2, keyHint: '5' },
  { id: 'settings', label: { tr: 'Görünüm', en: 'Settings' }, icon: Settings, keyHint: '6' },
]

export function MacWindow({
  activeView,
  onChangeView,
  prefs,
  onUpdatePrefs,
  tasks,
  scratchpad,
  mood,
  sessionsToday,
  onChangeScratchpad,
  onChangeMood,
  onAddTask,
  onToggleTask,
  onDeleteTask,
  onSessionComplete,
  ambientLevels,
  ambientPlaying,
  onChangeAmbient,
  onToggleAmbient,
  notes,
  selectedNoteId,
  onSelectNote,
  onQuickLook,
  onCreateNote,
  onTogglePinNote,
  onDeleteNote,
  habits,
  onToggleHabitDay,
  onExportBackup,
  onResetAll,
  onOpenPalette,
  onCloseWindow,
  onMinimizeWindow,
  expanded,
  onToggleExpand,
  onPlayCue,
  onToast,
}: MacWindowProps) {
  const { lang } = prefs
  const copy = (tr: string, en: string) => (lang === 'tr' ? tr : en)

  const [trafficHover, setTrafficHover] = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(true)

  const activeNote = notes.find((n) => n.id === selectedNoteId) ?? notes[0]
  const openTasksCount = tasks.filter((t) => !t.done).length
  const currentNav = NAV_ITEMS.find((n) => n.id === activeView) ?? NAV_ITEMS[0]

  return (
    <motion.div
      layout
      transition={SPRING_GENTLE}
      className={`mac-window-surface relative mx-auto flex w-full flex-col overflow-hidden border border-[var(--border-strong)] ${
        expanded
          ? 'fixed inset-3 z-50 h-[calc(100vh-24px)] max-w-none sm:inset-5 sm:h-[calc(100vh-40px)]'
          : 'min-h-[600px] max-w-[1160px]'
      }`}
    >
      {/* Top Inner Specular Hairline */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 z-20 h-[1px]"
        style={{
          background:
            prefs.theme === 'dark'
              ? 'linear-gradient(90deg, transparent, rgba(255,255,255,0.22), transparent)'
              : 'linear-gradient(90deg, transparent, rgba(255,255,255,0.95), transparent)',
        }}
      />

      {/* Unified macOS Titlebar */}
      <div
        className="flex h-[50px] shrink-0 items-center justify-between gap-3 border-b border-[var(--border)] px-4"
        style={{
          background: 'var(--glass-sidebar)',
          backdropFilter: 'blur(var(--glass-blur)) saturate(170%)',
          WebkitBackdropFilter: 'blur(var(--glass-blur)) saturate(170%)',
        }}
      >
        <div className="flex items-center gap-4">
          <div
            className="flex items-center gap-[8px]"
            onMouseEnter={() => setTrafficHover(true)}
            onMouseLeave={() => setTrafficHover(false)}
          >
            <button
              type="button"
              aria-label={copy('Pencereyi kapat', 'Close window')}
              onClick={() => {
                onPlayCue('close')
                onCloseWindow()
              }}
              className="flex h-[12px] w-[12px] items-center justify-center rounded-full bg-[#ff5f57] shadow-[inset_0_0_0_0.5px_rgba(0,0,0,0.16)] active:scale-90 transition-transform cursor-pointer"
            >
              <span className={`text-[9px] font-bold leading-none text-[#4c0002] transition-opacity ${trafficHover ? 'opacity-100' : 'opacity-0'}`}>
                ×
              </span>
            </button>
            <button
              type="button"
              aria-label={copy('Dock’a küçült', 'Minimize to Dock')}
              onClick={() => {
                onPlayCue('toggle')
                onMinimizeWindow()
              }}
              className="flex h-[12px] w-[12px] items-center justify-center rounded-full bg-[#febc2e] shadow-[inset_0_0_0_0.5px_rgba(0,0,0,0.14)] active:scale-90 transition-transform cursor-pointer"
            >
              <span className={`text-[10px] font-bold leading-none text-[#5c3c00] transition-opacity ${trafficHover ? 'opacity-100' : 'opacity-0'}`}>
                −
              </span>
            </button>
            <button
              type="button"
              aria-label={expanded ? copy('Küçült', 'Restore') : copy('Tam odak', 'Focus mode')}
              onClick={() => {
                onPlayCue('pop')
                onToggleExpand()
              }}
              className="flex h-[12px] w-[12px] items-center justify-center rounded-full bg-[#28c840] shadow-[inset_0_0_0_0.5px_rgba(0,0,0,0.16)] active:scale-90 transition-transform cursor-pointer"
            >
              <span className={`text-[7.5px] font-bold leading-none text-[#004d0a] transition-opacity ${trafficHover ? 'opacity-100' : 'opacity-0'}`}>
                ⤢
              </span>
            </button>
          </div>

          <div className="hidden items-center gap-1.5 text-[12px] text-[var(--ink-muted)] sm:flex">
            <span className="font-medium text-[var(--ink)]">Kare</span>
            <ChevronRight className="h-3.5 w-3.5 opacity-50" />
            <span className="text-[var(--ink-secondary)]">{currentNav.label[lang]}</span>
          </div>
        </div>

        {/* Center Spotlight Bar */}
        <button
          type="button"
          onClick={() => {
            onPlayCue('pop')
            onOpenPalette()
          }}
          className="flex h-[28px] min-w-[140px] max-w-[260px] flex-1 items-center justify-between gap-2 rounded-[8px] border border-[var(--border)] bg-[var(--surface)]/75 px-2.5 text-[11.5px] text-[var(--ink-muted)] transition-all hover:border-[var(--border-strong)] hover:text-[var(--ink)] cursor-pointer"
        >
          <span className="inline-flex items-center gap-1.5 truncate">
            <Search className="h-3 w-3 shrink-0" />
            <span className="truncate">{copy('Hızlı ara…', 'Search…')}</span>
          </span>
          <kbd className="keycap hidden px-1 py-0 text-[9.5px] sm:inline">⌘K</kbd>
        </button>

        {/* Right Controls */}
        <div className="flex items-center gap-1">
          <button
            type="button"
            title={expanded ? copy('Küçült', 'Restore') : copy('Tam ekran (F)', 'Expand (F)')}
            onClick={() => {
              onPlayCue('pop')
              onToggleExpand()
            }}
            className="flex h-7 w-7 items-center justify-center rounded-[7px] text-[var(--ink-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--ink)] cursor-pointer"
          >
            {expanded ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
          </button>
          <button
            type="button"
            title={copy('İnceleyici (I)', 'Inspector (I)')}
            onClick={() => {
              onUpdatePrefs({ showInspector: !prefs.showInspector })
              onPlayCue('toggle')
            }}
            className={`hidden h-7 w-7 items-center justify-center rounded-[7px] transition-colors md:flex cursor-pointer ${
              prefs.showInspector
                ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                : 'text-[var(--ink-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--ink)]'
            }`}
          >
            <PanelRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Mobile Tabs */}
      <div className="flex items-center gap-1 overflow-x-auto border-b border-[var(--border)] bg-[var(--surface-subtle)] px-3 py-2 md:hidden mac-scroll">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon
          const active = activeView === item.id
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onChangeView(item.id)
                onPlayCue('tick')
              }}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-[8px] px-2.5 py-1.5 text-[11.5px] font-medium cursor-pointer ${
                active ? 'bg-[var(--accent-soft)] text-[var(--accent)]' : 'text-[var(--ink-secondary)]'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {item.label[lang]}
            </button>
          )
        })}
      </div>

      {/* Main Body */}
      <div className="flex min-h-0 flex-1">
        {/* Frosted Left Sidebar */}
        <aside
          className="hidden w-[206px] shrink-0 flex-col justify-between border-r border-[var(--border)] p-3 md:flex"
          style={{
            background: 'var(--glass-sidebar)',
            backdropFilter: 'blur(var(--glass-blur))',
            WebkitBackdropFilter: 'blur(var(--glass-blur))',
          }}
        >
          <div className="space-y-4">
            <div className="flex items-center gap-2.5 px-2 py-1">
              <div className="flex h-7 w-7 items-center justify-center rounded-[8px] bg-[var(--ink)] text-[var(--surface)] shadow-sm">
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none">
                  <rect x="4" y="5" width="11" height="11" rx="3" fill="currentColor" fillOpacity="0.34" />
                  <rect x="9" y="8" width="11" height="11" rx="3" fill="currentColor" />
                </svg>
              </div>
              <div className="min-w-0">
                <div className="truncate text-[12.5px] font-semibold leading-tight text-[var(--ink)]">Kare</div>
                <div className="truncate text-[10px] text-[var(--ink-muted)]">{copy('Günlük Sakin Alan', 'Quiet Space')}</div>
              </div>
            </div>

            <div>
              <button
                type="button"
                onClick={() => setSidebarOpen((v) => !v)}
                className="mb-1 flex w-full items-center gap-1 px-2 text-[10px] font-semibold uppercase tracking-[0.06em] text-[var(--ink-faint)] hover:text-[var(--ink-muted)] cursor-pointer"
              >
                <ChevronRight className={`h-3 w-3 transition-transform duration-200 ${sidebarOpen ? 'rotate-90' : ''}`} />
                {copy('Odalar', 'Spaces')}
              </button>

              <AnimatePresence initial={false}>
                {sidebarOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="space-y-0.5 overflow-hidden"
                  >
                    {NAV_ITEMS.map((item) => {
                      const Icon = item.icon
                      const active = activeView === item.id
                      const badge =
                        item.id === 'today' && openTasksCount > 0
                          ? String(openTasksCount)
                          : item.id === 'notes'
                            ? String(notes.length)
                            : undefined
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            onChangeView(item.id)
                            onPlayCue('tick')
                          }}
                          className={`group relative flex w-full items-center justify-between rounded-[8px] px-2.5 py-[7px] text-left text-[12.5px] font-medium transition-colors cursor-pointer ${
                            active
                              ? 'text-[var(--ink)]'
                              : 'text-[var(--ink-secondary)] hover:bg-[var(--surface-hover)]/70 hover:text-[var(--ink)]'
                          }`}
                        >
                          {active && (
                            <motion.span
                              layoutId="sidebar-active-pill"
                              transition={SPRING_SNAPPY}
                              className="absolute inset-0 -z-10 rounded-[8px]"
                              style={{
                                background: 'var(--surface)',
                                boxShadow: '0 1px 2px rgba(0,0,0,0.06), 0 0 0 0.5px var(--border)',
                              }}
                            />
                          )}
                          <span className="flex items-center gap-2.5">
                            <Icon className="h-[15px] w-[15px]" style={{ color: active ? 'var(--accent)' : undefined }} />
                            <span>{item.label[lang]}</span>
                          </span>
                          <span className="flex items-center gap-1.5">
                            {badge && (
                              <span className="rounded-full bg-[var(--surface-active)] px-1.5 py-[1px] font-mono-tech text-[9.5px] text-[var(--ink-secondary)]">
                                {badge}
                              </span>
                            )}
                            <span className="font-mono-tech text-[9.5px] text-[var(--ink-faint)] opacity-0 group-hover:opacity-100">
                              {item.keyHint}
                            </span>
                          </span>
                        </button>
                      )
                    })}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Ambient Sound Live Pill */}
          <button
            type="button"
            onClick={() => {
              onToggleAmbient()
              onPlayCue('toggle', true)
            }}
            className="flex w-full items-center justify-between rounded-[10px] border border-[var(--border)] bg-[var(--surface)]/70 p-2.5 text-left transition-colors hover:border-[var(--border-strong)] cursor-pointer"
          >
            <span className="inline-flex items-center gap-2 text-[11px] font-medium text-[var(--ink-secondary)]">
              <span className="relative flex h-2 w-2">
                {ambientPlaying && (
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
                )}
                <span
                  className={`relative inline-flex h-2 w-2 rounded-full ${
                    ambientPlaying ? 'bg-emerald-500' : 'bg-[var(--ink-faint)]'
                  }`}
                />
              </span>
              {ambientPlaying ? copy('Ortam Sesi Açık', 'Ambient On') : copy('Sessiz Ortam', 'Ambient Off')}
            </span>
            <Wind className="h-3.5 w-3.5 text-[var(--ink-muted)]" />
          </button>
        </aside>

        {/* Main Content View */}
        <div className="relative min-w-0 flex-1 overflow-y-auto bg-[var(--surface)] mac-scroll">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={activeView}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.24, ease: EASE_OUT_EXPO }}
              className="h-full"
            >
              {activeView === 'today' && (
                <TodayView
                  lang={lang}
                  tasks={tasks}
                  scratchpad={scratchpad}
                  mood={mood}
                  sessionsToday={sessionsToday}
                  onChangeScratchpad={onChangeScratchpad}
                  onChangeMood={onChangeMood}
                  onAddTask={onAddTask}
                  onToggleTask={onToggleTask}
                  onDeleteTask={onDeleteTask}
                  onSessionComplete={onSessionComplete}
                  onPlayCue={onPlayCue}
                  onToast={onToast}
                />
              )}
              {activeView === 'ambient' && (
                <AmbientView
                  lang={lang}
                  levels={ambientLevels}
                  playing={ambientPlaying}
                  onChangeLevels={onChangeAmbient}
                  onTogglePlay={onToggleAmbient}
                  onPlayCue={onPlayCue}
                />
              )}
              {activeView === 'notes' && (
                <NotesView
                  lang={lang}
                  notes={notes}
                  selectedId={selectedNoteId}
                  onSelect={onSelectNote}
                  onQuickLook={onQuickLook}
                  onCreateNote={onCreateNote}
                  onTogglePin={onTogglePinNote}
                  onDeleteNote={onDeleteNote}
                  onPlayCue={onPlayCue}
                  onToast={onToast}
                />
              )}
              {activeView === 'relax' && (
                <RelaxArcadeView lang={lang} onPlayCue={onPlayCue} onToast={onToast} />
              )}
              {activeView === 'habits' && (
                <HabitsView
                  lang={lang}
                  habits={habits}
                  onToggleDay={onToggleHabitDay}
                  onPlayCue={onPlayCue}
                />
              )}
              {activeView === 'settings' && (
                <SettingsView
                  prefs={prefs}
                  onUpdate={onUpdatePrefs}
                  onExportBackup={onExportBackup}
                  onResetAll={onResetAll}
                  onPlayCue={onPlayCue}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Right Quick Inspector */}
        <AnimatePresence initial={false}>
          {prefs.showInspector && (
            <motion.aside
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 236, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={SPRING_GENTLE}
              className="hidden shrink-0 overflow-hidden border-l border-[var(--border)] lg:block"
              style={{
                background: 'var(--glass-sidebar)',
                backdropFilter: 'blur(var(--glass-blur))',
                WebkitBackdropFilter: 'blur(var(--glass-blur))',
              }}
            >
              <div className="flex h-full w-[236px] flex-col justify-between overflow-y-auto p-4 mac-scroll">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[var(--ink-faint)]">
                      {copy('Yan Panel', 'Quick Info')}
                    </span>
                    <kbd className="keycap px-1 py-0 text-[9.5px]">I</kbd>
                  </div>

                  {activeNote && (
                    <div className="space-y-3">
                      <div
                        className="flex h-20 items-end rounded-[10px] p-2.5"
                        style={{
                          background: `linear-gradient(135deg, ${activeNote.palette[0]}, ${activeNote.palette[1]})`,
                        }}
                      >
                        <span className="rounded bg-black/25 px-1.5 py-0.5 text-[10px] text-white backdrop-blur-sm">
                          {activeNote.folder}
                        </span>
                      </div>
                      <h4 className="text-[13px] font-semibold text-[var(--ink)]">{activeNote.title}</h4>
                      <p className="line-clamp-5 text-[11.5px] leading-relaxed text-[var(--ink-secondary)]">
                        {activeNote.content}
                      </p>
                      <button
                        type="button"
                        onClick={async () => {
                          try {
                            await navigator.clipboard.writeText(activeNote.content)
                          } catch {
                            // ignore
                          }
                          onPlayCue('success')
                          onToast(copy('Not kopyalandı', 'Note copied'))
                        }}
                        className="inline-flex w-full items-center justify-center gap-1.5 rounded-[8px] border border-[var(--border-strong)] bg-[var(--surface)] py-1.5 text-[11px] font-medium text-[var(--ink)] hover:bg-[var(--surface-hover)] cursor-pointer"
                      >
                        <Copy className="h-3 w-3" />
                        {copy('Kopyala', 'Copy Note')}
                      </button>
                    </div>
                  )}
                </div>

                <div className="mt-4 rounded-[10px] border border-[var(--border)] bg-[var(--surface)]/70 p-3">
                  <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[var(--ink)]">
                    <Sparkles className="h-3.5 w-3.5 text-[var(--accent)]" />
                    {copy('Küçük İpucu', 'Tiny Tip')}
                  </div>
                  <p className="mt-1 text-[11px] leading-relaxed text-[var(--ink-muted)]">
                    {copy(
                      'Sayfanın herhangi bir yerinde sağ tıkla; özel Kare menüsü açılır.',
                      'Right-click anywhere on the page to open Kare’s custom menu.'
                    )}
                  </p>
                </div>
              </div>
            </motion.aside>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  )
}
