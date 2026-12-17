'use client'

import { useLayoutEffect, useRef, useState } from 'react'
import styles from './stacks.module.css'

// What led to what, drawn on the floor of the canvas. The lines follow the same
// two directions as the edges of the paper, and the paper stands in front of them.

type Link = { from: string; to: string }
type Spot = { x: number; y: number }

// How far down the screen a paper edge travels for each pixel across.
const SLOPE = Math.cos((55 * Math.PI) / 180)

function route(a: Spot, b: Spot, others: Spot[], width: number, lane: number): Spot[] {
  const dx = b.x - a.x
  const dy = (b.y - a.y) / SLOPE
  const up = (dx - dy) / 2
  const down = (dx + dy) / 2
  const inside = [
    { x: a.x + up, y: a.y - up * SLOPE },
    { x: a.x + down, y: a.y + down * SLOPE },
  ].filter((p) => p.x > 0 && p.x < width)
  if (inside.length) {
    // Turn where there is the most open floor.
    const room = (p: Spot) => Math.min(...others.map((o) => Math.hypot(o.x - p.x, (o.y - p.y) / SLOPE)))
    return [inside.sort((p, q) => room(q) - room(p))[0]]
  }
  // No room to turn on a narrow screen: run down the middle, each link in its own lane.
  const x = width / 2 + lane * 7
  const way = Math.sign(b.y - a.y)
  return [
    { x, y: a.y + Math.abs(x - a.x) * SLOPE * way },
    { x, y: b.y - Math.abs(x - b.x) * SLOPE * way },
  ]
}

const towards = (a: Spot, b: Spot, d: number): Spot => {
  const t = Math.min(0.5, d / (Math.hypot(b.x - a.x, b.y - a.y) || 1))
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t }
}

type Props = { links: Link[]; active: string | null; isHere: (id: string) => boolean }

export default function Links({ links, active, isHere }: Props) {
  const svg = useRef<SVGSVGElement | null>(null)
  const [paths, setPaths] = useState<(Link & { d: string })[]>([])

  useLayoutEffect(() => {
    const board = svg.current?.parentElement
    if (!board) return
    const measure = () => {
      const spots = new Map<string, Spot>()
      board.querySelectorAll<HTMLElement>('[data-pile]').forEach((el) => {
        let x = el.offsetWidth / 2
        let y = el.offsetHeight / 2
        for (let n: HTMLElement | null = el; n && n !== board; n = n.offsetParent as HTMLElement | null) {
          x += n.offsetLeft
          y += n.offsetTop
        }
        spots.set(el.dataset.pile!, { x, y })
      })
      setPaths(
        links.flatMap((l, i) => {
          const a = spots.get(l.from)
          const b = spots.get(l.to)
          if (!a || !b) return []
          const stops = [a, ...route(a, b, [...spots.values()], board.offsetWidth, i % 2 ? 1 : -1), b]
          const turns = stops.slice(1, -1).map((c, n) => {
            const p = towards(c, stops[n], 16)
            const q = towards(c, stops[n + 2], 16)
            return `L${p.x} ${p.y}Q${c.x} ${c.y} ${q.x} ${q.y}`
          })
          return [{ ...l, d: `M${a.x} ${a.y}${turns.join('')}L${b.x} ${b.y}` }]
        }),
      )
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(board)
    return () => observer.disconnect()
  }, [links])

  return (
    <svg ref={svg} className={styles.links} aria-hidden="true">
      {paths.map(({ from, to, d }) => (
        <g key={`${from}-${to}`} data-off={isHere(from) && isHere(to) ? undefined : ''} data-on={active === from || active === to ? '' : undefined}>
          <path d={d} />
          <path d={d} pathLength="1" className={styles.lit} />
          <path d={d} pathLength="1" className={styles.pulse} />
        </g>
      ))}
    </svg>
  )
}
