import type { Transition } from 'framer-motion'

// Carefully tuned Apple-inspired easing & spring physics curves
export const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1]
export const EASE_APPLE: [number, number, number, number] = [0.22, 1, 0.36, 1]

export const SPRING_SNAPPY: Transition = {
  type: 'spring',
  stiffness: 420,
  damping: 32,
  mass: 0.75,
}

export const SPRING_GENTLE: Transition = {
  type: 'spring',
  stiffness: 260,
  damping: 28,
  mass: 0.9,
}

export const SPRING_BOUNCY: Transition = {
  type: 'spring',
  stiffness: 380,
  damping: 22,
  mass: 0.7,
}

export const REVEAL_VIEWPORT = {
  once: true,
  amount: 'some' as const,
}

export const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 18, filter: 'blur(4px)' },
  animate: { opacity: 1, y: 0, filter: 'blur(0px)' },
  transition: { duration: 0.65, delay, ease: EASE_OUT_EXPO },
})

export const fadeUpInView = (delay = 0) => ({
  initial: { opacity: 0, y: 22 },
  whileInView: { opacity: 1, y: 0 },
  viewport: REVEAL_VIEWPORT,
  transition: { duration: 0.68, delay, ease: EASE_OUT_EXPO },
})
