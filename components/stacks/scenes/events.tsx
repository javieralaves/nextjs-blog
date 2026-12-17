'use client'

import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { Canvas, clamp, isCalm, noise, times, useFront, useReveal } from './kit'
import s from './scenes.module.css'

const vars = (v: Record<string, string | number>) => v as CSSProperties

// ---- Two hundred people finding each other ----

const crowd = times(204, (i) => ({ x: noise(i), y: noise(i + 500), turn: noise(i + 900) * 7, size: 0.75 + noise(i + 70) * 0.6, px: 0, py: 0 }))

export function Crowd() {
  const [together, setTogether] = useState(true)
  const mix = useRef(0)
  return (
    <Canvas
      onTap={() => setTogether(!together)}
      draw={({ ctx, w, h, t, dt, ink, pointer }) => {
        mix.current += ((together && t > 1 ? 1 : 0) - mix.current) * (dt ? 0.022 : 1)
        const m = mix.current
        const r = Math.min(w * 0.36, h * 0.195)
        ctx.fillStyle = ink
        crowd.forEach((p, i) => {
          const turn = i * 2.39996 + t * 0.06
          const far = Math.sqrt((i + 0.5) / crowd.length) * r
          const loose = { x: (p.x * 1.1 - 0.05) * w + Math.sin(t * 0.5 + p.turn) * 14, y: p.y * h * 0.9 + Math.cos(t * 0.4 + p.turn) * 14 }
          // Each person sets off at a slightly different moment.
          const k = clamp(m * 1.5 - p.x * 0.5, 0, 1)
          let x = loose.x + (w / 2 + Math.cos(turn) * far - loose.x) * k
          let y = loose.y + (h * 0.235 + Math.sin(turn) * far - loose.y) * k
          const dx = x - pointer.x
          const dy = y - pointer.y
          const d = Math.hypot(dx, dy) || 1
          const push = pointer.on * 34 * Math.exp(-((d / 54) ** 2))
          p.px += ((dx / d) * push - p.px) * 0.15
          p.py += ((dy / d) * push - p.py) * 0.15
          x += p.px
          y += p.py
          ctx.globalAlpha = 0.45 + 0.55 * k
          ctx.beginPath()
          ctx.arc(x, y, 3.4 * p.size, 0, 7)
          ctx.fill()
        })
        ctx.globalAlpha = 1
      }}
    />
  )
}

// ---- A record you can play with your hand ----

export function Vinyl() {
  const disc = useRef<HTMLDivElement | null>(null)
  const front = useFront(disc)
  const held = useRef<number | null>(null)
  const turn = useRef(0)
  const [playing, setPlaying] = useState(true)

  useEffect(() => {
    if (!front || isCalm()) return
    let frame = 0
    let last = performance.now()
    let speed = 0
    const step = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      // Motors take a moment to get up to speed, and to stop.
      speed += ((playing ? 200 : 0) - speed) * 0.04
      if (held.current === null) turn.current += speed * dt
      disc.current?.style.setProperty('--turn', `${turn.current.toFixed(2)}deg`)
      frame = requestAnimationFrame(step)
    }
    frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame)
  }, [front, playing])

  const angle = (e: React.PointerEvent) => {
    const box = disc.current!.getBoundingClientRect()
    return (Math.atan2(e.clientY - box.top - box.height / 2, e.clientX - box.left - box.width / 2) * 180) / Math.PI
  }
  return (
    <div className={s.vinyl} data-playing={playing ? '' : undefined}>
      <div
        ref={disc}
        className={s.disc}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId)
          held.current = angle(e)
        }}
        onPointerMove={(e) => {
          if (held.current === null) return
          const a = angle(e)
          turn.current += ((a - held.current + 540) % 360) - 180
          held.current = a
          disc.current!.style.setProperty('--turn', `${turn.current.toFixed(2)}deg`)
        }}
        onPointerUp={() => (held.current = null)}
        onPointerCancel={() => (held.current = null)}
      >
        <span>
          <i />
        </span>
      </div>
      <button type="button" className={s.arm} aria-label={playing ? 'Lift the needle' : 'Drop the needle'} aria-pressed={playing} onClick={() => setPlaying(!playing)}>
        <svg viewBox="0 0 60 190" aria-hidden="true">
          <path d="M42 16V104L22 158" />
          <circle cx="42" cy="16" r="13" />
          <path d="M26 146 14 176" strokeWidth="11" />
        </svg>
      </button>
    </div>
  )
}

