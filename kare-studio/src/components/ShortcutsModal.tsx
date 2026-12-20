import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import { SHORTCUT_GROUPS } from '../data/content'
import { EASE_OUT_EXPO } from '../lib/motion'
import type { Lang } from '../types'

interface ShortcutsModalProps {
  open: boolean
  lang: Lang
  onClose: () => void
}

export function ShortcutsModal({ open, lang, onClose }: ShortcutsModalProps) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={onClose}
          className="fixed inset-0 z-[105] flex items-center justify-center bg-black/28 px-4 backdrop-blur-[6px]"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 6 }}
            transition={{ duration: 0.22, ease: EASE_OUT_EXPO }}
            onClick={(e) => e.stopPropagation()}
            className="glass-strong w-full max-w-[460px] rounded-[18px] p-5"
          >
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-[15px] font-semibold tracking-[-0.015em] text-[var(--ink)]">
                {lang === 'tr' ? 'Klavye Kısayolları' : 'Keyboard Shortcuts'}
              </h3>
              <button
                type="button"
                aria-label="Close"
                onClick={onClose}
                className="flex h-7 w-7 items-center justify-center rounded-full text-[var(--ink-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--ink)] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-5">
              {SHORTCUT_GROUPS.map((group) => (
                <div key={group.title.en}>
                  <div className="mb-2 text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[var(--ink-faint)]">
                    {group.title[lang]}
                  </div>
                  <div className="divide-y divide-[var(--border)] rounded-[10px] border border-[var(--border)] bg-[var(--surface-subtle)]">
                    {group.items.map((item) => (
                      <div key={item.label.en} className="flex items-center justify-between px-3 py-2 text-[12.5px]">
                        <span className="text-[var(--ink-secondary)]">{item.label[lang]}</span>
                        <span className="flex items-center gap-1">
                          {item.keys.map((k, idx) => (
                            <kbd key={`${k}-${idx}`} className="keycap min-w-[22px] px-1.5 py-0.5 text-center text-[10.5px]">
                              {k}
                            </kbd>
                          ))}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
