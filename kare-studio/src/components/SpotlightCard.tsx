import { type ReactNode, useRef } from 'react'

interface SpotlightCardProps {
  children: ReactNode
  className?: string
  onClick?: () => void
  onContextMenu?: (e: React.MouseEvent<HTMLDivElement>) => void
}

// Pointer-tracked subtle radial specular highlight matching macOS vibrancy surfaces
export function SpotlightCard({ children, className = '', onClick, onContextMenu }: SpotlightCardProps) {
  const ref = useRef<HTMLDivElement>(null)

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = ref.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    el.style.setProperty('--mx', `${e.clientX - rect.left}px`)
    el.style.setProperty('--my', `${e.clientY - rect.top}px`)
    el.style.setProperty('--spotlight-opacity', '1')
  }

  const handleLeave = () => {
    const el = ref.current
    if (!el) return
    el.style.setProperty('--spotlight-opacity', '0')
  }

  return (
    <div
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      onClick={onClick}
      onContextMenu={onContextMenu}
      className={`group relative overflow-hidden ${className}`}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-10 transition-opacity duration-300"
        style={{
          opacity: 'var(--spotlight-opacity, 0)',
          background:
            'radial-gradient(360px circle at var(--mx, 50%) var(--my, 50%), var(--spotlight), transparent 65%)',
        }}
      />
      {children}
    </div>
  )
}