// ---- Both medals, still swinging ----

function Medal({ name, offset, lead }: { name: string; offset: number; lead?: boolean }) {
  const ref = useRef<HTMLButtonElement | null>(null)
  const front = useFront(ref)
  const swing = useRef({ at: lead ? 16 : -13, speed: 0 })
  useEffect(() => {
    if (!front || isCalm()) return
    let frame = 0
    const step = () => {
      const m = swing.current
      // A pendulum that loses a little each time.
      m.speed += -0.0052 * m.at
      m.speed *= 0.9935
      m.at += m.speed
      ref.current?.style.setProperty('--swing', `${m.at.toFixed(3)}deg`)
      frame = requestAnimationFrame(step)
    }
    frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame)
  }, [front])
  return (
    <button
      ref={ref}
      type="button"
      className={s.medal}
      style={vars({ left: `${offset}%` })}
      aria-label={`${name} award. Give it a push`}
      onPointerMove={(e) => {
        swing.current.speed += clamp(e.movementX * 0.03, -0.5, 0.5)
      }}
      onClick={() => (swing.current.speed += lead ? 2.2 : -2.2)}
    >
      <svg viewBox="0 0 120 290" aria-hidden="true">
        <path d="M34-20 54 170H66L86-20Z" className={s.ribbon} />
        <path d="M52-20 57 170h6L68-20Z" className={s.stripe} />
        <rect x="50" y="162" width="20" height="14" rx="3" className={s.clasp} />
        <circle cx="60" cy="226" r="53" className={s.rimmed} />
        <circle cx="60" cy="226" r="43" className={s.faced} />
        {times(40, (i) => (
          <path key={i} d="M60 184.5v5" transform={`rotate(${i * 9} 60 226)`} className={s.notch} />
        ))}
        <text x="60" y="224">
          {name}
        </text>
        <text x="60" y="239" data-small="">
          award
        </text>
      </svg>
    </button>
  )
}

export const Medals = () => (
  <div className={s.medals}>
    <Medal name="Judges" offset={31} lead />
    <Medal name="Audience" offset={69} />
  </div>
)

// ---- The thesis, bound ----

export function Book() {
  const ref = useRef<HTMLButtonElement | null>(null)
  const [page, setPage] = useState(0)
  const leaves = 5
  useReveal(ref, () => setPage(1), 1000)
  return (
    <button
      ref={ref}
      type="button"
      className={s.book}
      data-page={page}
      style={vars({ '--page': page })}
      aria-label={page === leaves ? 'Close the thesis' : 'Turn the page'}
      onClick={() => setPage(page === leaves ? 0 : page + 1)}
    >
      <span>
        <i className={s.cover} data-back="" />
        {times(leaves, (i) => (
          <i key={i} className={i === 0 ? s.cover : s.page} data-turned={i < page ? '' : undefined} style={vars({ '--i': i, '--up': i < page ? i : leaves - i })}>
            {i === 0 ? (
              <b>
                Public resources
                <br />
                and decentralised AI
                <small>2017</small>
              </b>
            ) : (
              times(9, (n) => <u key={n} style={{ width: `${n % 4 === 3 ? 54 : 88 + noise(i * 9 + n) * 12}%` }} />)
            )}
          </i>
        ))}
      </span>
    </button>
  )
}
