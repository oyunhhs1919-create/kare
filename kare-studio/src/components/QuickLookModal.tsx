import { AnimatePresence, motion } from 'framer-motion'
import { Copy, X } from 'lucide-react'
import { EASE_OUT_EXPO } from '../lib/motion'
import type { SoundCue } from '../lib/sound'
import type { Lang, NoteItem } from '../types'

interface QuickLookModalProps {
  note: NoteItem | null
  lang: Lang
  onClose: () => void
  onToast: (title: string, desc?: string) => void
  onPlayCue: (cue: SoundCue) => void
}

export function QuickLookModal({ note, lang, onClose, onToast, onPlayCue }: QuickLookModalProps) {
  const copy = (tr: string, en: string) => (lang === 'tr' ? tr : en)

  return (
    <AnimatePresence>
      {note && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={() => {
            onPlayCue('close')
            onClose()
          }}
          className="fixed inset-0 z-[160] flex items-center justify-center bg-black/32 px-4 backdrop-blur-[6px]"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.24, ease: EASE_OUT_EXPO }}
            onClick={(e) => e.stopPropagation()}
            className="glass-strong w-full max-w-[460px] overflow-hidden rounded-[18px]"
          >
            <div className="flex items-center justify-between border-b border-[var(--border)] px-4 py-3">
              <div className="min-w-0">
                <div className="truncate text-[13.5px] font-semibold text-[var(--ink)]">{note.title}</div>
                <div className="text-[11px] text-[var(--ink-muted)]">
                  {note.folder} · {note.modified}
                </div>
              </div>
              <button
                type="button"
                aria-label="Close"
                onClick={() => {
                  onPlayCue('close')
                  onClose()
                }}
                className="flex h-7 w-7 items-center justify-center rounded-full text-[var(--ink-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--ink)] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-4">
              <div
                className="mb-4 flex h-24 items-end rounded-[12px] p-4 text-white"
                style={{ background: `linear-gradient(135deg, ${note.palette[0]}, ${note.palette[1]})` }}
              >
                <span className="rounded-md bg-black/25 px-2 py-0.5 text-[10.5px] backdrop-blur-sm">
                  {copy('Hızlı Bakış', 'Quick Look')}
                </span>
              </div>
              <pre className="max-h-[240px] overflow-y-auto whitespace-pre-wrap font-sans text-[13px] leading-relaxed text-[var(--ink-secondary)] mac-scroll">
                {note.content}
              </pre>
            </div>

            <div className="flex items-center justify-end gap-2 border-t border-[var(--border)] px-4 py-3">
              <button
                type="button"
                onClick={onClose}
                className="rounded-[8px] border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-[12px] font-medium text-[var(--ink-secondary)] hover:text-[var(--ink)] cursor-pointer"
              >
                {copy('Kapat', 'Close')}
              </button>
              <button
                type="button"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(note.content)
                  } catch {
                    // ignore
                  }
                  onPlayCue('success')
                  onToast(copy('Not kopyalandı', 'Note copied'), note.title)
                  onClose()
                }}
                className="inline-flex items-center gap-1.5 rounded-[8px] bg-[var(--accent)] px-3.5 py-1.5 text-[12px] font-medium text-[var(--accent-ink)] cursor-pointer"
              >
                <Copy className="h-3.5 w-3.5" />
                {copy('Metni Kopyala', 'Copy Text')}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
