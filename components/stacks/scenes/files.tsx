'use client'

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react'
import { clamp, times, useReveal, type SceneProps } from './kit'
import s from './scenes.module.css'

const vars = (v: Record<string, string | number>) => v as CSSProperties

// ---- A flow you can rearrange. The arrows follow ----

type Node = { x: number; y: number; w: number; h: number; shape: 'pill' | 'box' | 'diamond' }
const flow: Node[] = [
  { x: 54, y: 92, w: 62, h: 34, shape: 'pill' },
  { x: 168, y: 92, w: 84, h: 54, shape: 'box' },
  { x: 292, y: 92, w: 70, h: 70, shape: 'diamond' },
  { x: 424, y: 46, w: 84, h: 54, shape: 'box' },
  { x: 424, y: 146, w: 84, h: 54, shape: 'box' },
]
const arrows = [[0, 1], [1, 2], [2, 3], [2, 4]]

function connect(a: Node, b: Node) {
  // Leave from the side that faces the other shape, arrive on its near side.
  const across = Math.abs(b.x - a.x) > Math.abs(b.y - a.y)
  const way = Math.sign(across ? b.x - a.x : b.y - a.y) || 1
  const p = across ? { x: a.x + (way * a.w) / 2, y: a.y } : { x: a.x, y: a.y + (way * a.h) / 2 }
  const q = across ? { x: b.x - way * (b.w / 2 + 7), y: b.y } : { x: b.x, y: b.y - way * (b.h / 2 + 7) }
  const mid = across ? (p.x + q.x) / 2 : (p.y + q.y) / 2
  return across ? `M${p.x} ${p.y}C${mid} ${p.y} ${mid} ${q.y} ${q.x} ${q.y}` : `M${p.x} ${p.y}C${p.x} ${mid} ${q.x} ${mid} ${q.x} ${q.y}`
}

export function Flow() {
  const svg = useRef<SVGSVGElement | null>(null)
  const held = useRef<{ i: number; dx: number; dy: number } | null>(null)
  const [nodes, setNodes] = useState(flow)
  const put = (i: number, x: number, y: number) =>
    setNodes((all) => all.map((n, k) => (k === i ? { ...n, x: clamp(x, n.w / 2 + 4, 476 - n.w / 2), y: clamp(y, n.h / 2 + 4, 188 - n.h / 2) } : n)))
  const at = (e: PointerEvent) => {
    const box = svg.current!.getBoundingClientRect()
    return { x: ((e.clientX - box.left) / box.width) * 480, y: ((e.clientY - box.top) / box.height) * 192 }
  }
  const nudge = (e: KeyboardEvent, i: number) => {
    const by = { ArrowLeft: [-12, 0], ArrowRight: [12, 0], ArrowUp: [0, -12], ArrowDown: [0, 12] }[e.key]
    if (!by) return
    // These arrows move the shape, not the stack.
    e.preventDefault()
    e.stopPropagation()
    e.nativeEvent.stopImmediatePropagation()
    put(i, nodes[i].x + by[0], nodes[i].y + by[1])
  }
  return (
    <svg
      ref={svg}
      className={s.flow}
      viewBox="0 0 480 192"
      onPointerMove={(e) => {
        if (!held.current) return
        const p = at(e)
        put(held.current.i, p.x - held.current.dx, p.y - held.current.dy)
      }}
      onPointerUp={() => (held.current = null)}
      onPointerCancel={() => (held.current = null)}
    >
      <defs>
        <marker id="flow-tip" viewBox="0 0 8 8" refX="5" refY="4" markerWidth="5" markerHeight="5" orient="auto">
          <path d="M1 1 5 4 1 7" />
        </marker>
      </defs>
      {arrows.map(([a, b], i) => (
        <path key={i} d={connect(nodes[a], nodes[b])} pathLength="1" className={s.arrow} style={vars({ '--i': i })} markerEnd="url(#flow-tip)" />
      ))}
      {nodes.map((n, i) => (
        <g
          key={i}
          role="button"
          tabIndex={0}
          aria-label={`Step ${i + 1}. Drag it or use the arrow keys`}
          className={s.node}
          transform={`translate(${n.x} ${n.y})`}
          onKeyDown={(e) => nudge(e, i)}
          onPointerDown={(e) => {
            const p = at(e)
            held.current = { i, dx: p.x - n.x, dy: p.y - n.y }
            svg.current!.setPointerCapture(e.pointerId)
          }}
        >
          {n.shape === 'diamond' ? (
            <path d={`M0 ${-n.h / 2} ${n.w / 2} 0 0 ${n.h / 2} ${-n.w / 2} 0Z`} />
          ) : (
            <rect x={-n.w / 2} y={-n.h / 2} width={n.w} height={n.h} rx={n.shape === 'pill' ? n.h / 2 : 7} data-solid={n.shape === 'pill' ? '' : undefined} />
          )}
          {n.shape === 'box' && <path d="M-26-6H14M-26 6H2" className={s.label} />}
        </g>
      ))}
    </svg>
  )
}

