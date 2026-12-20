import { AnimatePresence, motion } from 'framer-motion'
import {
  Circle,
  Diamond,
  Droplets,
  Heart,
  Hexagon,
  Moon,
  RotateCcw,
  Sparkles,
  Star,
  Sun,
  Triangle,
} from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { EASE_OUT_EXPO, SPRING_SNAPPY } from '../../lib/motion'
import { playPentatonicNote, type SoundCue } from '../../lib/sound'
import type { Lang } from '../../types'

interface RelaxArcadeViewProps {
  lang: Lang
  onPlayCue: (cue: SoundCue, force?: boolean) => void
  onToast: (title: string, desc?: string) => void
}

type ArcadeTab = 'bubbles' | 'ripples' | 'memory'

const MEMORY_ICONS = [Circle, Diamond, Heart, Hexagon, Moon, Star, Sun, Triangle]

interface MemCard {
  uid: number
  pairId: number
  flipped: boolean
  matched: boolean
}

function buildDeck(): MemCard[] {
  const base = MEMORY_ICONS.flatMap((_, idx) => [
    { pairId: idx },
    { pairId: idx },
  ])
  for (let i = base.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[base[i], base[j]] = [base[j], base[i]]
  }
  return base.map((b, uid) => ({ uid, pairId: b.pairId, flipped: false, matched: false }))
}

interface WaterRipple {
  id: number
  x: number
  y: number
  hue: string
}

