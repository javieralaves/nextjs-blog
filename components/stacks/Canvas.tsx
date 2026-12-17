'use client'

import { useEffect, useMemo, useRef, useState, type CSSProperties, type MouseEvent, type ReactNode, type Ref } from 'react'
import type { Pile as PileData, ViewId } from '@/lib/views'
import Links from './Links'
import Pile from './Pile'
import styles from './stacks.module.css'

type Props = {
  ref: Ref<HTMLDivElement>
  view: ViewId
  piles: PileData[]
  // The year the canvas is showing. Anything that started later hasn't landed yet.
  year: number
  showNext: boolean
  onlyNext: boolean
  first: number
  bigYear: string | null
  openId: string | null
  away: boolean
  arriving: boolean
  // The sheets just flew here from another arrangement.
  restacked: boolean
  onOpen: (id: string) => void
  children: ReactNode
}

// A plain click. Anything else is the browser's: a new tab, a download.
export const isPlain = (e: MouseEvent) => !(e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0)

export default function Canvas(props: Props) {
  const { ref, view, piles, year, showNext, onlyNext, first, bigYear, openId, away, arriving, restacked, onOpen, children } = props
  const root = useRef<HTMLDivElement | null>(null)
  const [active, setActive] = useState<string | null>(null)
  const links = useMemo(() => piles.flatMap((p) => p.ledTo.map((to) => ({ from: p.id, to }))), [piles])
  const startsAhead = (start: number | null) => (start !== null ? start > year : !showNext)
  const isAhead = (p: PileData) => p.cards.every((c) => startsAhead(c.from.start))
  const nameOf = (id: string) => piles.find((p) => p.id === id)?.name

  // The camera leans with the pointer, so you can look around the stacks.
  useEffect(() => {
    const el = root.current
    if (!el || away || !window.matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches) return
    let frame = 0
    const now = { x: 0, y: 0 }
    const goal = { x: 0, y: 0 }
    const step = () => {
      now.x += (goal.x - now.x) * 0.09
      now.y += (goal.y - now.y) * 0.09
      el.style.setProperty('--mx', now.x.toFixed(4))
      el.style.setProperty('--my', now.y.toFixed(4))
      const moving = Math.abs(goal.x - now.x) + Math.abs(goal.y - now.y) > 0.002
      frame = moving ? requestAnimationFrame(step) : 0
    }
    const onMove = (e: PointerEvent) => {
      goal.x = (e.clientX / window.innerWidth) * 2 - 1
      goal.y = (e.clientY / window.innerHeight) * 2 - 1
      if (!frame) frame = requestAnimationFrame(step)
    }
    window.addEventListener('pointermove', onMove)
    return () => {
      window.removeEventListener('pointermove', onMove)
      cancelAnimationFrame(frame)
    }
  }, [away])

  return (
    <div
      ref={root}
      className={styles.canvas}
      data-view={view}
      data-away={away ? '' : undefined}
      data-arriving={arriving ? '' : undefined}
      data-restacked={restacked ? '' : undefined}
      inert={away}
    >
      <div className={styles.top}>
        <h1>
          What I’ve been adding to <span>since {first}</span>
        </h1>
        {children}
      </div>
      <p className={styles.bigYear} data-on={bigYear ? '' : undefined} aria-hidden="true">
        {bigYear ?? year}
      </p>
      <div ref={ref} className={styles.board}>
        <ol>
          {piles.map((p) => {
            const count = p.cards.length
            return (
              <li
                key={p.id}
                data-dim={onlyNext && p.cards.every((c) => c.from.start !== null) ? '' : undefined}
                data-ahead={isAhead(p) ? '' : undefined}
                data-out={openId === p.id ? '' : undefined}
                data-active={active === p.id ? '' : undefined}
                style={{ '--born': Math.min(...p.cards.map((c) => c.from.start ?? first + 14)) - first } as CSSProperties}
                onPointerEnter={(e) => e.pointerType === 'mouse' && setActive(p.id)}
                onPointerLeave={(e) => e.pointerType === 'mouse' && setActive(null)}
              >
                <a
                  className={styles.stack}
                  data-stack={p.id}
                  href={p.path}
                  onClick={(e) => {
                    if (!isPlain(e)) return
                    e.preventDefault()
                    onOpen(p.id)
                  }}
                  onFocus={(e) => e.currentTarget.matches(':focus-visible') && setActive(p.id)}
                  onBlur={() => setActive(null)}
                >
                  <span className={styles.stage}>
                    <Pile pile={p} first={first} isAhead={startsAhead} />
                  </span>
                  <span className={styles.name}>{p.name}</span>
                  <span className={styles.years}>{view === 'project' ? p.years : `${count} ${count === 1 ? 'sheet' : 'sheets'}`}</span>
                  <span className={styles.unseen}>
                    {view === 'project' ? `${count} ${count === 1 ? 'sheet' : 'sheets'}` : p.years}
                    {p.ledTo.length > 0 && `, led to ${p.ledTo.map(nameOf).join(' and ')}`}
                  </span>
                </a>
              </li>
            )
          })}
        </ol>
        {links.length > 0 && (
          <Links links={links} active={active} isHere={(id) => !onlyNext && piles.some((p) => p.id === id && !isAhead(p))} />
        )}
      </div>
    </div>
  )
}
