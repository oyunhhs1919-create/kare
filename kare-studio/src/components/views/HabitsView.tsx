import { motion } from 'framer-motion'
import { Check, Eye } from 'lucide-react'
import { useState } from 'react'
import { EASE_OUT_EXPO, SPRING_SNAPPY } from '../../lib/motion'
import type { SoundCue } from '../../lib/sound'
import type { HabitItem, Lang } from '../../types'

interface HabitsViewProps {
  lang: Lang
  habits: HabitItem[]
  onToggleDay: (habitId: string, dayIdx: number) => void
  onPlayCue: (cue: SoundCue) => void
}

const DAY_LABELS: Record<Lang, string[]> = {
  tr: ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'],
  en: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
}

export function HabitsView({ lang, habits, onToggleDay, onPlayCue }: HabitsViewProps) {
  const copy = (tr: string, en: string) => (lang === 'tr' ? tr : en)
  const [eyeBreakOn, setEyeBreakOn] = useState(true)

  const totalChecks = habits.reduce((sum, h) => sum + h.days.filter(Boolean).length, 0)
  const maxChecks = habits.length * 7
  const pct = Math.round((totalChecks / Math.max(1, maxChecks)) * 100)

  const perDay = DAY_LABELS[lang].map((label, d) => ({
    label,
    count: habits.filter((h) => h.days[d]).length,
  }))

  return (
    <div className="space-y-5 p-5 sm:p-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h3 className="text-[18px] font-semibold tracking-[-0.02em] text-[var(--ink)]">
            {copy('Küçük Günlük Rutinler', 'Daily Rituals')}
          </h3>
          <p className="text-[12.5px] text-[var(--ink-muted)]">
            {copy('Büyük baskı yok — işaretledikçe hafta güzelleşir', 'Gentle progress — click any day to mark')}
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="h-1.5 w-24 overflow-hidden rounded-full bg-[var(--surface-active)]">
            <motion.div
              className="h-full rounded-full"
              style={{ background: 'var(--accent)' }}
              animate={{ width: `${pct}%` }}
              transition={SPRING_SNAPPY}
            />
          </div>
          <span className="font-mono-tech text-[12px] font-semibold text-[var(--ink)]">{pct}%</span>
        </div>
      </div>

      {/* Weekly Habit Matrix */}
      <div className="overflow-x-auto rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface-subtle)] p-4 mac-scroll">
        <table className="w-full min-w-[460px] border-separate border-spacing-y-2">
          <thead>
            <tr>
              <th className="pb-1 text-left text-[11px] font-medium text-[var(--ink-muted)]">
                {copy('Alışkanlık', 'Ritual')}
              </th>
              {DAY_LABELS[lang].map((d) => (
                <th key={d} className="pb-1 text-center font-mono-tech text-[10.5px] font-medium text-[var(--ink-muted)]">
                  {d}
                </th>
              ))}
              <th className="pb-1 text-right font-mono-tech text-[10.5px] font-medium text-[var(--ink-muted)]">
                %
              </th>
            </tr>
          </thead>
          <tbody>
            {habits.map((h) => {
              const done = h.days.filter(Boolean).length
              const rowPct = Math.round((done / 7) * 100)
              return (
                <tr key={h.id}>
                  <td className="pr-3 text-[13px] font-medium text-[var(--ink)]">
                    <span className="inline-flex items-center gap-2">
                      <span className="h-2 w-2 rounded-full" style={{ background: h.color }} />
                      {h.label[lang]}
                    </span>
                  </td>
                  {h.days.map((checked, idx) => (
                    <td key={idx} className="text-center">
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.86 }}
                        onClick={() => {
                          onToggleDay(h.id, idx)
                          onPlayCue(checked ? 'tick' : 'success')
                        }}
                        aria-label={`${h.label[lang]} ${DAY_LABELS[lang][idx]}`}
                        className="mx-auto flex h-7 w-7 items-center justify-center rounded-[8px] border transition-colors cursor-pointer"
                        style={
                          checked
                            ? { background: h.color, borderColor: 'transparent', color: '#fff' }
                            : { background: 'var(--surface)', borderColor: 'var(--border)' }
                        }
                      >
                        {checked && <Check className="h-3.5 w-3.5" />}
                      </motion.button>
                    </td>
                  ))}
                  <td className="pl-2 text-right font-mono-tech text-[11px] text-[var(--ink-muted)]">
                    {rowPct}%
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {/* Weekly Bar Visualization */}
      <div className="rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface-subtle)] p-4">
        <div className="mb-3 flex items-center justify-between text-[12px]">
          <span className="font-semibold text-[var(--ink)]">
            {copy('Haftalık Denge Özeti', 'Weekly Balance')}
          </span>
          <span className="font-mono-tech text-[11px] text-[var(--ink-muted)]">
            {totalChecks}/{maxChecks}
          </span>
        </div>
        <div className="flex h-24 items-end justify-between gap-2 px-1">
          {perDay.map((d, idx) => {
            const hPct = Math.round((d.count / Math.max(1, habits.length)) * 100)
            return (
              <div key={d.label} className="flex flex-1 flex-col items-center gap-1.5">
                <div className="flex h-16 w-full max-w-[36px] items-end rounded-[7px] bg-[var(--surface)] p-0.5 border border-[var(--border)]">
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: `${hPct}%` }}
                    transition={{ duration: 0.45, delay: idx * 0.04, ease: EASE_OUT_EXPO }}
                    className="w-full rounded-[5px]"
                    style={{ background: 'var(--accent)', minHeight: d.count > 0 ? '6px' : 0 }}
                  />
                </div>
                <span className="font-mono-tech text-[10px] text-[var(--ink-muted)]">{d.label}</span>
              </div>
            )
          })}
        </div>
      </div>

      {/* 20-20-20 Eye Break Reminder */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface-subtle)] px-4 py-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-[9px] bg-[var(--accent-soft)] text-[var(--accent)]">
            <Eye className="h-4 w-4" />
          </div>
          <div>
            <div className="text-[12.5px] font-medium text-[var(--ink)]">
              {copy('20–20–20 Göz Molası Hatırlatıcısı', '20–20–20 Eye Rest Note')}
            </div>
            <div className="text-[11px] text-[var(--ink-muted)]">
              {copy('Her 20 dakikada 20 saniye uzağa bakmak gözleri rahatlatır.', 'Look 20 ft away for 20 seconds to rest your eyes.')}
            </div>
          </div>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={eyeBreakOn}
          onClick={() => {
            setEyeBreakOn((v) => !v)
            onPlayCue('toggle')
          }}
          className="relative flex h-[22px] w-[38px] items-center rounded-full p-[2px] cursor-pointer"
          style={{ background: eyeBreakOn ? 'var(--accent)' : 'var(--surface-active)' }}
        >
          <motion.span
            layout
            transition={SPRING_SNAPPY}
            className="h-[18px] w-[18px] rounded-full bg-white shadow-sm"
            style={{ marginLeft: eyeBreakOn ? '16px' : '0px' }}
          />
        </button>
      </div>
    </div>
  )
}