export function RelaxArcadeView({ lang, onPlayCue, onToast }: RelaxArcadeViewProps) {
  const copy = (tr: string, en: string) => (lang === 'tr' ? tr : en)

  const [tab, setTab] = useState<ArcadeTab>('bubbles')

  // Bubble Wrap state (48 tactile bubbles)
  const [bubbles, setBubbles] = useState<boolean[]>(() => Array(48).fill(false))
  const [totalPopped, setTotalPopped] = useState(0)
  const draggingBubble = useRef(false)

  // Water Ripples state
  const [ripples, setRipples] = useState<WaterRipple[]>([])
  const [rippleCount, setRippleCount] = useState(0)
  const pondDown = useRef(false)
  const lastDragNote = useRef(0)

  // Memory Match state
  const [deck, setDeck] = useState<MemCard[]>(buildDeck)
  const [picked, setPicked] = useState<number[]>([])
  const [moves, setMoves] = useState(0)
  const [locked, setLocked] = useState(false)
  const [bestMoves, setBestMoves] = useState<number | null>(() => {
    try {
      const v = localStorage.getItem('kare-memory-best')
      return v ? Number(v) : null
    } catch {
      return null
    }
  })

  const popBubble = (idx: number) => {
    setBubbles((prev) => {
      if (prev[idx]) return prev
      const next = [...prev]
      next[idx] = true
      return next
    })
    setTotalPopped((c) => c + 1)
    onPlayCue('bubble', true)
  }

  const poppedNow = bubbles.filter(Boolean).length

  const resetBubbles = () => {
    setBubbles(Array(48).fill(false))
    onPlayCue('pop', true)
  }

  useEffect(() => {
    if (poppedNow === 48) {
      onPlayCue('success', true)
      onToast(copy('Hepsi patladı!', 'All popped!'), copy('Tertemiz oldu — yeni sayfa açabilirsin.', 'Satisfying — tap refresh for a fresh sheet.'))
    }
  }, [poppedNow, onPlayCue, onToast, lang])

  const spawnRipple = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    const x = e.clientX - r.left
    const y = e.clientY - r.top
    const normY = Math.max(0, Math.min(1, y / r.height))
    const palette = ['var(--accent)', '#0ea5e9', '#10b981', '#8b5cf6', '#f59e0b']
    const id = Date.now() + Math.random()
    setRipples((prev) => [...prev.slice(-14), { id, x, y, hue: palette[Math.floor(Math.random() * palette.length)] }])
    setRippleCount((c) => c + 1)
    playPentatonicNote(normY, true)
    window.setTimeout(() => {
      setRipples((prev) => prev.filter((item) => item.id !== id))
    }, 1500)
  }

  const flipCard = (uid: number) => {
    if (locked) return
    const target = deck.find((c) => c.uid === uid)
    if (!target || target.flipped || target.matched) return

    onPlayCue('flip', true)
    const nextDeck = deck.map((c) => (c.uid === uid ? { ...c, flipped: true } : c))
    const nextPicked = [...picked, uid]
    setDeck(nextDeck)
    setPicked(nextPicked)

    if (nextPicked.length === 2) {
      setMoves((m) => m + 1)
      const [aId, bId] = nextPicked
      const a = nextDeck.find((c) => c.uid === aId)!
      const b = nextDeck.find((c) => c.uid === bId)!
      if (a.pairId === b.pairId) {
        onPlayCue('success', true)
        const matchedDeck = nextDeck.map((c) =>
          c.pairId === a.pairId ? { ...c, matched: true } : c
        )
        setDeck(matchedDeck)
        setPicked([])
        if (matchedDeck.every((c) => c.matched)) {
          const finalMoves = moves + 1
          if (bestMoves === null || finalMoves < bestMoves) {
            setBestMoves(finalMoves)
            try {
              localStorage.setItem('kare-memory-best', String(finalMoves))
            } catch {
              // ignore
            }
          }
          onPlayCue('chime', true)
          onToast(copy('Harika odak!', 'Nicely matched!'), copy(`${finalMoves} hamlede tamamladın.`, `Cleared in ${finalMoves} moves.`))
        }
      } else {
        setLocked(true)
        window.setTimeout(() => {
          setDeck((curr) =>
            curr.map((c) => (c.uid === aId || c.uid === bId ? { ...c, flipped: false } : c))
          )
          setPicked([])
          setLocked(false)
        }, 620)
      }
    }
  }

  const resetMemory = () => {
    setDeck(buildDeck())
    setPicked([])
    setMoves(0)
    setLocked(false)
    onPlayCue('pop', true)
  }

  return (
    <div className="space-y-5 p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-[18px] font-semibold tracking-[-0.02em] text-[var(--ink)]">
            {copy('Kafa Dağıtma & Rahatlama', 'Unwind & Play')}
          </h3>
          <p className="text-[12.5px] text-[var(--ink-muted)]">
            {copy('Zaman sınırı yok, skor baskısı yok — sadece sakin keyif', 'No timers, no pressure — just quiet tactile calm')}
          </p>
        </div>

        <div className="relative inline-flex rounded-[10px] border border-[var(--border)] bg-[var(--surface-subtle)] p-1">
          {([
            { id: 'bubbles', tr: 'Baloncuk', en: 'Bubbles' },
            { id: 'ripples', tr: 'Su Dalgaları', en: 'Ripples' },
            { id: 'memory', tr: 'Hafıza', en: 'Memory' },
          ] as const).map((t) => {
            const active = tab === t.id
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  setTab(t.id)
                  onPlayCue('tick')
                }}
                className={`relative z-10 rounded-[7px] px-3 py-1 text-[11.5px] font-medium transition-colors cursor-pointer ${
                  active ? 'text-[var(--ink)]' : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="relax-tab-pill"
                    transition={SPRING_SNAPPY}
                    className="absolute inset-0 -z-10 rounded-[7px] bg-[var(--surface)] shadow-sm ring-1 ring-[var(--border)]"
                  />
                )}
                {copy(t.tr, t.en)}
              </button>
            )
          })}
        </div>
      </div>

      <AnimatePresence mode="wait">
        {tab === 'bubbles' && (
          <motion.div
            key="arc-bubbles"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.24, ease: EASE_OUT_EXPO }}
            className="rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface-subtle)] p-5"
            onPointerUp={() => {
              draggingBubble.current = false
            }}
            onPointerLeave={() => {
              draggingBubble.current = false
            }}
          >
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-3 text-[12px] text-[var(--ink-secondary)]">
                <span>
                  <strong className="font-mono-tech text-[var(--ink)]">{poppedNow}</strong> / 48 {copy('patlatıldı', 'popped')}
                </span>
                <span className="text-[var(--border-strong)]">·</span>
                <span className="font-mono-tech text-[11px] text-[var(--ink-muted)]">
                  {copy('toplam', 'total')}: {totalPopped}
                </span>
              </div>
              <button
                type="button"
                onClick={resetBubbles}
                className="inline-flex h-7 items-center gap-1.5 rounded-[8px] border border-[var(--border)] bg-[var(--surface)] px-2.5 text-[11.5px] font-medium text-[var(--ink)] hover:border-[var(--border-strong)] cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" />
                {copy('Yenile', 'Fresh Sheet')}
              </button>
            </div>

            <div className="grid grid-cols-6 gap-2.5 select-none sm:grid-cols-8 sm:gap-3">
              {bubbles.map((popped, i) => (
                <motion.button
                  key={i}
                  type="button"
                  aria-label="bubble"
                  animate={{
                    scale: popped ? 0.86 : 1,
                    opacity: popped ? 0.42 : 1,
                  }}
                  whileTap={{ scale: 0.78 }}
                  transition={SPRING_SNAPPY}
                  onPointerDown={() => {
                    draggingBubble.current = true
                    if (!popped) popBubble(i)
                  }}
                  onPointerEnter={() => {
                    if (draggingBubble.current && !popped) popBubble(i)
                  }}
                  className="aspect-square rounded-full transition-shadow cursor-pointer"
                  style={
                    popped
                      ? {
                          background: 'var(--surface-active)',
                          boxShadow: 'inset 0 2px 5px rgba(0,0,0,0.14)',
                        }
                      : {
                          background: 'radial-gradient(circle at 32% 28%, rgba(255,255,255,0.92), var(--accent-soft) 58%, var(--surface-active) 100%)',
                          border: '1px solid var(--border-strong)',
                          boxShadow: '0 3px 8px -2px rgba(0,0,0,0.12), inset 0 2px 3px rgba(255,255,255,0.75)',
                        }
                  }
                />
              ))}
            </div>
            <p className="mt-4 text-center text-[11px] text-[var(--ink-faint)]">
              {copy('Tek tek tıkla ya da basılı tutup üzerinde sürükle', 'Click individually or press and drag across to pop')}
            </p>
          </motion.div>
        )}

        {tab === 'ripples' && (
          <motion.div
            key="arc-ripples"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.24, ease: EASE_OUT_EXPO }}
            className="space-y-3"
          >
            <div
              onPointerDown={(e) => {
                pondDown.current = true
                spawnRipple(e)
              }}
              onPointerUp={() => {
                pondDown.current = false
              }}
              onPointerLeave={() => {
                pondDown.current = false
              }}
              onPointerMove={(e) => {
                if (!pondDown.current) return
                const now = performance.now()
                if (now - lastDragNote.current > 150) {
                  lastDragNote.current = now
                  spawnRipple(e)
                }
              }}
              className="relative flex h-[320px] w-full select-none flex-col items-center justify-center overflow-hidden rounded-[var(--radius-card)] border border-[var(--border-strong)] bg-[var(--surface-subtle)] bg-hairline-grid"
            >
              <Droplets className="h-7 w-7 text-[var(--ink-faint)] opacity-45" />
              <p className="mt-2 text-[12.5px] font-medium text-[var(--ink-muted)] pointer-events-none">
                {copy('Herhangi bir yere dokun veya sürükle — sakin notalar çalar', 'Tap or glide anywhere to play calm water chimes')}
              </p>
              <span className="pointer-events-none absolute right-3 top-3 rounded-full border border-[var(--border)] bg-[var(--surface)]/80 px-2.5 py-0.5 font-mono-tech text-[10.5px] text-[var(--ink-muted)]">
                {rippleCount} {copy('dalga', 'ripples')}
              </span>

              <AnimatePresence>
                {ripples.map((r) => (
                  <motion.span
                    key={r.id}
                    initial={{ width: 12, height: 12, opacity: 0.72 }}
                    animate={{ width: 240, height: 240, opacity: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 1.45, ease: [0.16, 1, 0.3, 1] }}
                    style={{
                      left: r.x,
                      top: r.y,
                      transform: 'translate(-50%, -50%)',
                      borderColor: r.hue,
                    }}
                    className="pointer-events-none absolute rounded-full border-2"
                  />
                ))}
              </AnimatePresence>
            </div>
          </motion.div>
        )}

        {tab === 'memory' && (
          <motion.div
            key="arc-memory"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.24, ease: EASE_OUT_EXPO }}
            className="rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface-subtle)] p-5"
          >
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-3 text-[12px] text-[var(--ink-secondary)]">
                <span>
                  {copy('Hamle', 'Moves')}: <strong className="font-mono-tech text-[var(--ink)]">{moves}</strong>
                </span>
                {bestMoves !== null && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[var(--accent-soft)] px-2 py-0.5 font-mono-tech text-[10.5px] text-[var(--accent)]">
                    <Sparkles className="h-2.5 w-2.5" />
                    {copy('En iyi', 'Best')}: {bestMoves}
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={resetMemory}
                className="inline-flex h-7 items-center gap-1.5 rounded-[8px] border border-[var(--border)] bg-[var(--surface)] px-2.5 text-[11.5px] font-medium text-[var(--ink)] hover:border-[var(--border-strong)] cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" />
                {copy('Karıştır', 'Shuffle')}
              </button>
            </div>

            <div className="mx-auto grid max-w-[420px] grid-cols-4 gap-2.5 sm:gap-3">
              {deck.map((card) => {
                const Icon = MEMORY_ICONS[card.pairId]
                const shown = card.flipped || card.matched
                return (
                  <motion.button
                    key={card.uid}
                    type="button"
                    whileTap={{ scale: 0.94 }}
                    onClick={() => flipCard(card.uid)}
                    className={`flex aspect-square items-center justify-center rounded-[12px] border transition-all cursor-pointer ${
                      card.matched
                        ? 'border-emerald-500/40 bg-emerald-500/12 text-emerald-600 dark:text-emerald-400'
                        : shown
                          ? 'border-[var(--accent)] bg-[var(--surface)] text-[var(--accent)] shadow-sm'
                          : 'border-[var(--border-strong)] bg-[var(--surface)]/80 text-transparent hover:bg-[var(--surface-hover)]'
                    }`}
                  >
                    <motion.div
                      initial={false}
                      animate={{ rotateY: shown ? 0 : 180, scale: shown ? 1 : 0.6 }}
                      transition={{ duration: 0.25, ease: EASE_OUT_EXPO }}
                    >
                      {shown ? (
                        <Icon className="h-6 w-6" />
                      ) : (
                        <span className="block h-2 w-2 rounded-full bg-[var(--border-strong)]" />
                      )}
                    </motion.div>
                  </motion.button>
                )
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
