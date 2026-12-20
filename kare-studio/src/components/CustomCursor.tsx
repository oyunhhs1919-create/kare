import { AnimatePresence, motion, useMotionValue, useSpring } from 'framer-motion'
import { useEffect, useState } from 'react'
import type { CursorStyle, Theme } from '../types'

interface CustomCursorProps {
  style: CursorStyle
  large: boolean
  theme: Theme
}

interface Ripple {
  id: number
  x: number
  y: number
}

export function CustomCursor({ style, large, theme }: CustomCursorProps) {
  const [supported, setSupported] = useState(false)
  const [visible, setVisible] = useState(false)
  const [hoverKind, setHoverKind] = useState<'default' | 'interactive' | 'text'>('default')
  const [pressed, setPressed] = useState(false)
  const [ripples, setRipples] = useState<Ripple[]>([])

  // Instant 1:1 raw coordinates for zero-lag sculptural black pointer
  const rawX = useMotionValue(-120)
  const rawY = useMotionValue(-120)

  // Silky spring-lagged halo ring trailing smoothly behind the tip
  const ringX = useSpring(rawX, { stiffness: 360, damping: 32, mass: 0.55 })
  const ringY = useSpring(rawY, { stiffness: 360, damping: 32, mass: 0.55 })

  useEffect(() => {
    const mq = window.matchMedia('(pointer: fine) and (hover: hover)')
    const check = () => setSupported(mq.matches)
    check()
    mq.addEventListener?.('change', check)
    return () => mq.removeEventListener?.('change', check)
  }, [])

  const enabled = supported && style !== 'native'

  useEffect(() => {
    document.documentElement.classList.toggle('has-custom-cursor', enabled)
    return () => {
      document.documentElement.classList.remove('has-custom-cursor')
    }
  }, [enabled])

  useEffect(() => {
    if (!enabled) return

    const classifyTarget = (el: EventTarget | null): 'default' | 'interactive' | 'text' => {
      if (!(el instanceof Element)) return 'default'
      if (el.closest('input[type="text"], input:not([type]), textarea, [contenteditable="true"]')) {
        return 'text'
      }
      if (el.closest('button, a, [role="button"], [role="switch"], input[type="range"], label, canvas, [data-cursor="interactive"]')) {
        return 'interactive'
      }
      return 'default'
    }

    const onMove = (e: MouseEvent) => {
      rawX.set(e.clientX)
      rawY.set(e.clientY)
      if (!visible) setVisible(true)
      setHoverKind(classifyTarget(e.target))
    }

    const onDown = (e: MouseEvent) => {
      setPressed(true)
      const id = Date.now() + Math.random()
      setRipples((prev) => [...prev.slice(-3), { id, x: e.clientX, y: e.clientY }])
      window.setTimeout(() => {
        setRipples((prev) => prev.filter((r) => r.id !== id))
      }, 480)
    }

    const onUp = () => setPressed(false)
    const onLeave = () => setVisible(false)
    const onEnter = () => setVisible(true)

    window.addEventListener('mousemove', onMove, { passive: true })
    window.addEventListener('mousedown', onDown)
    window.addEventListener('mouseup', onUp)
    document.addEventListener('mouseleave', onLeave)
    document.addEventListener('mouseenter', onEnter)

    return () => {
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mousedown', onDown)
      window.removeEventListener('mouseup', onUp)
      document.removeEventListener('mouseleave', onLeave)
      document.removeEventListener('mouseenter', onEnter)
    }
  }, [enabled, rawX, rawY, visible])

  if (!enabled) return null

  const scaleMult = large ? 1.24 : 1
  const strokeColor = theme === 'dark' ? 'rgba(255,255,255,0.92)' : 'rgba(255,255,255,0.88)'
  const ringBorder =
    hoverKind === 'interactive'
      ? theme === 'dark'
        ? 'rgba(255,255,255,0.42)'
        : 'rgba(17,17,19,0.28)'
      : theme === 'dark'
        ? 'rgba(255,255,255,0.18)'
        : 'rgba(17,17,19,0.12)'

  const ringSize =
    hoverKind === 'interactive' ? 42 * scaleMult : hoverKind === 'text' ? 22 * scaleMult : 28 * scaleMult

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[9999] overflow-hidden">
      {/* Subtle Click Ripples */}
      <AnimatePresence>
        {ripples.map((r) => (
          <motion.span
            key={r.id}
            initial={{ opacity: 0.45, scale: 0.3 }}
            animate={{ opacity: 0, scale: 2.3 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            style={{
              left: r.x - 14,
              top: r.y - 14,
              width: 28,
              height: 28,
              borderColor: theme === 'dark' ? 'rgba(255,255,255,0.55)' : 'rgba(17,17,19,0.38)',
            }}
            className="fixed rounded-full border"
          />
        ))}
      </AnimatePresence>

      {/* Smooth Trailing Halo Ring (single crisp hairline, no double border!) */}
      {(style === 'arrow' || style === 'ring') && (
        <motion.div
          style={{
            x: ringX,
            y: ringY,
            translateX: '-50%',
            translateY: '-50%',
            border: `1.25px solid ${ringBorder}`,
          }}
          animate={{
            width: ringSize,
            height: ringSize,
            opacity: visible ? (style === 'ring' ? 1 : hoverKind === 'interactive' ? 0.9 : 0.42) : 0,
            scale: pressed ? 0.8 : 1,
            backgroundColor:
              hoverKind === 'interactive'
                ? theme === 'dark'
                  ? 'rgba(255,255,255,0.08)'
                  : 'rgba(17,17,19,0.06)'
                : 'rgba(0,0,0,0)',
          }}
          transition={{ type: 'spring', stiffness: 420, damping: 28 }}
          className="fixed left-0 top-0 rounded-full"
        />
      )}

      {/* Primary Sculptural Matte-Black Pointer (instant 1:1 tracking) */}
      <motion.div
        style={{ x: rawX, y: rawY }}
        animate={{
          opacity: visible ? 1 : 0,
          scale: (pressed ? 0.84 : hoverKind === 'interactive' ? 1.08 : 1) * scaleMult,
        }}
        transition={{ type: 'spring', stiffness: 620, damping: 32 }}
        className="fixed left-0 top-0"
      >
        {style === 'arrow' ? (
          hoverKind === 'text' ? (
            /* Sculpted Matte-Black I-beam Caret */
            <div className="-translate-x-1/2 -translate-y-1/2 flex flex-col items-center">
              <span
                className="h-[2.5px] w-[10px] rounded-full bg-[#0c0c0e]"
                style={{ boxShadow: `0 0 0 0.8px ${strokeColor}, 0 2px 6px rgba(0,0,0,0.28)` }}
              />
              <span
                className="h-[18px] w-[2.5px] bg-[#0c0c0e]"
                style={{ boxShadow: `0 0 0 0.8px ${strokeColor}` }}
              />
              <span
                className="h-[2.5px] w-[10px] rounded-full bg-[#0c0c0e]"
                style={{ boxShadow: `0 0 0 0.8px ${strokeColor}, 0 2px 6px rgba(0,0,0,0.28)` }}
              />
            </div>
          ) : (
            /* Iconic Sculptural Curved Matte-Black Arrowhead */
            <svg
              width="28"
              height="30"
              viewBox="0 0 28 30"
              fill="none"
              className="-ml-[2px] -mt-[2px]"
              style={{
                filter:
                  theme === 'dark'
                    ? 'drop-shadow(0 3px 10px rgba(0,0,0,0.65))'
                    : 'drop-shadow(0 3px 8px rgba(0,0,0,0.28))',
                transform: pressed ? 'rotate(-5deg)' : hoverKind === 'interactive' ? 'rotate(2deg)' : 'rotate(0deg)',
                transformOrigin: '2px 2px',
                transition: 'transform 140ms cubic-bezier(0.22, 1, 0.36, 1)',
              }}
            >
              <path
                d="M3.2 2.4C2.45 1.85 1.4 2.45 1.55 3.4L4.8 24.4C4.96 25.42 6.22 25.84 6.95 25.1L12.1 19.8C12.38 19.52 12.76 19.35 13.16 19.33L20.5 18.92C21.56 18.86 22.02 17.56 21.2 16.88L3.2 2.4Z"
                fill="#0a0a0c"
                stroke={strokeColor}
                strokeWidth="1.45"
                strokeLinejoin="round"
              />
              {/* Subtle specular crest */}
              <path
                d="M4.2 5.4L6.4 19.5"
                stroke="rgba(255,255,255,0.24)"
                strokeWidth="0.9"
                strokeLinecap="round"
              />
            </svg>
          )
        ) : style === 'dot' ? (
          <div
            className="-translate-x-1/2 -translate-y-1/2 rounded-full bg-[#0a0a0c] transition-all duration-150"
            style={{
              width: hoverKind === 'interactive' ? 20 : hoverKind === 'text' ? 4 : 13,
              height: hoverKind === 'interactive' ? 20 : hoverKind === 'text' ? 22 : 13,
              boxShadow: `0 0 0 1.4px ${strokeColor}, 0 3px 10px rgba(0,0,0,0.32)`,
            }}
          />
        ) : (
          /* Ring + Solid Obsidian Core */
          <div
            className="-translate-x-1/2 -translate-y-1/2 rounded-full bg-[#0a0a0c]"
            style={{
              width: hoverKind === 'text' ? 3 : 8,
              height: hoverKind === 'text' ? 20 : 8,
              boxShadow: `0 0 0 1.2px ${strokeColor}, 0 2px 6px rgba(0,0,0,0.26)`,
            }}
          />
        )}
      </motion.div>
    </div>
  )
}