// ---- A date picker, working ----

const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

export function DatePicker() {
  const ref = useRef<HTMLDivElement | null>(null)
  const [month, setMonth] = useState<{ y: number; m: number } | null>(null)
  const [range, setRange] = useState<number[]>([])
  // Today is only known in the browser, so the first page never shows a stale month.
  useEffect(() => {
    const now = new Date()
    setMonth({ y: now.getFullYear(), m: now.getMonth() })
  }, [])
  const day = (n: number) => new Date(month!.y, month!.m, n).getTime()
  useReveal(ref, () => month && setRange((r) => (r.length ? r : [day(9), day(15)])))
  if (!month) return <div ref={ref} className={s.dates} />
  const lead = (new Date(month.y, month.m, 1).getDay() + 6) % 7
  const count = new Date(month.y, month.m + 1, 0).getDate()
  const turn = (by: number) => {
    const d = new Date(month.y, month.m + by, 1)
    setMonth({ y: d.getFullYear(), m: d.getMonth() })
  }
  const pick = (t: number) => setRange((r) => (r.length === 1 ? [r[0], t].sort((a, b) => a - b) : [t]))
  return (
    <div ref={ref} className={s.dates}>
      <p>
        <button type="button" aria-label="Previous month" onClick={() => turn(-1)}>
          <svg viewBox="0 0 12 12" width="14" height="14">
            <path d="M7.5 2.5 4 6l3.5 3.5" />
          </svg>
        </button>
        <b aria-live="polite">
          {months[month.m]} <span>{month.y}</span>
        </b>
        <button type="button" aria-label="Next month" onClick={() => turn(1)}>
          <svg viewBox="0 0 12 12" width="14" height="14">
            <path d="M4.5 2.5 8 6 4.5 9.5" />
          </svg>
        </button>
      </p>
      <div key={`${month.y}-${month.m}`}>
        {times(lead, (i) => (
          <i key={`lead-${i}`} />
        ))}
        {times(count, (i) => {
          const t = day(i + 1)
          const end = range.includes(t)
          const within = range.length === 2 && t > range[0] && t < range[1]
          return (
            <button
              key={i}
              type="button"
              aria-label={`${i + 1} ${months[month.m]}`}
              aria-pressed={end || within}
              data-end={end ? '' : undefined}
              data-within={within ? '' : undefined}
              data-from={range.length === 2 && t === range[0] && range[0] !== range[1] ? '' : undefined}
              data-to={range.length === 2 && t === range[1] && range[0] !== range[1] ? '' : undefined}
              onClick={() => pick(t)}
            >
              <span>{i + 1}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

// ---- Four more files, fanned out ----

const art = [
  <path key="tree" d="M42 16h36v16H42ZM10 70h28v16H10ZM46 70h28v16H46ZM82 70h28v16H82ZM60 32v38M24 70V52h72v18" />,
  <path key="page" d="M12 14h96M12 34h60M12 46h44M12 60h26v10H12ZM76 34h32v36H76ZM12 88h96" />,
  <path key="persona" d="M26 46a12 12 0 1 0 0-24 12 12 0 0 0 0 24ZM8 76c2-30 34-30 36 0M60 24h48M60 38h36M60 58h48M60 72h26M60 86h40" />,
  <path key="cv" d="M12 16h52M12 28h34M12 46h96M12 56h84M12 72h96M12 82h70M12 92h88" />,
]

export function Fan({ card }: SceneProps) {
  const ref = useRef<HTMLDivElement | null>(null)
  const [open, setOpen] = useState(false)
  const [top, setTop] = useState<number | null>(null)
  useReveal(ref, () => setOpen(true), 500)
  return (
    <div ref={ref} className={s.fan} data-open={open ? '' : undefined}>
      {card.rows.map((r, i) => (
        <button key={r.label} type="button" aria-pressed={top === i} onClick={() => setTop(top === i ? null : i)} style={vars({ '--i': i - (card.rows.length - 1) / 2 })}>
          <b>{r.value}</b>
          <span>{r.label}</span>
          <svg viewBox="0 0 120 104" aria-hidden="true">
            {art[i]}
          </svg>
        </button>
      ))}
    </div>
  )
}
