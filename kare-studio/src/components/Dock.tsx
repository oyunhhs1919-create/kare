import { motion, useMotionValue, useSpring, useTransform, type MotionValue } from 'framer-motion'
import {
  CalendarCheck2,
  FolderOpen,
  Gamepad2,
  Moon,
  Search,
  Settings,
  Sun,
  SunMedium,
  Volume2,
  VolumeX,
  Wind,
} from 'lucide-react'
import { useRef, useState } from 'react'
import type { SoundCue } from '../lib/sound'
import type { AppView, Preferences } from '../types'

interface DockProps {
  activeView: AppView
  windowHidden: boolean
  prefs: Preferences
  onSelectView: (view: AppView) => void
  onOpenPalette: () => void
  onToggleTheme: () => void
  onToggleSound: () => void
  onRestoreWindow: () => void
  onPlayCue: (cue: SoundCue) => void
}

function DockIcon({
  mouseX,
  label,
  active,
  accent,
  children,
  onClick,
}: {
  mouseX: MotionValue<number>
  label: string
  active?: boolean
  accent?: boolean
  children: React.ReactNode
  onClick: () => void
}) {
  const ref = useRef<HTMLButtonElement>(null)
  const [hovered, setHovered] = useState(false)

  const distance = useTransform(mouseX, (val) => {
    const bounds = ref.current?.getBoundingClientRect() ?? { x: 0, width: 0 }
    return val - bounds.x - bounds.width / 2
  })

  const sizeSync = useTransform(distance, [-120, 0, 120], [38, 56, 38])
  const size = useSpring(sizeSync, { mass: 0.12, stiffness: 260, damping: 18 })

  return (
    <div className="relative flex flex-col items-center">
      <motion.span
        initial={false}
        animate={{ opacity: hovered ? 1 : 0, y: hovered ? -6 : 0, scale: hovered ? 1 : 0.94 }}
        transition={{ duration: 0.14 }}
        className="pointer-events-none absolute -top-9 whitespace-nowrap rounded-[7px] border border-[var(--border-strong)] bg-[var(--glass-strong)] px-2 py-0.5 text-[11px] font-medium text-[var(--ink)] shadow-sm backdrop-blur-md"
      >
        {label}
      </motion.span>

      <motion.button
        ref={ref}
        type="button"
        aria-label={label}
        style={{ width: size, height: size }}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onClick={onClick}
        whileTap={{ scale: 0.88 }}
        className={`flex items-center justify-center rounded-[12px] border transition-colors cursor-pointer ${
          accent
            ? 'border-transparent bg-[var(--accent)] text-[var(--accent-ink)] shadow-md'
            : active
              ? 'border-[var(--border-strong)] bg-[var(--surface)] text-[var(--accent)] shadow-sm'
              : 'border-[var(--border)] bg-[var(--surface)]/80 text-[var(--ink-secondary)] hover:text-[var(--ink)]'
        }`}
      >
        {children}
      </motion.button>

      <span
        className="mt-1 h-[3.5px] w-[3.5px] rounded-full transition-opacity"
        style={{
          background: active ? 'var(--accent)' : 'var(--ink-muted)',
          opacity: active ? 1 : 0,
        }}
      />
    </div>
  )
}

