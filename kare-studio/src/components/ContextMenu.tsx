import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowUp,
  Copy,
  FilePlus2,
  Gamepad2,
  Keyboard,
  Maximize2,
  Moon,
  MousePointer2,
  RefreshCw,
  Search,
  Sparkles,
  Sun,
  Volume2,
  VolumeX,
  Wind,
} from 'lucide-react'
import { useEffect } from 'react'
import type { ContextMenuState, CursorStyle, Preferences } from '../types'

interface ContextMenuProps {
  menu: ContextMenuState
  prefs: Preferences
  onClose: () => void
  onCopySelection: () => void
  onOpenPalette: () => void
  onGoToday: () => void
  onGoAmbient: () => void
  onGoRelax: () => void
  onNewNote: () => void
  onToggleTheme: () => void
  onToggleSound: () => void
  onToggleExpand: () => void
  onCycleCursor: () => void
  onOpenShortcuts: () => void
}

const CURSOR_LABEL: Record<CursorStyle, { tr: string; en: string }> = {
  arrow: { tr: 'Siyah Ok', en: 'Black Arrow' },
  dot: { tr: 'Siyah Nokta', en: 'Obsidian Dot' },
  ring: { tr: 'Siyah + Halka', en: 'Core + Ring' },
  native: { tr: 'Sistem', en: 'System' },
}

export function ContextMenu({
  menu,
  prefs,
  onClose,
  onCopySelection,
  onOpenPalette,
  onGoToday,
  onGoAmbient,
  onGoRelax,
  onNewNote,
  onToggleTheme,
  onToggleSound,
  onToggleExpand,
  onCycleCursor,
  onOpenShortcuts,
}: ContextMenuProps) {
  const { lang } = prefs
  const copy = (tr: string, en: string) => (lang === 'tr' ? tr : en)

  useEffect(() => {
    if (!menu.open) return
    const close = () => onClose()
    window.addEventListener('click', close)
    window.addEventListener('scroll', close, { passive: true })
    return () => {
      window.removeEventListener('click', close)
      window.removeEventListener('scroll', close)
    }
  }, [menu.open, onClose])

  const menuWidth = 248
  const estHeight = menu.hasSelection ? 410 : 374
  const clampedX = typeof window !== 'undefined' ? Math.max(10, Math.min(menu.x, window.innerWidth - menuWidth - 10)) : menu.x
  const clampedY = typeof window !== 'undefined' ? Math.max(10, Math.min(menu.y, window.innerHeight - estHeight - 10)) : menu.y

  type MenuEntry =
    | { divider: true }
    | { label: string; shortcut?: string; icon: typeof Search; run: () => void }

  const items: MenuEntry[] = [
    ...(menu.hasSelection
      ? [
          {
            label: copy('Seçili Metni Kopyala', 'Copy Selection'),
            shortcut: '⌘C',
            icon: Copy,
            run: onCopySelection,
          },
          { divider: true as const },
        ]
      : []),
    { label: copy('Hızlı Arama & Komut', 'Quick Search'), shortcut: '⌘K', icon: Search, run: onOpenPalette },
    { label: copy('Yeni Not Ekle', 'New Note'), shortcut: 'N', icon: FilePlus2, run: onNewNote },
    { divider: true },
    { label: copy('Bugün Panosu', 'Today Hub'), shortcut: '1', icon: Sparkles, run: onGoToday },
    { label: copy('Nefes & Ortam Sesleri', 'Breath & Sounds'), shortcut: '2', icon: Wind, run: onGoAmbient },
    { label: copy('Kafa Dağıtma / Oyunlar', 'Relax Arcade'), shortcut: '4', icon: Gamepad2, run: onGoRelax },
    { divider: true },
    {
      label: `${copy('İmleç', 'Cursor')}: ${CURSOR_LABEL[prefs.cursorStyle][lang]}`,
      icon: MousePointer2,
      run: onCycleCursor,
    },
    {
      label: prefs.theme === 'dark' ? copy('Açık Tema', 'Light Mode') : copy('Koyu Tema', 'Dark Mode'),
      shortcut: 'T',
      icon: prefs.theme === 'dark' ? Sun : Moon,
      run: onToggleTheme,
    },
    {
      label: prefs.soundEnabled ? copy('Sesleri Kapat', 'Mute Sounds') : copy('Sesleri Aç', 'Enable Sounds'),
      shortcut: 'M',
      icon: prefs.soundEnabled ? VolumeX : Volume2,
      run: onToggleSound,
    },
    { label: copy('Tam Ekran Pencere', 'Focus Mode'), shortcut: 'F', icon: Maximize2, run: onToggleExpand },
    { divider: true },
    { label: copy('Kısayol Rehberi', 'Shortcuts'), shortcut: '?', icon: Keyboard, run: onOpenShortcuts },
    {
      label: copy('Yukarı Çık', 'Back to Top'),
      icon: ArrowUp,
      run: () => window.scrollTo({ top: 0, behavior: 'smooth' }),
    },
    {
      label: copy('Sayfayı Yenile', 'Reload Page'),
      icon: RefreshCw,
      run: () => window.location.reload(),
    },
  ]

  return (
    <AnimatePresence>
      {menu.open && (
        <motion.div
          initial={{ opacity: 0, scale: 0.92, y: -4 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95 }}
          transition={{ duration: 0.14, ease: [0.16, 1, 0.3, 1] }}
          onClick={(e) => e.stopPropagation()}
          onContextMenu={(e) => e.preventDefault()}
          style={{ left: clampedX, top: clampedY, width: menuWidth }}
          className="glass-strong fixed z-[200] rounded-[14px] p-1.5"
        >
          <div className="mb-1 flex items-center justify-between px-2.5 pt-1 text-[10px] font-semibold uppercase tracking-[0.06em] text-[var(--ink-faint)]">
            <span>Kare</span>
            <span className="font-mono-tech">{copy('Özel Menü', 'Quick Menu')}</span>
          </div>
          {items.map((item, i) => {
            if ('divider' in item) {
              return <div key={`d-${i}`} className="my-1 h-px bg-[var(--border)]" />
            }
            const Icon = item.icon
            return (
              <button
                key={item.label}
                type="button"
                onClick={() => {
                  item.run()
                  onClose()
                }}
                className="flex w-full items-center justify-between rounded-[8px] px-2.5 py-[6.5px] text-left text-[12px] font-medium text-[var(--ink)] transition-colors hover:bg-[var(--accent)] hover:text-[var(--accent-ink)] cursor-pointer"
              >
                <span className="flex min-w-0 items-center gap-2.5">
                  <Icon className="h-3.5 w-3.5 shrink-0 opacity-75" />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.shortcut && (
                  <span className="ml-2 shrink-0 font-mono-tech text-[10px] opacity-60">{item.shortcut}</span>
                )}
              </button>
            )
          })}
        </motion.div>
      )}
    </AnimatePresence>
  )
}
