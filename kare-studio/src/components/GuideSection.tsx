import { AnimatePresence, motion } from 'framer-motion'
import { ChevronDown } from 'lucide-react'
import { useState } from 'react'
import { GUIDE_ITEMS } from '../data/content'
import { EASE_OUT_EXPO, fadeUpInView } from '../lib/motion'
import type { SoundCue } from '../lib/sound'
import type { Lang } from '../types'

interface GuideSectionProps {
  lang: Lang
  onPlayCue: (cue: SoundCue) => void
}

export function GuideSection({ lang, onPlayCue }: GuideSectionProps) {
  const [openId, setOpenId] = useState(GUIDE_ITEMS[0].id)
  const copy = (tr: string, en: string) => (lang === 'tr' ? tr : en)

  return (
    <section id="guide" className="mx-auto max-w-[920px] px-4 py-20 sm:px-6">
      <motion.div {...fadeUpInView()} className="mb-10">
        <div className="mb-3 inline-flex items-center gap-2 font-mono-tech text-[11px] uppercase tracking-[0.12em] text-[var(--ink-muted)]">
          <span className="h-px w-6 bg-[var(--border-strong)]" />
          {copy('Özellikler & Keşif', 'Features & Guide')}
        </div>
        <h2 className="text-[clamp(1.8rem,3.2vw,2.4rem)] font-semibold tracking-[-0.03em] text-[var(--ink)]">
          {copy('Gizli kalan küçük incelikler', 'Thoughtful details tucked inside')}
        </h2>
      </motion.div>

      <div className="divide-y divide-[var(--border)] border-y border-[var(--border)]">
        {GUIDE_ITEMS.map((item) => {
          const isOpen = openId === item.id
          return (
            <div key={item.id}>
              <button
                type="button"
                onClick={() => {
                  setOpenId(isOpen ? '' : item.id)
                  onPlayCue('toggle')
                }}
                className="flex w-full items-center justify-between gap-4 py-5 text-left transition-opacity hover:opacity-85 cursor-pointer"
              >
                <div className="min-w-0 flex-1 sm:flex sm:items-center sm:gap-5">
                  <span className="mb-1 inline-block w-24 shrink-0 rounded-md bg-[var(--accent-soft)] px-2 py-0.5 text-center text-[11px] font-medium text-[var(--accent)] sm:mb-0">
                    {item.badge}
                  </span>
                  <span className="text-[15px] font-semibold tracking-[-0.015em] text-[var(--ink)]">
                    {item.title[lang]}
                  </span>
                </div>
                <ChevronDown
                  className={`h-4 w-4 shrink-0 text-[var(--ink-muted)] transition-transform duration-300 ${
                    isOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3, ease: EASE_OUT_EXPO }}
                    className="overflow-hidden"
                  >
                    <div className="pb-6 sm:pl-[116px]">
                      <p className="text-[13.5px] leading-relaxed text-[var(--ink-secondary)]">
                        {item.summary[lang]}
                      </p>
                      <ul className="mt-3 space-y-1.5">
                        {item.details[lang].map((d) => (
                          <li key={d} className="flex items-start gap-2 text-[13px] text-[var(--ink-secondary)]">
                            <span
                              className="mt-2 h-1 w-1 shrink-0 rounded-full"
                              style={{ background: 'var(--accent)' }}
                            />
                            <span>{d}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )
        })}
      </div>
    </section>
  )
}