export function Dock({
  activeView,
  windowHidden,
  prefs,
  onSelectView,
  onOpenPalette,
  onToggleTheme,
  onToggleSound,
  onRestoreWindow,
  onPlayCue,
}: DockProps) {
  const mouseX = useMotionValue(Infinity)
  const { lang } = prefs
  const copy = (tr: string, en: string) => (lang === 'tr' ? tr : en)

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-40 flex justify-center px-3">
      <motion.nav
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7, type: 'spring', stiffness: 260, damping: 26 }}
        onMouseMove={(e) => mouseX.set(e.pageX)}
        onMouseLeave={() => mouseX.set(Infinity)}
        className="pointer-events-auto flex items-end gap-1.5 rounded-[20px] px-2.5 pb-1.5 pt-2 sm:gap-2"
        style={{
          background: 'var(--glass-dock)',
          backdropFilter: 'blur(26px) saturate(185%)',
          WebkitBackdropFilter: 'blur(26px) saturate(185%)',
          border: '1px solid var(--border-strong)',
          boxShadow: 'inset 0 1px 0 var(--border-inner), var(--shadow-pop)',
        }}
      >
        <DockIcon mouseX={mouseX} label={copy('Bugün', 'Today')} active={activeView === 'today' && !windowHidden} onClick={() => { onPlayCue('tick'); onSelectView('today') }}>
          <SunMedium className="h-[46%] w-[46%]" />
        </DockIcon>
        <DockIcon mouseX={mouseX} label={copy('Nefes & Ses', 'Breath')} active={activeView === 'ambient' && !windowHidden} onClick={() => { onPlayCue('tick'); onSelectView('ambient') }}>
          <Wind className="h-[46%] w-[46%]" />
        </DockIcon>
        <DockIcon mouseX={mouseX} label={copy('Notlar', 'Notes')} active={activeView === 'notes' && !windowHidden} onClick={() => { onPlayCue('tick'); onSelectView('notes') }}>
          <FolderOpen className="h-[46%] w-[46%]" />
        </DockIcon>
        <DockIcon mouseX={mouseX} label={copy('Rahatla', 'Unwind')} active={activeView === 'relax' && !windowHidden} onClick={() => { onPlayCue('tick'); onSelectView('relax') }}>
          <Gamepad2 className="h-[46%] w-[46%]" />
        </DockIcon>
        <DockIcon mouseX={mouseX} label={copy('Rutinler', 'Rituals')} active={activeView === 'habits' && !windowHidden} onClick={() => { onPlayCue('tick'); onSelectView('habits') }}>
          <CalendarCheck2 className="h-[46%] w-[46%]" />
        </DockIcon>
        <DockIcon mouseX={mouseX} label={copy('Görünüm', 'Settings')} active={activeView === 'settings' && !windowHidden} onClick={() => { onPlayCue('tick'); onSelectView('settings') }}>
          <Settings className="h-[46%] w-[46%]" />
        </DockIcon>

        <div className="mb-2 h-7 w-px bg-[var(--border-strong)]" />

        <DockIcon mouseX={mouseX} label={copy('Hızlı Ara (⌘K)', 'Search (⌘K)')} accent onClick={() => { onPlayCue('pop'); onOpenPalette() }}>
          <Search className="h-[44%] w-[44%]" />
        </DockIcon>
        <DockIcon mouseX={mouseX} label={prefs.theme === 'dark' ? copy('Açık', 'Light') : copy('Koyu', 'Dark')} onClick={() => { onPlayCue('toggle'); onToggleTheme() }}>
          {prefs.theme === 'dark' ? <Sun className="h-[44%] w-[44%]" /> : <Moon className="h-[44%] w-[44%]" />}
        </DockIcon>
        <DockIcon mouseX={mouseX} label={prefs.soundEnabled ? copy('Ses Açık', 'Sound On') : copy('Ses Kapalı', 'Sound Off')} onClick={onToggleSound}>
          {prefs.soundEnabled ? <Volume2 className="h-[44%] w-[44%] text-[var(--accent)]" /> : <VolumeX className="h-[44%] w-[44%]" />}
        </DockIcon>

        {windowHidden && (
          <>
            <div className="mb-2 h-7 w-px bg-[var(--border-strong)]" />
            <DockIcon mouseX={mouseX} label={copy('Pencereyi Aç', 'Restore')} active accent onClick={() => { onPlayCue('pop'); onRestoreWindow() }}>
              <span className="font-mono-tech text-[11px] font-bold">K</span>
            </DockIcon>
          </>
        )}
      </motion.nav>
    </div>
  )
}
