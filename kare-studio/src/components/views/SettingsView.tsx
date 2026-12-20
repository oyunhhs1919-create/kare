import { motion } from 'framer-motion'
import { Check, Download, Moon, MousePointer2, RotateCcw, Sun, Volume2, VolumeX } from 'lucide-react'
import { ACCENT_OPTIONS } from '../../data/content'
import { SPRING_SNAPPY } from '../../lib/motion'
import type { SoundCue } from '../../lib/sound'
import type { Accent, CursorStyle, Preferences, RadiusPreset } from '../../types'

interface SettingsViewProps {
  prefs: Preferences
  onUpdate: (patch: Partial<Preferences>) => void
  onExportBackup: () => void
  onResetAll: () => void
  onPlayCue: (cue: SoundCue, force?: boolean) => void
}

function MacSwitch({ checked, onChange, label }: { checked: boolean; onChange: (val: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className="relative flex h-[22px] w-[38px] shrink-0 items-center rounded-full p-[2px] transition-colors cursor-pointer"
      style={{ background: checked ? 'var(--accent)' : 'var(--surface-active)' }}
    >
      <motion.span
        layout
        transition={SPRING_SNAPPY}
        className="h-[18px] w-[18px] rounded-full bg-white shadow-sm"
        style={{ marginLeft: checked ? '16px' : '0px' }}
      />
    </button>
  )
}

export function SettingsView({ prefs, onUpdate, onExportBackup, onResetAll, onPlayCue }: SettingsViewProps) {
  const { lang } = prefs
  const copy = (tr: string, en: string) => (lang === 'tr' ? tr : en)

  const cursorOptions: Array<{ id: CursorStyle; label: Record<'tr' | 'en', string> }> = [
    { id: 'arrow', label: { tr: 'Siyah Ok', en: 'Black Arrow' } },
    { id: 'dot', label: { tr: 'Siyah Nokta', en: 'Obsidian Dot' } },
    { id: 'ring', label: { tr: 'Siyah + Halka', en: 'Core + Ring' } },
    { id: 'native', label: { tr: 'Sistem', en: 'System' } },
  ]

  return (
    <div className="space-y-5 p-5 sm:p-6">
      <div>
        <h3 className="text-[18px] font-semibold tracking-[-0.02em] text-[var(--ink)]">
          {copy('Görünüm & Kişiselleştirme', 'Appearance & Preferences')}
        </h3>
        <p className="text-[12.5px] text-[var(--ink-muted)]">
          {copy('İmleç şeklini, rengi, camı ve sesleri zevkine göre ayarla', 'Customize pointer shape, palette, glass, and sounds')}
        </p>
      </div>

      {/* Custom Cursor Picker */}
      <div className="rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface-subtle)] p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[var(--ink)]">
            <MousePointer2 className="h-3.5 w-3.5 text-[var(--accent)]" />
            {copy('Özel Fare İmleci (Siyah)', 'Custom Black Pointer')}
          </span>
          <button
            type="button"
            onClick={() => {
              onUpdate({ cursorLarge: !prefs.cursorLarge })
              onPlayCue('tick')
            }}
            className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-2.5 py-0.5 text-[10.5px] font-medium text-[var(--ink-secondary)] hover:text-[var(--ink)] cursor-pointer"
          >
            {copy('Boyut', 'Size')}: {prefs.cursorLarge ? copy('Büyük', 'Large') : copy('Standart', 'Normal')}
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {cursorOptions.map((opt) => {
            const active = prefs.cursorStyle === opt.id
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  onUpdate({ cursorStyle: opt.id })
                  onPlayCue('tick')
                }}
                className={`flex flex-col items-center gap-1.5 rounded-[10px] border px-2 py-2.5 text-[11.5px] font-medium transition-all cursor-pointer ${
                  active
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                    : 'border-[var(--border)] bg-[var(--surface)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)]'
                }`}
              >
                <span className="flex h-6 items-center justify-center">
                  {opt.id === 'arrow' && (
                    <svg width="16" height="18" viewBox="0 0 28 30" fill="none">
                      <path
                        d="M3.2 2.4C2.45 1.85 1.4 2.45 1.55 3.4L4.8 24.4C4.96 25.42 6.22 25.84 6.95 25.1L12.1 19.8C12.38 19.52 12.76 19.35 13.16 19.33L20.5 18.92C21.56 18.86 22.02 17.56 21.2 16.88L3.2 2.4Z"
                        fill="#0a0a0c"
                        stroke="#ffffff"
                        strokeWidth="1.5"
                      />
                    </svg>
                  )}
                  {opt.id === 'dot' && (
                    <span className="h-3.5 w-3.5 rounded-full bg-[#0a0a0c] ring-1 ring-white/80" />
                  )}
                  {opt.id === 'ring' && (
                    <span className="flex h-5 w-5 items-center justify-center rounded-full border border-[#0a0a0c]/50">
                      <span className="h-2 w-2 rounded-full bg-[#0a0a0c]" />
                    </span>
                  )}
                  {opt.id === 'native' && <MousePointer2 className="h-4 w-4 opacity-70" />}
                </span>
                <span>{opt.label[lang]}</span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Theme Mode */}
      <div className="grid grid-cols-2 gap-3">
        {(['light', 'dark'] as const).map((mode) => {
          const active = prefs.theme === mode
          return (
            <button
              key={mode}
              type="button"
              onClick={() => {
                onUpdate({ theme: mode })
                onPlayCue('toggle')
              }}
              className={`flex flex-col items-start rounded-[12px] border p-3 text-left transition-all cursor-pointer ${
                active
                  ? 'border-[var(--accent)] ring-2 ring-[var(--accent-soft)]'
                  : 'border-[var(--border)] hover:border-[var(--border-strong)]'
              }`}
              style={{ background: 'var(--surface)' }}
            >
              <div
                className="mb-2 h-12 w-full rounded-[8px] border p-1.5"
                style={{
                  background: mode === 'light' ? '#f5f5f3' : '#0b0b0e',
                  borderColor: mode === 'light' ? 'rgba(0,0,0,0.08)' : 'rgba(255,255,255,0.1)',
                }}
              >
                <div className="flex gap-1">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#ff5f57]" />
                  <span className="h-1.5 w-1.5 rounded-full bg-[#febc2e]" />
                  <span className="h-1.5 w-1.5 rounded-full bg-[#28c840]" />
                </div>
              </div>
              <div className="flex w-full items-center justify-between text-[12px] font-medium text-[var(--ink)]">
                <span className="inline-flex items-center gap-1.5">
                  {mode === 'light' ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
                  {mode === 'light' ? copy('Açık Mod', 'Light') : copy('Koyu Mod', 'Dark')}
                </span>
                {active && <Check className="h-3.5 w-3.5 text-[var(--accent)]" />}
              </div>
            </button>
          )
        })}
      </div>

      {/* Accent Colors */}
      <div className="rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface-subtle)] p-4">
        <div className="mb-3 flex items-center justify-between">
          <span className="text-[12px] font-medium text-[var(--ink)]">{copy('Renk Tonu', 'Accent Color')}</span>
          <span className="font-mono-tech text-[10.5px] text-[var(--ink-muted)]">
            {ACCENT_OPTIONS.find((a) => a.id === prefs.accent)?.label[lang]}
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {ACCENT_OPTIONS.map((opt) => {
            const active = prefs.accent === opt.id
            const swatch = prefs.theme === 'light' ? opt.swatchLight : opt.swatchDark
            return (
              <button
                key={opt.id}
                type="button"
                aria-label={opt.label[lang]}
                onClick={() => {
                  onUpdate({ accent: opt.id as Accent })
                  onPlayCue('tick')
                }}
                className="flex flex-col items-center gap-1 cursor-pointer"
              >
                <span
                  className="flex h-7 w-7 items-center justify-center rounded-full transition-transform hover:scale-110"
                  style={{
                    background: swatch,
                    boxShadow: active ? `0 0 0 2px var(--surface), 0 0 0 4px ${swatch}` : undefined,
                  }}
                >
                  {active && (
                    <Check
                      className="h-3.5 w-3.5"
                      style={{ color: prefs.theme === 'dark' && opt.id === 'graphite' ? '#09090b' : '#fff' }}
                    />
                  )}
                </span>
                <span className="text-[10px] text-[var(--ink-muted)]">{opt.label[lang]}</span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Sliders & Switches */}
      <div className="divide-y divide-[var(--border)] rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface-subtle)]">
        <div className="flex items-center justify-between gap-4 px-4 py-3">
          <div>
            <div className="text-[12.5px] font-medium text-[var(--ink)]">{copy('Cam Bulanıklığı', 'Glass Blur')}</div>
            <div className="font-mono-tech text-[10.5px] text-[var(--ink-muted)]">{prefs.blurLevel}px</div>
          </div>
          <div className="w-32 sm:w-40">
            <input
              type="range"
              min={8}
              max={38}
              step={2}
              value={prefs.blurLevel}
              onChange={(e) => onUpdate({ blurLevel: Number(e.target.value) })}
              className="mac-slider"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div className="text-[12.5px] font-medium text-[var(--ink)]">{copy('Köşe Yumuşaklığı', 'Corner Style')}</div>
          <div className="inline-flex rounded-[8px] border border-[var(--border)] bg-[var(--surface)] p-0.5">
            {([
              { id: 'sharp', tr: 'Keskin', en: 'Sharp' },
              { id: 'balanced', tr: 'Dengeli', en: 'Balanced' },
              { id: 'soft', tr: 'Yumuşak', en: 'Soft' },
            ] as Array<{ id: RadiusPreset; tr: string; en: string }>).map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => {
                  onUpdate({ radiusPreset: r.id })
                  onPlayCue('tick')
                }}
                className={`rounded-[6px] px-2.5 py-1 text-[11px] font-medium cursor-pointer ${
                  prefs.radiusPreset === r.id
                    ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                    : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                }`}
              >
                {copy(r.tr, r.en)}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between gap-4 px-4 py-3">
          <div className="flex items-center gap-2.5">
            {prefs.soundEnabled ? <Volume2 className="h-4 w-4 text-[var(--accent)]" /> : <VolumeX className="h-4 w-4 text-[var(--ink-muted)]" />}
            <div>
              <div className="text-[12.5px] font-medium text-[var(--ink)]">{copy('Mikro Ses Efektleri', 'UI Sound Effects')}</div>
              <div className="text-[11px] text-[var(--ink-muted)]">{copy('Tıklama ve tamamlama tınıları', 'Subtle tactile clicks & chimes')}</div>
            </div>
          </div>
          <MacSwitch
            checked={prefs.soundEnabled}
            label="Sound"
            onChange={(val) => {
              onUpdate({ soundEnabled: val })
              if (val) onPlayCue('success', true)
            }}
          />
        </div>

        <div className="flex items-center justify-between gap-4 px-4 py-3">
          <div>
            <div className="text-[12.5px] font-medium text-[var(--ink)]">{copy('Hareketi Azalt', 'Reduce Motion')}</div>
            <div className="text-[11px] text-[var(--ink-muted)]">{copy('Animasyonları daha sakin hale getirir', 'Keeps transitions calm and minimal')}</div>
          </div>
          <MacSwitch
            checked={prefs.reduceMotion}
            label="Reduce Motion"
            onChange={(val) => {
              onUpdate({ reduceMotion: val })
              onPlayCue('toggle')
            }}
          />
        </div>

        <div className="flex items-center justify-between gap-4 px-4 py-3">
          <div className="text-[12.5px] font-medium text-[var(--ink)]">{copy('Dil', 'Language')}</div>
          <div className="inline-flex rounded-[8px] border border-[var(--border)] bg-[var(--surface)] p-0.5">
            {(['tr', 'en'] as const).map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => {
                  onUpdate({ lang: code })
                  onPlayCue('tick')
                }}
                className={`rounded-[6px] px-2.5 py-1 text-[11px] font-semibold uppercase cursor-pointer ${
                  prefs.lang === code ? 'bg-[var(--accent)] text-[var(--accent-ink)]' : 'text-[var(--ink-muted)]'
                }`}
              >
                {code}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Backup & Reset */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface-subtle)] px-4 py-3">
        <span className="text-[12px] text-[var(--ink-secondary)]">
          {copy('Tüm verilerin yalnızca bu tarayıcıda saklanır.', 'All data stays privately in this browser.')}
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onExportBackup}
            className="inline-flex h-8 items-center gap-1.5 rounded-[8px] border border-[var(--border-strong)] bg-[var(--surface)] px-3 text-[11.5px] font-medium text-[var(--ink)] hover:bg-[var(--surface-hover)] cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            {copy('Yedek İndir', 'Export')}
          </button>
          <button
            type="button"
            onClick={onResetAll}
            className="inline-flex h-8 items-center gap-1.5 rounded-[8px] border border-rose-500/25 bg-rose-500/8 px-3 text-[11.5px] font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-500/15 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            {copy('Sıfırla', 'Reset')}
          </button>
        </div>
      </div>
    </div>
  )
}
