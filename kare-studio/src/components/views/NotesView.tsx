import { motion } from 'framer-motion'
import {
  Columns3,
  Copy,
  Eye,
  FilePlus2,
  Folder,
  LayoutGrid,
  List,
  Pin,
  Search,
  Trash2,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { EASE_OUT_EXPO, SPRING_SNAPPY } from '../../lib/motion'
import type { SoundCue } from '../../lib/sound'
import type { FileTagColor, FinderLayout, Lang, NoteItem } from '../../types'

interface NotesViewProps {
  lang: Lang
  notes: NoteItem[]
  selectedId: string | null
  onSelect: (id: string) => void
  onQuickLook: (note: NoteItem) => void
  onCreateNote: (title: string, folder: string, content: string) => void
  onTogglePin: (id: string) => void
  onDeleteNote: (id: string) => void
  onPlayCue: (cue: SoundCue) => void
  onToast: (title: string, desc?: string) => void
}

const TAG_DOTS: Record<FileTagColor, string> = {
  blue: '#2563eb',
  green: '#059669',
  amber: '#d97706',
  rose: '#e11d48',
  violet: '#7c3aed',
}

export function NotesView({
  lang,
  notes,
  selectedId,
  onSelect,
  onQuickLook,
  onCreateNote,
  onTogglePin,
  onDeleteNote,
  onPlayCue,
  onToast,
}: NotesViewProps) {
  const copy = (tr: string, en: string) => (lang === 'tr' ? tr : en)

  const [layout, setLayout] = useState<FinderLayout>('columns')
  const [query, setQuery] = useState('')
  const [activeFolder, setActiveFolder] = useState('ALL')
  const [creating, setCreating] = useState(false)
  const [newTitle, setNewTitle] = useState('')
  const [newFolder, setNewFolder] = useState('Günlük')
  const [newContent, setNewContent] = useState('')

  const folders = useMemo(
    () => ['ALL', ...Array.from(new Set(notes.map((n) => n.folder)))],
    [notes]
  )

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return [...notes]
      .filter((n) => (activeFolder === 'ALL' ? true : n.folder === activeFolder))
      .filter((n) =>
        q
          ? n.title.toLowerCase().includes(q) ||
            n.content.toLowerCase().includes(q) ||
            n.folder.toLowerCase().includes(q)
          : true
      )
      .sort((a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)) || b.modifiedTs - a.modifiedTs)
  }, [notes, activeFolder, query])

  const activeNote = notes.find((n) => n.id === selectedId) ?? filtered[0] ?? null

  const submitNew = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newTitle.trim()) return
    onCreateNote(newTitle.trim(), newFolder.trim() || 'Günlük', newContent.trim() || '…')
    setNewTitle('')
    setNewContent('')
    setCreating(false)
    onPlayCue('success')
  }

  return (
    <div className="flex h-full min-h-[440px] flex-col">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-[var(--border)] px-4 py-2.5">
        <div className="flex items-center gap-2">
          <div className="relative inline-flex rounded-[8px] border border-[var(--border)] bg-[var(--surface-subtle)] p-0.5">
            {([
              { id: 'list', icon: List, label: copy('Liste', 'List') },
              { id: 'grid', icon: LayoutGrid, label: copy('Izgara', 'Grid') },
              { id: 'columns', icon: Columns3, label: copy('Sütun', 'Columns') },
            ] as const).map((m) => {
              const Icon = m.icon
              const active = layout === m.id
              return (
                <button
                  key={m.id}
                  type="button"
                  title={m.label}
                  onClick={() => {
                    setLayout(m.id)
                    onPlayCue('tick')
                  }}
                  className={`relative z-10 flex h-6 w-7 items-center justify-center rounded-[6px] cursor-pointer ${
                    active ? 'text-[var(--ink)]' : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="notes-layout-pill"
                      transition={SPRING_SNAPPY}
                      className="absolute inset-0 -z-10 rounded-[6px] bg-[var(--surface)] shadow-sm ring-1 ring-[var(--border)]"
                    />
                  )}
                  <Icon className="h-3.5 w-3.5" />
                </button>
              )
            })}
          </div>
          <span className="hidden text-[11.5px] text-[var(--ink-muted)] sm:inline">
            {filtered.length} {copy('not', 'notes')}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--ink-muted)]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={copy('Notlarda ara…', 'Search notes…')}
              className="h-7 w-36 rounded-[8px] border border-[var(--border)] bg-[var(--surface-subtle)] pl-8 pr-2.5 text-[12px] text-[var(--ink)] placeholder:text-[var(--ink-faint)] focus:border-[var(--accent)] focus:outline-none sm:w-44"
            />
          </div>
          <button
            type="button"
            onClick={() => {
              setCreating((v) => !v)
              onPlayCue('pop')
            }}
            className="inline-flex h-7 items-center gap-1.5 rounded-[8px] bg-[var(--accent)] px-2.5 text-[11.5px] font-medium text-[var(--accent-ink)] active:scale-95 transition-transform cursor-pointer"
          >
            <FilePlus2 className="h-3.5 w-3.5" />
            <span>{copy('Yeni', 'New')}</span>
          </button>
        </div>
      </div>

      {/* Quick Create Form */}
      {creating && (
        <form onSubmit={submitNew} className="space-y-2 border-b border-[var(--border)] bg-[var(--surface-subtle)] p-4">
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_150px]">
            <input
              type="text"
              required
              autoFocus
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder={copy('Not başlığı…', 'Note title…')}
              className="h-8 rounded-[8px] border border-[var(--border)] bg-[var(--surface)] px-3 text-[12.5px] text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
            />
            <input
              type="text"
              value={newFolder}
              onChange={(e) => setNewFolder(e.target.value)}
              placeholder={copy('Klasör', 'Folder')}
              className="h-8 rounded-[8px] border border-[var(--border)] bg-[var(--surface)] px-3 text-[12px] text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
            />
          </div>
          <textarea
            rows={2}
            value={newContent}
            onChange={(e) => setNewContent(e.target.value)}
            placeholder={copy('İçeriği buraya yaz…', 'Write your note…')}
            className="w-full resize-none rounded-[8px] border border-[var(--border)] bg-[var(--surface)] p-2.5 text-[12px] text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setCreating(false)}
              className="rounded-[7px] border border-[var(--border)] bg-[var(--surface)] px-3 py-1 text-[11.5px] text-[var(--ink-secondary)] cursor-pointer"
            >
              {copy('Vazgeç', 'Cancel')}
            </button>
            <button
              type="submit"
              className="rounded-[7px] bg-[var(--accent)] px-3 py-1 text-[11.5px] font-medium text-[var(--accent-ink)] cursor-pointer"
            >
              {copy('Kaydet', 'Save Note')}
            </button>
          </div>
        </form>
      )}

      {/* Body */}
      <div className="flex-1 p-3 sm:p-4">
        {layout === 'columns' ? (
          <div className="grid min-h-[340px] grid-cols-1 divide-y divide-[var(--border)] overflow-hidden rounded-[var(--radius-card)] border border-[var(--border)] md:grid-cols-[140px_210px_minmax(0,1fr)] md:divide-x md:divide-y-0">
            {/* Folders */}
            <div className="bg-[var(--surface-subtle)] p-2">
              {folders.map((folder) => {
                const active = activeFolder === folder
                return (
                  <button
                    key={folder}
                    type="button"
                    onClick={() => {
                      setActiveFolder(folder)
                      onPlayCue('tick')
                    }}
                    className={`flex w-full items-center gap-2 rounded-[7px] px-2.5 py-1.5 text-left text-[12px] transition-colors cursor-pointer ${
                      active
                        ? 'bg-[var(--accent)] font-medium text-[var(--accent-ink)]'
                        : 'text-[var(--ink-secondary)] hover:bg-[var(--surface-hover)]'
                    }`}
                  >
                    <Folder className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">{folder === 'ALL' ? copy('Tümü', 'All') : folder}</span>
                  </button>
                )
              })}
            </div>

            {/* Notes List */}
            <div className="bg-[var(--surface)] p-2 mac-scroll">
              {filtered.map((n) => {
                const selected = activeNote?.id === n.id
                return (
                  <button
                    key={n.id}
                    type="button"
                    onClick={() => {
                      onSelect(n.id)
                      onPlayCue('tick')
                    }}
                    onDoubleClick={() => onQuickLook(n)}
                    className={`mb-0.5 flex w-full items-center justify-between gap-2 rounded-[7px] px-2.5 py-2 text-left text-[12px] transition-colors cursor-pointer ${
                      selected
                        ? 'bg-[var(--accent-soft)] font-semibold text-[var(--ink)]'
                        : 'text-[var(--ink-secondary)] hover:bg-[var(--surface-hover)]'
                    }`}
                  >
                    <span className="flex min-w-0 items-center gap-1.5">
                      {n.pinned && <Pin className="h-2.5 w-2.5 shrink-0 text-[var(--accent)]" />}
                      <span className="truncate">{n.title}</span>
                    </span>
                    {n.tag && (
                      <span className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: TAG_DOTS[n.tag] }} />
                    )}
                  </button>
                )
              })}
            </div>

            {/* Live Reader */}
            <div className="flex flex-col justify-between bg-[var(--surface-subtle)] p-4">
              {activeNote ? (
                <>
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="rounded bg-[var(--surface)] px-2 py-0.5 text-[10px] font-medium text-[var(--ink-muted)] border border-[var(--border)]">
                          {activeNote.folder}
                        </span>
                        <h4 className="mt-2 text-[15px] font-semibold tracking-[-0.015em] text-[var(--ink)]">
                          {activeNote.title}
                        </h4>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          title={copy('Sabitle', 'Pin')}
                          onClick={() => onTogglePin(activeNote.id)}
                          className={`flex h-7 w-7 items-center justify-center rounded-[7px] border border-[var(--border)] bg-[var(--surface)] cursor-pointer ${
                            activeNote.pinned ? 'text-[var(--accent)]' : 'text-[var(--ink-muted)]'
                          }`}
                        >
                          <Pin className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          title={copy('Kopyala', 'Copy')}
                          onClick={async () => {
                            try {
                              await navigator.clipboard.writeText(activeNote.content)
                            } catch {
                              // ignore
                            }
                            onPlayCue('success')
                            onToast(copy('Not kopyalandı', 'Note copied'), activeNote.title)
                          }}
                          className="flex h-7 w-7 items-center justify-center rounded-[7px] border border-[var(--border)] bg-[var(--surface)] text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer"
                        >
                          <Copy className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          title={copy('Sil', 'Delete')}
                          onClick={() => onDeleteNote(activeNote.id)}
                          className="flex h-7 w-7 items-center justify-center rounded-[7px] border border-[var(--border)] bg-[var(--surface)] text-[var(--ink-muted)] hover:text-rose-500 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                    <pre className="mt-3 whitespace-pre-wrap font-sans text-[12.5px] leading-relaxed text-[var(--ink-secondary)]">
                      {activeNote.content}
                    </pre>
                  </div>
                  <div className="mt-4 flex items-center justify-between border-t border-[var(--border)] pt-3">
                    <span className="font-mono-tech text-[10.5px] text-[var(--ink-faint)]">
                      {activeNote.modified}
                    </span>
                    <button
                      type="button"
                      onClick={() => onQuickLook(activeNote)}
                      className="inline-flex items-center gap-1 rounded-[7px] bg-[var(--surface)] px-2.5 py-1 text-[11px] font-medium text-[var(--ink)] border border-[var(--border)] hover:border-[var(--border-strong)] cursor-pointer"
                    >
                      <Eye className="h-3 w-3" />
                      {copy('Hızlı Bakış (Space)', 'Quick Look (Space)')}
                    </button>
                  </div>
                </>
              ) : (
                <div className="py-12 text-center text-[12.5px] text-[var(--ink-muted)]">
                  {copy('Bir not seç', 'Select a note')}
                </div>
              )}
            </div>
          </div>
        ) : layout === 'grid' ? (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((n, idx) => (
              <motion.button
                key={n.id}
                type="button"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, delay: idx * 0.03, ease: EASE_OUT_EXPO }}
                onClick={() => {
                  onSelect(n.id)
                  onQuickLook(n)
                  onPlayCue('pop')
                }}
                className={`flex flex-col rounded-[var(--radius-control)] border p-3.5 text-left transition-all cursor-pointer ${
                  activeNote?.id === n.id
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                    : 'border-[var(--border)] bg-[var(--surface-subtle)] hover:border-[var(--border-strong)]'
                }`}
              >
                <div
                  className="mb-3 h-14 w-full rounded-[8px] p-2.5 flex items-end justify-between"
                  style={{ background: `linear-gradient(135deg, ${n.palette[0]}, ${n.palette[1]})` }}
                >
                  <span className="rounded bg-black/25 px-1.5 py-0.5 text-[9.5px] font-medium text-white backdrop-blur-sm">
                    {n.folder}
                  </span>
                  {n.pinned && <Pin className="h-3 w-3 text-white" />}
                </div>
                <div className="truncate text-[13px] font-semibold text-[var(--ink)]">{n.title}</div>
                <p className="mt-1 line-clamp-2 text-[11.5px] text-[var(--ink-muted)]">{n.content}</p>
              </motion.button>
            ))}
          </div>
        ) : (
          <div className="divide-y divide-[var(--border)] overflow-hidden rounded-[var(--radius-control)] border border-[var(--border)]">
            {filtered.map((n) => (
              <div
                key={n.id}
                onClick={() => {
                  onSelect(n.id)
                  onPlayCue('tick')
                }}
                onDoubleClick={() => onQuickLook(n)}
                className={`flex cursor-pointer items-center justify-between gap-3 px-3.5 py-2.5 transition-colors ${
                  activeNote?.id === n.id ? 'bg-[var(--accent-soft)]' : 'hover:bg-[var(--surface-hover)]'
                }`}
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <span
                    className="h-2 w-2 shrink-0 rounded-full"
                    style={{ background: n.tag ? TAG_DOTS[n.tag] : 'var(--border-strong)' }}
                  />
                  {n.pinned && <Pin className="h-3 w-3 shrink-0 text-[var(--accent)]" />}
                  <span className="truncate text-[13px] font-medium text-[var(--ink)]">{n.title}</span>
                </div>
                <div className="flex shrink-0 items-center gap-3 text-[11px] text-[var(--ink-muted)]">
                  <span className="hidden sm:inline">{n.folder}</span>
                  <span className="font-mono-tech">{n.modified}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
