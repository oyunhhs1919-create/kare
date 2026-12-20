import { motion } from 'framer-motion'
import { CloudRain, Flame, Pause, Play, Sparkles, Wind } from 'lucide-react'
import { useEffect, useState } from 'react'
import { SPRING_SNAPPY } from '../../lib/motion'
import type { SoundCue } from '../../lib/sound'
import type { AmbientLevels, Lang } from '../../types'

interface AmbientViewProps {
  lang: Lang
  levels: AmbientLevels
  playing: boolean
  onChangeLevels: (next: AmbientLevels) => void
  onTogglePlay: () => void
  onPlayCue: (cue: SoundCue, force?: boolean) => void
}

type BreathMode = 'box' | 'sleep' | 'calm'

const BREATH_MODES: Record<
  BreathMode,
  {
    label: Record<Lang, string>
    phases: Array<{ name: Record<Lang, string>; sec: number; scale: number }>
  }
> = {
  box: {
    label: { tr: '4–4–4–4 Kutu', en: '4–4–4–4 Box' },
    phases: [
      { name: { tr: 'Nefes al…', en: 'Inhale…' }, sec: 4, scale: 1.28 },
      { name: { tr: 'Tut…', en: 'Hold…' }, sec: 4, scale: 1.28 },
      { name: { tr: 'Yavaşça ver…', en: 'Exhale…' }, sec: 4, scale: 0.78 },
      { name: { tr: 'Bekle…', en: 'Rest…' }, sec: 4, scale: 0.78 },
    ],
  },
  sleep: {
    label: { tr: '4–7–8 Uyku', en: '4–7–8 Sleep' },
    phases: [
      { name: { tr: 'Nefes al…', en: 'Inhale…' }, sec: 4, scale: 1.3 },
      { name: { tr: 'Sakince tut…', en: 'Hold gently…' }, sec: 7, scale: 1.3 },
      { name: { tr: 'Uzunca ver…', en: 'Exhale slow…' }, sec: 8, scale: 0.76 },
    ],
  },
  calm: {
    label: { tr: '5–5 Ritim', en: '5–5 Rhythm' },
    phases: [
      { name: { tr: 'Derin al…', en: 'Breathe in…' }, sec: 5, scale: 1.26 },
      { name: { tr: 'Yumuşak ver…', en: 'Breathe out…' }, sec: 5, scale: 0.8 },
    ],
  },
}

const SOUND_MIX_PRESETS: Array<{ label: Record<Lang, string>; levels: AmbientLevels }> = [
  { label: { tr: 'Gece Yağmuru', en: 'Night Rain' }, levels: { rain: 68, breeze: 24, hearth: 0, drone: 16 } },
  { label: { tr: 'Sıcak Şömine', en: 'Warm Hearth' }, levels: { rain: 22, breeze: 0, hearth: 74, drone: 12 } },
  { label: { tr: 'Derin Huzur', en: 'Deep Calm' }, levels: { rain: 34, breeze: 38, hearth: 0, drone: 48 } },
  { label: { tr: 'Sessiz Rüzgar', en: 'Soft Breeze' }, levels: { rain: 0, breeze: 62, hearth: 15, drone: 0 } },
]

