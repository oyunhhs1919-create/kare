import { AnimatePresence, motion } from 'framer-motion'
import { Check, Copy, Pause, Play, Plus, RotateCcw, Trash2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { MOOD_OPTIONS } from '../../data/content'
import { EASE_OUT_EXPO, SPRING_SNAPPY } from '../../lib/motion'
import type { SoundCue } from '../../lib/sound'
import type { DailyTask, Lang, MoodId } from '../../types'

interface TodayViewProps {
  lang: Lang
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
  onPlayCue: (cue: SoundCue, force?: boolean) => void
  onToast: (title: string, desc?: string) => void
}

const TIMER_PRESETS = [
  { mins: 5, label: { tr: '5 dk mola', en: '5m break' } },
  { mins: 15, label: { tr: '15 dk', en: '15m' } },
  { mins: 25, label: { tr: '25 dk', en: '25m' } },
  { mins: 45, label: { tr: '45 dk', en: '45m' } },
]

function getGreeting(lang: Lang): string {
  const h = new Date().getHours()
  if (lang === 'tr') {
    if (h < 6) return 'İyi geceler'
    if (h < 12) return 'Günaydın'
    if (h < 18) return 'İyi günler'
    return 'İyi akşamlar'
  }
  if (h < 6) return 'Good night'
  if (h < 12) return 'Good morning'
  if (h < 18) return 'Good afternoon'
  return 'Good evening'
}

export function TodayView({
  lang,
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
  onPlayCue,
  onToast,
}: TodayViewProps) {
  const copy = (tr: string, en: string) => (lang === 'tr' ? tr : en)

  const [presetMins, setPresetMins] = useState(25)
  const [secondsLeft, setSecondsLeft] = useState(25 * 60)
  const [running, setRunning] = useState(false)
  const [taskDraft, setTaskDraft] = useState('')
  const [filter, setFilter] = useState<'all' | 'open' | 'done'>('all')

  useEffect(() => {
    if (!running) return
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false)
          onPlayCue('chime', true)
          onSessionComplete()
          return presetMins * 60
        }
        return prev - 1
      })
    }, 1000)
    return () => window.clearInterval(timer)
  }, [running, presetMins, onPlayCue, onSessionComplete])

  const totalSec = presetMins * 60
  const progress = 1 - secondsLeft / Math.max(1, totalSec)
  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0')
  const ss = String(secondsLeft % 60).padStart(2, '0')

  const ringR = 54
  const ringC = 2 * Math.PI * ringR

  const visibleTasks = tasks.filter((t) =>
    filter === 'all' ? true : filter === 'open' ? !t.done : t.done
  )
  const doneCount = tasks.filter((t) => t.done).length
  const selectedMood = MOOD_OPTIONS.find((m) => m.id === mood)
  const wordCount = scratchpad.trim() ? scratchpad.trim().split(/\s+/).length : 0

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault()
    if (!taskDraft.trim()) return
    onAddTask(taskDraft.trim())
    setTaskDraft('')
    onPlayCue('success')
  }

  return (
    <div className="space-y-5 p-5 sm:p-6">
      {/* Greeting Header */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h3 className="text-[20px] font-semibold tracking-[-0.025em] text-[var(--ink)]">
            {getGreeting(lang)}
            <span className="font-serif-editorial font-normal italic text-[var(--ink-secondary)]">
              {' '}
              — {copy('bugün sakin ilerle.', 'take today gently.')}
            </span>
          </h3>
          <p className="mt-0.5 text-[12.5px] text-[var(--ink-muted)]">
            {copy(
              `${doneCount}/${tasks.length} küçük iş tamam · ${sessionsToday} sakin seans`,
              `${doneCount}/${tasks.length} tasks done · ${sessionsToday} calm sessions`
            )}
          </p>
        </div>
      </div>

      {/* Mood Check-in Row */}
      <div className="rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface-subtle)] p-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <span className="text-[11.5px] font-medium text-[var(--ink-secondary)]">
            {copy('Şu an nasıl hissediyorsun?', 'How are you feeling right now?')}
          </span>
          <div className="flex flex-wrap items-center gap-1.5">
            {MOOD_OPTIONS.map((opt) => {
              const active = mood === opt.id
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    onChangeMood(opt.id)
                    onPlayCue('tick')
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11.5px] font-medium transition-all cursor-pointer ${
                    active
                      ? 'bg-[var(--accent)] text-[var(--accent-ink)] shadow-sm'
                      : 'border border-[var(--border)] bg-[var(--surface)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)]'
                  }`}
                >
                  <span className="text-[12px]">{opt.emoji}</span>
                  <span>{opt.label[lang]}</span>
                </button>
              )
            })}
          </div>
        </div>
        <AnimatePresence mode="wait">
          {selectedMood && (
            <motion.p
              key={selectedMood.id}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="mt-2.5 border-t border-[var(--border)] pt-2 text-[11.5px] text-[var(--ink-muted)]"
            >
              {selectedMood.note[lang]}
            </motion.p>
          )}
        </AnimatePresence>
      </div>

      {/* Main Split: Focus Timer + Tasks */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[248px_minmax(0,1fr)]">
        {/* Focus / Break Ring Card */}
        <div className="flex flex-col items-center justify-between rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface-subtle)] p-4">
          <div className="flex w-full items-center justify-between">
            <span className="text-[11.5px] font-medium text-[var(--ink-secondary)]">
              {copy('Sakin Sayaç', 'Calm Timer')}
            </span>
            <span className="font-mono-tech text-[10.5px] text-[var(--ink-muted)]">
              {sessionsToday} {copy('seans', 'done')}
            </span>
          </div>

          <div className="relative my-4 flex h-[132px] w-[132px] items-center justify-center">
            <svg viewBox="0 0 132 132" className="h-full w-full -rotate-90">
              <circle
                cx="66"
                cy="66"
                r={ringR}
                fill="none"
                stroke="var(--surface-active)"
                strokeWidth="6"
              />
              <motion.circle
                cx="66"
                cy="66"
                r={ringR}
                fill="none"
                stroke="var(--accent)"
                strokeWidth="6"
                strokeLinecap="round"
                strokeDasharray={ringC}
                animate={{ strokeDashoffset: ringC * (1 - progress) }}
                transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="font-mono-tech text-[26px] font-semibold tracking-[-0.03em] text-[var(--ink)]">
                {mm}:{ss}
              </span>
              <span className="text-[10px] uppercase tracking-[0.06em] text-[var(--ink-muted)]">
                {running ? copy('sürüyor', 'running') : copy('hazır', 'ready')}
              </span>
            </div>
          </div>

          {/* Preset pills */}
          <div className="mb-3 flex flex-wrap justify-center gap-1">
            {TIMER_PRESETS.map((p) => (
              <button
                key={p.mins}
                type="button"
                onClick={() => {
                  setRunning(false)
                  setPresetMins(p.mins)
                  setSecondsLeft(p.mins * 60)
                  onPlayCue('tick')
                }}
                className={`rounded-full px-2 py-0.5 text-[10px] font-medium transition-colors cursor-pointer ${
                  presetMins === p.mins
                    ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                    : 'text-[var(--ink-muted)] hover:bg-[var(--surface-hover)]'
                }`}
              >
                {p.label[lang]}
              </button>
            ))}
          </div>

          <div className="flex w-full gap-2">
            <button
              type="button"
              onClick={() => {
                setRunning((v) => !v)
                onPlayCue('pop')
              }}
              className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-[9px] bg-[var(--accent)] text-[12px] font-medium text-[var(--accent-ink)] transition-transform active:scale-95 cursor-pointer"
            >
              {running ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              {running ? copy('Durdur', 'Pause') : copy('Başlat', 'Start')}
            </button>
            <button
              type="button"
              aria-label={copy('Sıfırla', 'Reset')}
              onClick={() => {
                setRunning(false)
                setSecondsLeft(presetMins * 60)
                onPlayCue('tick')
              }}
              className="flex h-9 w-9 items-center justify-center rounded-[9px] border border-[var(--border)] bg-[var(--surface)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink)] cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Daily Checklist */}
        <div className="flex flex-col rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface-subtle)] p-4">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <span className="text-[12.5px] font-semibold text-[var(--ink)]">
              {copy('Küçük Günlük Liste', 'Today’s Checklist')}
            </span>
            <div className="inline-flex rounded-[8px] border border-[var(--border)] bg-[var(--surface)] p-0.5">
              {([
                { id: 'all', tr: 'Tümü', en: 'All' },
                { id: 'open', tr: 'Kalan', en: 'Open' },
                { id: 'done', tr: 'Biten', en: 'Done' },
              ] as const).map((tab) => {
                const active = filter === tab.id
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setFilter(tab.id)
                      onPlayCue('tick')
                    }}
                    className={`relative z-10 rounded-[6px] px-2 py-0.5 text-[10.5px] font-medium transition-colors cursor-pointer ${
                      active ? 'text-[var(--ink)]' : 'text-[var(--ink-muted)]'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="today-task-filter"
                        transition={SPRING_SNAPPY}
                        className="absolute inset-0 -z-10 rounded-[6px] bg-[var(--surface-subtle)] shadow-sm"
                      />
                    )}
                    {copy(tab.tr, tab.en)}
                  </button>
                )
              })}
            </div>
          </div>

          <div className="flex-1 divide-y divide-[var(--border)] overflow-hidden rounded-[10px] border border-[var(--border)] bg-[var(--surface)]">
            <AnimatePresence initial={false}>
              {visibleTasks.length === 0 ? (
                <div className="py-8 text-center text-[12px] text-[var(--ink-muted)]">
                  {copy('Burada henüz madde yok.', 'Nothing here yet.')}
                </div>
              ) : (
                visibleTasks.map((task) => (
                  <motion.div
                    key={task.id}
                    layout
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.22, ease: EASE_OUT_EXPO }}
                    className="group flex items-center gap-3 px-3 py-2.5 transition-colors hover:bg-[var(--surface-hover)]"
                  >
                    <button
                      type="button"
                      aria-label={task.done ? 'Geri al' : 'Tamamla'}
                      onClick={() => onToggleTask(task.id)}
                      className={`flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full border transition-colors cursor-pointer ${
                        task.done
                          ? 'border-transparent bg-emerald-500 text-white'
                          : 'border-[var(--border-strong)] bg-[var(--surface)] hover:border-[var(--accent)]'
                      }`}
                    >
                      <svg viewBox="0 0 16 16" className="h-3 w-3" fill="none">
                        <motion.path
                          d="M3.5 8.5L6.5 11.5L12.5 4.5"
                          stroke="currentColor"
                          strokeWidth="2.2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          initial={false}
                          animate={{ pathLength: task.done ? 1 : 0, opacity: task.done ? 1 : 0 }}
                          transition={{ duration: 0.22 }}
                        />
                      </svg>
                    </button>
                    <span
                      className={`min-w-0 flex-1 truncate text-[12.5px] font-medium transition-opacity ${
                        task.done ? 'text-[var(--ink-muted)] line-through opacity-70' : 'text-[var(--ink)]'
                      }`}
                    >
                      {task.title}
                    </span>
                    <span className="hidden rounded bg-[var(--surface-subtle)] px-1.5 py-0.5 text-[10px] text-[var(--ink-muted)] sm:inline">
                      {task.tag}
                    </span>
                    <button
                      type="button"
                      aria-label={copy('Sil', 'Delete')}
                      onClick={() => onDeleteTask(task.id)}
                      className="rounded p-1 text-[var(--ink-faint)] opacity-0 transition-all hover:bg-rose-500/10 hover:text-rose-500 group-hover:opacity-100 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </motion.div>
                ))
              )}
            </AnimatePresence>
          </div>

          <form onSubmit={handleAdd} className="mt-3 flex gap-2">
            <div className="relative flex-1">
              <Plus className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--ink-muted)]" />
              <input
                type="text"
                value={taskDraft}
                onChange={(e) => setTaskDraft(e.target.value)}
                placeholder={copy('Küçük bir madde ekle ve Enter’a bas…', 'Add a small item and press Enter…')}
                className="h-8 w-full rounded-[8px] border border-[var(--border)] bg-[var(--surface)] pl-8 pr-3 text-[12px] text-[var(--ink)] placeholder:text-[var(--ink-faint)] focus:border-[var(--accent)] focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="h-8 rounded-[8px] bg-[var(--accent)] px-3 text-[11.5px] font-medium text-[var(--accent-ink)] active:scale-95 transition-transform cursor-pointer"
            >
              {copy('Ekle', 'Add')}
            </button>
          </form>
        </div>
      </div>

      {/* Auto-saved Scratchpad */}
      <div className="rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface-subtle)] p-4">
        <div className="mb-2 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-[12px] font-semibold text-[var(--ink)]">
              {copy('Hızlı Karalama Alanı', 'Quick Scratchpad')}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/12 px-2 py-0.5 text-[10px] font-medium text-emerald-600 dark:text-emerald-400">
              <Check className="h-2.5 w-2.5" />
              {copy('Otomatik kayıtlı', 'Auto-saved')}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="font-mono-tech text-[10.5px] text-[var(--ink-muted)]">
              {wordCount} {copy('kelime', 'words')}
            </span>
            <button
              type="button"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(scratchpad)
                } catch {
                  // ignore
                }
                onPlayCue('success')
                onToast(copy('Not kopyalandı', 'Scratchpad copied'))
              }}
              className="inline-flex items-center gap-1 rounded-[6px] border border-[var(--border)] bg-[var(--surface)] px-2 py-0.5 text-[10.5px] font-medium text-[var(--ink-secondary)] hover:text-[var(--ink)] cursor-pointer"
            >
              <Copy className="h-3 w-3" />
              {copy('Kopyala', 'Copy')}
            </button>
          </div>
        </div>
        <textarea
          value={scratchpad}
          onChange={(e) => onChangeScratchpad(e.target.value)}
          rows={3}
          placeholder={copy(
            'Aklına gelen herhangi bir şeyi buraya yaz — sayfa yenilense bile burada kalır…',
            'Jot anything down — it stays saved right in your browser…'
          )}
          className="w-full resize-none rounded-[10px] border border-[var(--border)] bg-[var(--surface)] p-3 text-[12.5px] leading-relaxed text-[var(--ink)] placeholder:text-[var(--ink-faint)] focus:border-[var(--accent)] focus:outline-none mac-scroll"
        />
      </div>
    </div>
  )
}
