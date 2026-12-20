import { AnimatePresence, motion } from 'framer-motion'
import { Check, Info, X } from 'lucide-react'
import { SPRING_SNAPPY } from '../lib/motion'
import type { ToastMessage } from '../types'

interface ToastStackProps {
  toasts: ToastMessage[]
  onDismiss: (id: string) => void
}

export function ToastStack({ toasts, onDismiss }: ToastStackProps) {
  return (
    <div className="pointer-events-none fixed right-4 top-16 z-[95] flex w-[min(340px,calc(100vw-32px))] flex-col gap-2">
      <AnimatePresence initial={false}>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            layout
            initial={{ opacity: 0, x: 40, scale: 0.94 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 40, scale: 0.94 }}
            transition={SPRING_SNAPPY}
            className="glass-strong pointer-events-auto flex items-start gap-3 rounded-[14px] p-3"
          >
            <div
              className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-[8px] text-[var(--accent-ink)]"
              style={{
                background: toast.tone === 'success' ? '#059669' : 'var(--accent)',
              }}
            >
              {toast.tone === 'success' ? <Check className="h-3.5 w-3.5" /> : <Info className="h-3.5 w-3.5" />}
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <span className="truncate text-[12.5px] font-semibold text-[var(--ink)]">{toast.title}</span>
                <span className="shrink-0 font-mono-tech text-[10px] text-[var(--ink-faint)]">
                  {toast.timestamp}
                </span>
              </div>
              {toast.description && (
                <p className="mt-0.5 truncate text-[11.5px] text-[var(--ink-secondary)]">
                  {toast.description}
                </p>
              )}
              {toast.actionLabel && toast.onAction && (
                <button
                  type="button"
                  onClick={() => {
                    toast.onAction?.()
                    onDismiss(toast.id)
                  }}
                  className="mt-2 rounded-[6px] bg-[var(--accent-soft)] px-2.5 py-1 text-[11px] font-semibold text-[var(--accent)] hover:opacity-85 cursor-pointer"
                >
                  {toast.actionLabel}
                </button>
              )}
            </div>

            <button
              type="button"
              aria-label="Dismiss"
              onClick={() => onDismiss(toast.id)}
              className="rounded-md p-0.5 text-[var(--ink-faint)] hover:text-[var(--ink)] cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}