export function AmbientView({
  lang,
  levels,
  playing,
  onChangeLevels,
  onTogglePlay,
  onPlayCue,
}: AmbientViewProps) {
  const copy = (tr: string, en: string) => (lang === 'tr' ? tr : en)

  const [mode, setMode] = useState<BreathMode>('box')
  const [breathing, setBreathing] = useState(false)
  const [phaseIdx, setPhaseIdx] = useState(0)
  const [phaseSecLeft, setPhaseSecLeft] = useState(BREATH_MODES.box.phases[0].sec)
  const [cycles, setCycles] = useState(0)

  const phases = BREATH_MODES[mode].phases
  const currentPhase = phases[phaseIdx % phases.length]

  useEffect(() => {
    setPhaseIdx(0)
    setPhaseSecLeft(BREATH_MODES[mode].phases[0].sec)
  }, [mode])

  useEffect(() => {
    if (!breathing) return
    const timer = window.setInterval(() => {
      setPhaseSecLeft((prev) => {
        if (prev <= 1) {
          setPhaseIdx((idx) => {
            const next = (idx + 1) % phases.length
            if (next === 0) setCycles((c) => c + 1)
            setPhaseSecLeft(phases[next].sec)
            return next
          })
          return 1
        }
        return prev - 1
      })
    }, 1000)
    return () => window.clearInterval(timer)
  }, [breathing, phases])

  const channels: Array<{
    key: keyof AmbientLevels
    label: Record<Lang, string>
    icon: typeof CloudRain
  }> = [
    { key: 'rain', label: { tr: 'Yumuşak Yağmur', en: 'Soft Rain' }, icon: CloudRain },
    { key: 'breeze', label: { tr: 'Gece Esintisi', en: 'Night Breeze' }, icon: Wind },
    { key: 'hearth', label: { tr: 'Şömine Çıtırtısı', en: 'Warm Hearth' }, icon: Flame },
    { key: 'drone', label: { tr: 'Huzurlu Ton', en: 'Calm Tone' }, icon: Sparkles },
  ]

  return (
    <div className="space-y-5 p-5 sm:p-6">
      <div>
        <h3 className="text-[18px] font-semibold tracking-[-0.02em] text-[var(--ink)]">
          {copy('Nefes & Ortam Sesleri', 'Breath & Ambient Sounds')}
        </h3>
        <p className="text-[12.5px] text-[var(--ink-muted)]">
          {copy(
            'Harici dosya indirmeden tarayıcıda canlı üretilen sakin ortam mikseri',
            'Procedural soundscape mixer & guided breathing sanctuary'
          )}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Guided Breathing Orb */}
        <div className="flex flex-col items-center justify-between rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface-subtle)] p-5">
          <div className="flex w-full flex-wrap items-center justify-between gap-2">
            <span className="text-[12px] font-semibold text-[var(--ink)]">
              {copy('Rehberli Nefes', 'Guided Breathing')}
            </span>
            <span className="font-mono-tech text-[10.5px] text-[var(--ink-muted)]">
              {cycles} {copy('döngü', 'cycles')}
            </span>
          </div>

          <div className="my-5 flex flex-wrap justify-center gap-1">
            {(Object.keys(BREATH_MODES) as BreathMode[]).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => {
                  setMode(m)
                  setBreathing(false)
                  onPlayCue('tick')
                }}
                className={`rounded-full px-2.5 py-1 text-[10.5px] font-medium transition-colors cursor-pointer ${
                  mode === m
                    ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                    : 'text-[var(--ink-muted)] hover:bg-[var(--surface-hover)]'
                }`}
              >
                {BREATH_MODES[m].label[lang]}
              </button>
            ))}
          </div>

          <div className="relative my-3 flex h-[176px] w-[176px] items-center justify-center">
            <motion.div
              animate={{ scale: breathing ? currentPhase.scale * 1.12 : 0.94, opacity: breathing ? 0.25 : 0.14 }}
              transition={{ duration: breathing ? currentPhase.sec : 0.6, ease: 'easeInOut' }}
              className="absolute h-28 w-28 rounded-full blur-xl"
              style={{ background: 'var(--accent)' }}
            />
            <motion.div
              animate={{ scale: breathing ? currentPhase.scale : 0.92 }}
              transition={{ duration: breathing ? currentPhase.sec : 0.6, ease: 'easeInOut' }}
              className="absolute h-28 w-28 rounded-full border border-[var(--accent)]/35 bg-[var(--accent-soft)] backdrop-blur-sm"
            />
            <div className="relative z-10 text-center">
              <div className="text-[13px] font-semibold text-[var(--ink)]">
                {breathing ? currentPhase.name[lang] : copy('Başlamaya hazır', 'Ready')}
              </div>
              <div className="mt-0.5 font-mono-tech text-[22px] font-semibold text-[var(--accent)]">
                {breathing ? phaseSecLeft : '—'}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setBreathing((v) => !v)
              onPlayCue('pop')
            }}
            className="mt-4 inline-flex h-9 w-full items-center justify-center gap-2 rounded-[10px] bg-[var(--accent)] text-[12.5px] font-medium text-[var(--accent-ink)] active:scale-95 transition-transform cursor-pointer"
          >
            {breathing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            {breathing ? copy('Duraklat', 'Pause') : copy('Nefes Egzersizini Başlat', 'Start Breathing')}
          </button>
        </div>

        {/* Live Procedural Sound Mixer */}
        <div className="flex flex-col justify-between rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface-subtle)] p-5">
          <div>
            <div className="mb-4 flex items-center justify-between gap-2">
              <span className="text-[12px] font-semibold text-[var(--ink)]">
                {copy('Ortam Ses Mikseri', 'Ambient Mixer')}
              </span>
              <button
                type="button"
                onClick={() => {
                  onTogglePlay()
                  onPlayCue('toggle', true)
                }}
                className={`inline-flex h-8 items-center gap-1.5 rounded-full px-3.5 text-[11.5px] font-medium transition-all cursor-pointer ${
                  playing
                    ? 'bg-[var(--accent)] text-[var(--accent-ink)] shadow-sm'
                    : 'border border-[var(--border-strong)] bg-[var(--surface)] text-[var(--ink)]'
                }`}
              >
                {playing ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                {playing ? copy('Çalıyor', 'Playing') : copy('Sesi Aç', 'Play Mix')}
              </button>
            </div>

            <div className="space-y-4">
              {channels.map((ch) => {
                const Icon = ch.icon
                const val = levels[ch.key]
                return (
                  <div key={ch.key} className="space-y-1.5">
                    <div className="flex items-center justify-between text-[12px]">
                      <span className="inline-flex items-center gap-2 text-[var(--ink-secondary)]">
                        <Icon className="h-3.5 w-3.5" style={{ color: val > 0 && playing ? 'var(--accent)' : undefined }} />
                        <span>{ch.label[lang]}</span>
                      </span>
                      <span className="font-mono-tech text-[11px] text-[var(--ink)]">{val}%</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={val}
                      onChange={(e) =>
                        onChangeLevels({ ...levels, [ch.key]: Number(e.target.value) })
                      }
                      className="mac-slider"
                    />
                  </div>
                )
              })}
            </div>
          </div>

          {/* Preset Mixes */}
          <div className="mt-5 border-t border-[var(--border)] pt-4">
            <div className="mb-2 text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[var(--ink-faint)]">
              {copy('Hazır Karışımlar', 'Quick Mixes')}
            </div>
            <div className="grid grid-cols-2 gap-2">
              {SOUND_MIX_PRESETS.map((preset) => (
                <motion.button
                  key={preset.label.en}
                  type="button"
                  whileTap={{ scale: 0.96 }}
                  transition={SPRING_SNAPPY}
                  onClick={() => {
                    onChangeLevels(preset.levels)
                    if (!playing) onTogglePlay()
                    onPlayCue('pop', true)
                  }}
                  className="rounded-[9px] border border-[var(--border)] bg-[var(--surface)] px-2.5 py-2 text-left text-[11.5px] font-medium text-[var(--ink-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--ink)] cursor-pointer"
                >
                  {preset.label[lang]}
                </motion.button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
