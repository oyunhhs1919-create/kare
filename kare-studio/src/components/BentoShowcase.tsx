import { AnimatePresence, motion } from 'framer-motion'
import {
  Check,
  Keyboard,
  Layers,
  MousePointer2,
  Quote,
  RefreshCw,
  Volume2,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { ACCENT_OPTIONS, CALM_QUOTES } from '../data/content'
import { EASE_OUT_EXPO, fadeUpInView } from '../lib/motion'
import type { SoundCue } from '../lib/sound'
import type { Accent, CursorStyle, Preferences } from '../types'
import { SpotlightCard } from './SpotlightCard'

interface BentoShowcaseProps {
  prefs: Preferences
  onUpdatePrefs: (patch: Partial<Preferences>) => void
  onPlayCue: (cue: SoundCue, force?: boolean) => void
  onOpenPalette: () => void
  onToggleTheme: () => void
}

export function BentoShowcase({
  prefs,
  onUpdatePrefs,
  onPlayCue,
  onOpenPalette,
  onToggleTheme,
}: BentoShowcaseProps) {
  const { lang } = prefs
  const copy = (tr: string, en: string) => (lang === 'tr' ? tr : en)

  const [tilt, setTilt] = useState({ rx: 8, ry: -10, px: 50, py: 50 })
  const [quoteIdx, setQuoteIdx] = useState(0)
  const [waveTick, setWaveTick] = useState(0)
  const [lastCue, setLastCue] = useState<SoundCue | null>(null)
  const [pressedKey, setPressedKey] = useState<string | null>(null)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const k = e.key === ' ' ? 'Space' : e.key.toUpperCase()
      if (['K', 'T', 'N', 'M', 'SPACE'].includes(k)) {
        setPressedKey(k === 'SPACE' ? 'Space' : k)
        window.setTimeout(() => setPressedKey(null), 220)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const triggerCue = (cue: SoundCue) => {
    onPlayCue(cue, true)
    setLastCue(cue)
    setWaveTick((t) => t + 1)
  }

  const cursorChoices: Array<{ id: CursorStyle; label: string }> = [
    { id: 'arrow', label: copy('Siyah Ok', 'Arrow') },
    { id: 'dot', label: copy('Nokta', 'Dot') },
    { id: 'ring', label: copy('Halka', 'Ring') },
    { id: 'native', label: copy('Sistem', 'System') },
  ]

  const quote = CALM_QUOTES[quoteIdx % CALM_QUOTES.length]

  return (
    <section id="details" className="relative mx-auto max-w-[1160px] px-4 py-24 sm:px-6">
      <motion.div {...fadeUpInView()} className="mb-12 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="mb-3 inline-flex items-center gap-2 font-mono-tech text-[11px] uppercase tracking-[0.12em] text-[var(--ink-muted)]">
            <span className="h-px w-6 bg-[var(--border-strong)]" />
            {copy('Küçük Keyifler', 'Small Delights')}
          </div>
          <h2 className="text-[clamp(1.9rem,3.6vw,2.75rem)] font-semibold leading-[1.08] tracking-[-0.035em] text-[var(--ink)]">
            {copy('Sakin ama', 'Quiet yet')}{' '}
            <span className="font-serif-editorial font-normal italic text-[var(--ink-secondary)]">
              {copy('dopdolu detaylar.', 'deeply crafted.')}
            </span>
          </h2>
        </div>
        <p className="max-w-sm text-[14px] leading-relaxed text-[var(--ink-secondary)]">
          {copy(
            'Aşağıdaki her kart canlı: imleci değiştir, sakin bir söz çevir, sesleri dene, cam derinliğiyle oyna.',
            'Every card below is live: switch your pointer, shuffle a calm note, tap sounds, or tilt the frosted glass.'
          )}
        </p>
      </motion.div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-6">
        {/* 1. 3D Vibrancy Stack */}
        <motion.div {...fadeUpInView(0.04)} className="md:col-span-4">
          <SpotlightCard className="mac-card flex h-full min-h-[290px] flex-col justify-between p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="inline-flex items-center gap-1.5 text-[11.5px] font-medium text-[var(--ink-muted)]">
                  <Layers className="h-3.5 w-3.5" />
                  {copy('Derinlik & Cam Hissi', 'Frosted Depth')}
                </div>
                <h3 className="mt-1.5 text-[18px] font-semibold tracking-[-0.02em] text-[var(--ink)]">
                  {copy('Fareyi gezdir, katmanları hisset', 'Move your cursor to tilt the layers')}
                </h3>
              </div>
            </div>

            <div
              className="relative mt-4 flex h-[185px] items-center justify-center rounded-[12px] border border-[var(--border)] bg-[var(--surface-subtle)] bg-hairline-grid"
              style={{ perspective: '900px' }}
              onMouseMove={(e) => {
                const r = e.currentTarget.getBoundingClientRect()
                const nx = (e.clientX - r.left) / r.width - 0.5
                const ny = (e.clientY - r.top) / r.height - 0.5
                setTilt({ rx: -ny * 20, ry: nx * 24, px: (nx + 0.5) * 100, py: (ny + 0.5) * 100 })
              }}
              onMouseLeave={() => setTilt({ rx: 8, ry: -10, px: 50, py: 50 })}
            >
              <div
                aria-hidden
                className="pointer-events-none h-28 w-28 rounded-full blur-2xl transition-all duration-300"
                style={{
                  position: 'absolute',
                  left: `calc(${tilt.px}% - 56px)`,
                  top: `calc(${tilt.py}% - 56px)`,
                  background: 'var(--accent)',
                  opacity: 0.25,
                }}
              />
              <motion.div
                animate={{ rotateX: tilt.rx, rotateY: tilt.ry }}
                transition={{ type: 'spring', stiffness: 220, damping: 24 }}
                style={{ transformStyle: 'preserve-3d' }}
                className="relative h-28 w-52 sm:w-64"
              >
                <div className="absolute inset-0 rounded-[14px] border border-[var(--border-strong)] bg-[var(--surface)] shadow-md" style={{ transform: 'translateZ(-22px)' }} />
                <div className="absolute inset-0 rounded-[14px] glass-panel" style={{ transform: 'translateZ(8px)' }} />
                <div className="absolute inset-x-4 top-4 bottom-4 rounded-[12px] glass-strong p-3" style={{ transform: 'translateZ(36px)' }}>
                  <div className="flex gap-1">
                    <span className="h-2 w-2 rounded-full bg-[#ff5f57]" />
                    <span className="h-2 w-2 rounded-full bg-[#febc2e]" />
                    <span className="h-2 w-2 rounded-full bg-[#28c840]" />
                  </div>
                  <div className="mt-3 h-2 w-2/3 rounded-full bg-[var(--ink)]/15" />
                  <div className="mt-2 h-2 w-1/2 rounded-full bg-[var(--accent)]/45" />
                </div>
              </motion.div>
            </div>
          </SpotlightCard>
        </motion.div>

        {/* 2. Calm Quote Shuffler */}
        <motion.div {...fadeUpInView(0.08)} className="md:col-span-2">
          <SpotlightCard className="mac-card flex h-full min-h-[290px] flex-col justify-between p-6">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-[11.5px] font-medium text-[var(--ink-muted)]">
                <Quote className="h-3.5 w-3.5" />
                {copy('Günün Sözü', 'Calm Note')}
              </span>
              <button
                type="button"
                aria-label="Shuffle quote"
                onClick={() => {
                  setQuoteIdx((i) => i + 1)
                  onPlayCue('flip', true)
                }}
                className="flex h-7 w-7 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--ink-secondary)] hover:text-[var(--ink)] cursor-pointer"
              >
                <RefreshCw className="h-3 w-3" />
              </button>
            </div>

            <AnimatePresence mode="wait">
              <motion.blockquote
                key={quoteIdx}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3, ease: EASE_OUT_EXPO }}
                className="my-5 font-serif-editorial text-[20px] leading-[1.4] italic text-[var(--ink)]"
              >
                “{quote.text[lang]}”
              </motion.blockquote>
            </AnimatePresence>

            <div className="text-[11.5px] text-[var(--ink-muted)]">— {quote.author}</div>
          </SpotlightCard>
        </motion.div>

        {/* 3. Custom Black Pointer Picker */}
        <motion.div {...fadeUpInView(0.1)} className="md:col-span-3">
          <SpotlightCard className="mac-card flex h-full min-h-[236px] flex-col justify-between p-6">
            <div>
              <div className="inline-flex items-center gap-1.5 text-[11.5px] font-medium text-[var(--ink-muted)]">
                <MousePointer2 className="h-3.5 w-3.5" />
                {copy('Özel Siyah Fare İmleci', 'Custom Black Cursor')}
              </div>
              <h3 className="mt-1 text-[16px] font-semibold tracking-[-0.02em] text-[var(--ink)]">
                {copy('Beğendiğin şekli anında seç', 'Try pointer shapes instantly')}
              </h3>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {cursorChoices.map((c) => {
                const active = prefs.cursorStyle === c.id
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      onUpdatePrefs({ cursorStyle: c.id })
                      onPlayCue('tick', true)
                    }}
                    className={`flex flex-col items-center justify-center gap-1.5 rounded-[10px] border py-3 text-[11.5px] font-medium transition-all cursor-pointer ${
                      active
                        ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                        : 'border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)]'
                    }`}
                  >
                    <span className="text-[12px] font-semibold">{c.label}</span>
                  </button>
                )
              })}
            </div>
          </SpotlightCard>
        </motion.div>

        {/* 4. Tactile Sound Pad */}
        <motion.div {...fadeUpInView(0.12)} className="md:col-span-3">
          <SpotlightCard className="mac-card flex h-full min-h-[236px] flex-col justify-between p-6">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="inline-flex items-center gap-1.5 text-[11.5px] font-medium text-[var(--ink-muted)]">
                  <Volume2 className="h-3.5 w-3.5" />
                  {copy('Yumuşak Tınılar', 'Soft Tactile Sounds')}
                </div>
                <h3 className="mt-1 text-[16px] font-semibold tracking-[-0.02em] text-[var(--ink)]">
                  {copy('Bas ve rahatlatıcı sesi dinle', 'Tap to hear calm cues')}
                </h3>
              </div>
              <div className="flex h-7 items-center gap-[3px]">
                {[0.45, 0.9, 0.6, 1, 0.5, 0.75, 0.4].map((h, i) => (
                  <motion.span
                    key={`${waveTick}-${i}`}
                    initial={{ scaleY: 0.25 }}
                    animate={lastCue ? { scaleY: [0.25, h, 0.25] } : { scaleY: 0.22 }}
                    transition={{ duration: 0.42, delay: i * 0.03, ease: EASE_OUT_EXPO }}
                    className="h-6 w-[3px] origin-center rounded-full"
                    style={{ background: lastCue ? 'var(--accent)' : 'var(--border-strong)' }}
                  />
                ))}
              </div>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {([
                { cue: 'bubble', label: copy('Baloncuk', 'Bubble') },
                { cue: 'pop', label: copy('Yumuşak', 'Pop') },
                { cue: 'success', label: copy('Onay', 'Done') },
                { cue: 'chime', label: copy('Çan', 'Chime') },
              ] as const).map((item) => (
                <button
                  key={item.cue}
                  type="button"
                  onClick={() => triggerCue(item.cue)}
                  className="rounded-[10px] border border-[var(--border)] bg-[var(--surface-subtle)] py-3 text-[12px] font-medium text-[var(--ink)] transition-all hover:border-[var(--border-strong)] hover:bg-[var(--surface-hover)] active:scale-95 cursor-pointer"
                >
                  {item.label}
                </button>
              ))}
            </div>
          </SpotlightCard>
        </motion.div>

        {/* 5. Accent Mood Swatches */}
        <motion.div {...fadeUpInView(0.14)} className="md:col-span-3">
          <SpotlightCard className="mac-card flex h-full min-h-[190px] flex-col justify-between p-6">
            <div>
              <div className="text-[11.5px] font-medium text-[var(--ink-muted)]">
                {copy('Atmosfer Rengi', 'Mood Palette')}
              </div>
              <h3 className="mt-1 text-[16px] font-semibold tracking-[-0.02em] text-[var(--ink)]">
                {copy('Odanın rengini tek tıkla değiştir', 'Shift the whole sanctuary hue')}
              </h3>
            </div>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              {ACCENT_OPTIONS.map((opt) => {
                const active = opt.id === prefs.accent
                const swatch = prefs.theme === 'light' ? opt.swatchLight : opt.swatchDark
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-label={opt.label[lang]}
                    onClick={() => {
                      onUpdatePrefs({ accent: opt.id as Accent })
                      onPlayCue('tick', true)
                    }}
                    className="flex h-8 w-8 items-center justify-center rounded-full transition-transform hover:scale-110 cursor-pointer"
                    style={{
                      background: swatch,
                      boxShadow: active ? `0 0 0 2px var(--surface), 0 0 0 4px ${swatch}` : undefined,
                    }}
                  >
                    {active && (
                      <Check
                        className="h-3.5 w-3.5"
                        style={{ color: prefs.theme === 'dark' && opt.id === 'graphite' ? '#09090b' : '#ffffff' }}
                      />
                    )}
                  </button>
                )
              })}
            </div>
          </SpotlightCard>
        </motion.div>

        {/* 6. Live Keycap Visualizer */}
        <motion.div {...fadeUpInView(0.16)} className="md:col-span-3">
          <SpotlightCard className="mac-card flex h-full min-h-[190px] flex-col justify-between p-6">
            <div>
              <div className="inline-flex items-center gap-1.5 text-[11.5px] font-medium text-[var(--ink-muted)]">
                <Keyboard className="h-3.5 w-3.5" />
                {copy('Kısayollar', 'Shortcuts')}
              </div>
              <h3 className="mt-1 text-[16px] font-semibold tracking-[-0.02em] text-[var(--ink)]">
                {copy('Klavyeden bas ya da tıkla', 'Tap keys or use your keyboard')}
              </h3>
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onOpenPalette()
                  onPlayCue('pop', true)
                }}
                className={`keycap inline-flex h-10 items-center gap-1 px-3 text-[12px] font-medium cursor-pointer ${
                  pressedKey === 'K' ? 'keycap-active' : ''
                }`}
              >
                ⌘ K
              </button>
              <button
                type="button"
                onClick={() => {
                  onToggleTheme()
                  onPlayCue('toggle', true)
                }}
                className={`keycap inline-flex h-10 items-center px-3 text-[12px] font-medium cursor-pointer ${
                  pressedKey === 'T' ? 'keycap-active' : ''
                }`}
              >
                T
              </button>
              <button
                type="button"
                onClick={() => {
                  onUpdatePrefs({ soundEnabled: !prefs.soundEnabled })
                  onPlayCue('tick', true)
                }}
                className={`keycap inline-flex h-10 items-center px-3 text-[12px] font-medium cursor-pointer ${
                  pressedKey === 'M' ? 'keycap-active' : ''
                }`}
              >
                M
              </button>
              <span className={`keycap inline-flex h-10 items-center px-4 text-[11.5px] font-medium ${pressedKey === 'Space' ? 'keycap-active' : ''}`}>
                Space
              </span>
            </div>
          </SpotlightCard>
        </motion.div>
      </div>
    </section>
  )
}
