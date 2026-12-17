'use client'

import { useCallback, useEffect, useImperativeHandle, useLayoutEffect, useRef, type CSSProperties, type Ref } from 'react'
import type { Pile } from '@/lib/views'
import { isPlain } from './Canvas'
import { PileIcon } from './icons'
import { isSolid } from './Pile'
import Sheet from './Sheet'
import { FLAT, inHand, onCanvas, type Pose } from './motion'
import styles from './stacks.module.css'

export type ReaderHandle = {
  go: (i: number) => void
  leave: (to: Pose) => Promise<void>
}

type Props = {
  ref: Ref<ReaderHandle>
  pile: Pile
  // Stacked by theme or type, so each sheet says which project it is from.
  grouped: boolean
  from: Pose | null
  onSheet: (i: number) => void
  onFollow: (id: string) => void
}

// How far you scroll to turn one sheet.
const STEP = 260

const isFlat = () => window.matchMedia(FLAT).matches

export default function Reader({ ref, pile, grouped, from, onSheet, onFollow }: Props) {
  const scroller = useRef<HTMLDivElement | null>(null)
  const deck = useRef<HTMLOListElement | null>(null)
  const at = useRef(0)
  const shown = useRef(0)
  const drops = useRef<number[]>([])
  const { cards: sheets } = pile
  const folded = sheets.length === 1
  const count = sheets.length + 1

  const items = () => [...(deck.current?.children ?? [])] as HTMLElement[]
  const fitOf = (el: HTMLElement) => parseFloat(el.style.getPropertyValue('--fit')) || 1

  // The deck rides up and down so the sheet being read sits in the middle of the space.
  const centre = useCallback(() => {
    const i = Math.floor(at.current)
    const [a, b] = [drops.current[i] ?? 0, drops.current[i + 1] ?? drops.current[i] ?? 0]
    deck.current?.style.setProperty('--drop', `${(a + (b - a) * (at.current - i)).toFixed(1)}px`)
  }, [])

  // Shrink a sheet only when it would run under the control at the bottom.
  useLayoutEffect(() => {
    const fit = () => {
      const bottom = window.innerHeight - 104
      const room = bottom - deck.current!.offsetTop
      let scale = 1
      drops.current = items().map((el, i, all) => {
        // The closing panel follows the sheet before it, so it never sticks out from behind.
        scale = Math.min(i === all.length - 1 ? scale : 1, room / el.offsetHeight)
        el.style.setProperty('--fit', scale.toFixed(4))
        return (room - el.offsetHeight * scale) * 0.4
      })
      centre()
    }
    fit()
    const observer = new ResizeObserver(fit)
    observer.observe(deck.current!)
    items().forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [centre])

  // The stack leaves the canvas sheet by sheet, the top one first.
  useLayoutEffect(() => {
    if (!from || isFlat()) return
    const css = getComputedStyle(document.documentElement)
    items().forEach((el, i) => {
      if (i === sheets.length) {
        el.animate([{ opacity: 0 }, { opacity: 0, offset: 0.6 }, {}], { duration: 900 })
        return
      }
      const timing = { duration: 820, delay: i * 45, fill: 'backwards' as const }
      el.animate(
        [{ transform: onCanvas(from, el, i, sheets.length), opacity: 1 }, { transform: inHand(i, fitOf(el)) }],
        { ...timing, easing: css.getPropertyValue('--glide') },
      )
      el.querySelector('[data-face]')?.animate([{ opacity: 1 }, { opacity: 1, offset: 0.12 }, { opacity: 0, offset: 0.5 }, { opacity: 0 }], timing)
      if (!from.folded) el.querySelector('[data-face] svg')?.animate([{ transform: 'rotateX(-90deg)' }, { transform: 'rotateX(0deg)', offset: 0.45 }, {}], timing)
      el.querySelector('[data-half]')?.animate([{ transform: 'rotateX(-78deg)' }, { transform: 'rotateX(0deg)' }], {
        ...timing,
        duration: 900,
        easing: css.getPropertyValue('--spring'),
      })
    })
  }, [from, sheets.length])

  const place = useCallback(() => {
    const el = scroller.current
    if (!el) return
    if (isFlat()) {
      const middle = window.innerHeight / 3
      at.current = Math.max(0, items().findLastIndex((li) => li.getBoundingClientRect().top < middle))
    } else {
      at.current = Math.min(count - 1, Math.max(0, el.scrollTop / STEP))
      items().forEach((li, i) => {
        li.style.setProperty('--d', (i - at.current).toFixed(4))
        li.toggleAttribute('data-front', Math.round(at.current) === i)
      })
      centre()
    }
    const next = Math.round(at.current)
    if (next !== shown.current) onSheet((shown.current = next))
  }, [centre, count, onSheet])

  const go = useCallback(
    (i: number) => {
      const to = Math.max(0, Math.min(count - 1, i))
      const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'
      if (isFlat()) items()[to].scrollIntoView({ behavior, block: 'start' })
      else scroller.current?.scrollTo({ top: to * STEP, behavior })
    },
    [count],
  )

  const leave = useCallback(
    async (to: Pose) => {
      if (isFlat()) return
      const now = at.current
      const moves = items().map((el, i) => {
        if (i === sheets.length) return el.animate([{}, { opacity: 0 }], { duration: 160, fill: 'forwards' })
        const timing = {
          duration: 560,
          delay: (sheets.length - 1 - i) * 22,
          easing: 'cubic-bezier(0.5, 0, 0.1, 1)',
          fill: 'both' as const,
        }
        el.querySelector('[data-face]')?.animate([{ opacity: 0 }, { opacity: 1, offset: 0.6 }, { opacity: 1 }], timing)
        if (!to.folded) el.querySelector('[data-face] svg')?.animate([{ transform: 'rotateX(0deg)' }, { transform: 'rotateX(0deg)', offset: 0.35 }, { transform: 'rotateX(-90deg)' }], timing)
        el.querySelector('[data-half]')?.animate([{ transform: 'rotateX(0deg)' }, { transform: 'rotateX(-78deg)' }], timing)
        return el.animate(
          [
            { transform: inHand(i - now, fitOf(el)), opacity: getComputedStyle(el).opacity },
            { opacity: 1, offset: 0.4 },
            { transform: onCanvas(to, el, i, sheets.length), opacity: 1 },
          ],
          timing,
        )
      })
      await Promise.allSettled(moves.map((m) => m.finished))
    },
    [sheets.length],
  )

  useImperativeHandle(ref, () => ({ go, leave }), [go, leave])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey || e.defaultPrevented) return
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return
      const now = shown.current
      const to = { ArrowRight: now + 1, ArrowDown: now + 1, ArrowLeft: now - 1, ArrowUp: now - 1, Home: 0, End: count - 1 }[e.key]
      if (to === undefined) return
      e.preventDefault()
      go(to)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [go, count])

  const style = (i: number) => ({ '--d': i, zIndex: count - i }) as CSSProperties
  const turnTo = (i: number) => ({
    onClick: () => Math.round(at.current) !== i && go(i),
    onFocus: () => Math.round(at.current) !== i && go(i),
  })

  return (
    <div ref={scroller} className={styles.reader} data-reader="" onScroll={place}>
      <div className={styles.hand}>
        <header className={styles.title}>
          <h1 tabIndex={-1}>{pile.name}</h1>
          <p>
            {pile.role && <span>{pile.role}</span>}
            <span>{pile.years}</span>
          </p>
        </header>
        <ol ref={deck} className={styles.deck}>
          {sheets.map((s, i) => (
            <li key={s.key} data-kind={s.kind} data-front={i === 0 ? '' : undefined} style={style(i)} {...turnTo(i)}>
              <Sheet card={s} pile={pile.id} folded={folded} grouped={grouped} />
              {!folded && (
                <span className={styles.face} data-face="" data-stock={s.stock} data-solid={isSolid(s.kind) ? '' : undefined} aria-hidden="true">
                  {i === 0 && <PileIcon id={pile.id} kind={s.kind} className={styles.icon} />}
                </span>
              )}
              {s.todo && <p className={styles.todo}>{s.todo}</p>}
            </li>
          ))}
          <li className={styles.last} style={style(sheets.length)} {...turnTo(sheets.length)}>
            <dl>
              {pile.facts.map((f) => (
                <div key={f.label}>
                  <dt>{f.label}</dt>
                  {f.value && <dd>{f.value}</dd>}
                  {f.stacks?.map((to) => (
                    <dd key={to.id}>
                      <a
                        href={`/stacks/${to.id}`}
                        onClick={(e) => {
                          if (!isPlain(e)) return
                          e.preventDefault()
                          onFollow(to.id)
                        }}
                      >
                        {to.name}
                        <svg viewBox="0 0 12 12" width="13" height="13" aria-hidden="true">
                          <path d="M2 6h8M6.5 2.5 10 6l-3.5 3.5" />
                        </svg>
                      </a>
                    </dd>
                  ))}
                </div>
              ))}
            </dl>
          </li>
        </ol>
      </div>
      <div className={styles.runway} aria-hidden="true">
        {Array.from({ length: count }, (_, i) => (
          <i key={i} style={{ height: i === count - 1 ? '100svh' : STEP }} />
        ))}
      </div>
    </div>
  )
}
