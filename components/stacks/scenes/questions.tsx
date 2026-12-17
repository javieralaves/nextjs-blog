'use client'

import { useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import { clamp, Drag, noise, times, usePlay, useReveal } from './kit'
import s from './scenes.module.css'

// ---- Choosing what matters, before organising ----

const pills = [
  [22, 20, 92, -9], [58, 14, 70, 6], [83, 30, 104, -5], [14, 50, 74, 11], [78, 62, 84, 8],
  [38, 40, 108, 4], [60, 46, 66, -12], [25, 80, 100, 7], [56, 82, 88, -6],
] as const

export function Choose() {
  const ref = useRef<HTMLDivElement | null>(null)
  const [chosen, setChosen] = useState<number | null>(null)
  let place = 0
  return (
    <div ref={ref} className={s.choose} data-chosen={chosen !== null ? '' : undefined}>
      {pills.map(([x, y, w, turn], i) => {
        const on = chosen === i
        const rank = chosen === null || on ? 0 : place++
        // Everything else lines up quietly once one thing is picked.
        const style = on
          ? { left: '50%', top: '36%', '--turn': 0, '--grow': 1.9 }
          : chosen === null
            ? { left: `${x}%`, top: `${y}%`, '--turn': turn, '--grow': 1 }
            : { left: `${14 + (rank % 4) * 24}%`, top: `${74 + Math.floor(rank / 4) * 15}%`, '--turn': 0, '--grow': 0.72 }
        return (
          <button
            key={i}
            type="button"
            aria-label={`Choose task ${i + 1}`}
            aria-pressed={on}
            style={{ ...style, width: w, '--i': i } as CSSProperties}
            onClick={() => setChosen(on ? null : i)}
          >
            <i />
            <b />
          </button>
        )
      })}
    </div>
  )
}

// ---- A small part of a city ----

const heights = times(25, (i) => 12 + Math.round(noise(i + 3) * 46))

export function City() {
  const ref = useRef<HTMLDivElement | null>(null)
  const [ours, setOurs] = useState<number[]>([])
  const toggle = (i: number) => setOurs((o) => (o.includes(i) ? o.filter((n) => n !== i) : [...o, i]))
  useReveal(ref, () => setOurs((o) => (o.length ? o : [12])), 900)
  return (
    <div ref={ref} className={s.city}>
      <div className={s.plan}>
        {heights.map((h, i) => {
          // A changed building lifts the ones around it a little.
          const near = ours.filter((o) => Math.abs((o % 5) - (i % 5)) + Math.abs(Math.floor(o / 5) - Math.floor(i / 5)) === 1).length
          const on = ours.includes(i)
          return (
            <button
              key={i}
              type="button"
              className={s.block}
              aria-label={`Building ${i + 1}`}
              aria-pressed={on}
              onClick={() => toggle(i)}
              style={{ '--high': on ? 74 : h + near * 9, '--wait': `${((i % 5) + Math.floor(i / 5)) * 35}ms` } as CSSProperties}
            >
              <i />
              <i />
              <i />
            </button>
          )
        })}
      </div>
    </div>
  )
}

// ---- A chair that folds up off its own drawing ----

export function ChairUp() {
  const ref = useRef<HTMLDivElement | null>(null)
  const [up, setUp] = usePlay(ref, 0, 100, 2000)
  return (
    <div ref={ref} className={s.chairScene} style={{ '--up': up / 100 } as CSSProperties}>
      <div className={s.drawing}>
        <div className={s.chair}>
          <span className={s.seat} />
          <span className={s.back} />
          <span className={s.side} data-left="" />
          <span className={s.side} data-right="" />
        </div>
      </div>
      <Drag label="Fold the chair up" value={up} onChange={setUp} />
    </div>
  )
}

// ---- An empty sheet you can draw on ----

export function Sketch() {
  const canvas = useRef<HTMLCanvasElement | null>(null)
  const last = useRef<{ x: number; y: number; width: number } | null>(null)
  const [drawn, setDrawn] = useState(false)

  const at = (e: PointerEvent) => {
    const box = canvas.current!.getBoundingClientRect()
    const scale = canvas.current!.width / box.width
    return { x: (e.clientX - box.left) * scale, y: (e.clientY - box.top) * scale }
  }
  const start = (e: PointerEvent) => {
    const el = canvas.current!
    if (!drawn) {
      el.width = el.offsetWidth * 2
      el.height = el.offsetHeight * 2
    }
    el.setPointerCapture(e.pointerId)
    last.current = { ...at(e), width: 5 }
    setDrawn(true)
  }
  const move = (e: PointerEvent) => {
    if (!last.current) return
    const ctx = canvas.current!.getContext('2d')!
    ctx.strokeStyle = getComputedStyle(canvas.current!).color
    ctx.lineCap = 'round'
    for (const point of e.nativeEvent.getCoalescedEvents?.() ?? [e.nativeEvent]) {
      const a: { x: number; y: number; width: number } = last.current
      const b = at(point as unknown as PointerEvent)
      // A slow pen leaves a thicker line.
      const speed = Math.hypot(b.x - a.x, b.y - a.y)
      const width: number = a.width + (clamp(9 - speed * 0.18, 2.5, 9) - a.width) * 0.25
      ctx.lineWidth = width
      ctx.beginPath()
      ctx.moveTo(a.x, a.y)
      ctx.lineTo(b.x, b.y)
      ctx.stroke()
      last.current = { ...b, width }
    }
  }
  const stop = () => {
    last.current = null
  }
  return (
    <div className={s.sketch}>
      <canvas ref={canvas} onPointerDown={start} onPointerMove={move} onPointerUp={stop} onPointerCancel={stop} aria-label="Draw here" />
      {!drawn && (
        <svg viewBox="0 0 240 90" aria-hidden="true">
          <path pathLength="1" d="M12 62C28 20 44 20 46 46S70 78 80 44S104 18 110 46S132 74 144 44S168 24 176 46S200 66 228 34" />
        </svg>
      )}
      {drawn && (
        <button
          type="button"
          onClick={() => {
            canvas.current!.getContext('2d')!.clearRect(0, 0, canvas.current!.width, canvas.current!.height)
            setDrawn(false)
          }}
        >
          Clear
        </button>
      )}
    </div>
  )
}
