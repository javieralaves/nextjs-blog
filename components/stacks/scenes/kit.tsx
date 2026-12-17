'use client'

import { useCallback, useEffect, useRef, useState, type PointerEvent, type RefObject } from 'react'
import type { Card } from '@/lib/views'
import { FLAT } from '../motion'
import s from './scenes.module.css'

// Each scene is a small working thing about the sheet it sits on. It illustrates
// the words and never adds facts to them. This file is what they share.

export type SceneProps = { card: Card }

export const isCalm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
export const times = <T,>(n: number, make: (i: number) => T) => Array.from({ length: n }, (_, i) => make(i))
export const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))

// The same scatter every time, on the server and in the browser.
export function noise(i: number) {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453
  // Rounded, because the server and the browser disagree about the last digits of a sine.
  return Math.round((x - Math.floor(x)) * 1000) / 1000
}

// Whether this sheet is the one being read. Nothing moves on the others.
export function useFront(ref: RefObject<Element | null>) {
  const [front, setFront] = useState(false)
  useEffect(() => {
    const li = ref.current?.closest('li')
    if (!li) return
    const flat = window.matchMedia(FLAT)
    const read = () => setFront(flat.matches || li.hasAttribute('data-front'))
    read()
    const observer = new MutationObserver(read)
    observer.observe(li, { attributes: true, attributeFilter: ['data-front'] })
    flat.addEventListener('change', read)
    return () => {
      observer.disconnect()
      flat.removeEventListener('change', read)
    }
  }, [ref])
  return front
}

// Runs once, the first time the sheet comes to the front.
export function useReveal(ref: RefObject<Element | null>, run: () => void, delay = 700) {
  const front = useFront(ref)
  const done = useRef(false)
  useEffect(() => {
    if (!front || done.current) return
    const timer = setTimeout(
      () => {
        done.current = true
        run()
      },
      isCalm() ? 0 : delay,
    )
    return () => clearTimeout(timer)
    // Only the arrival matters, not what `run` closes over.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [front, delay])
  return front
}

// A value that plays from one end to the other once, to show it moves. Then it's yours.
export function usePlay(ref: RefObject<Element | null>, from: number, to: number, duration = 1300) {
  const [value, setValue] = useState(from)
  const frame = useRef(0)
  const touched = useRef(false)
  const front = useReveal(ref, () => {
    if (touched.current) return
    if (isCalm()) return setValue(to)
    const start = performance.now()
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / duration)
      setValue(from + (to - from) * (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2))
      if (t < 1) frame.current = requestAnimationFrame(step)
    }
    frame.current = requestAnimationFrame(step)
  })
  useEffect(() => () => cancelAnimationFrame(frame.current), [])
  const take = useCallback((v: number) => {
    touched.current = true
    cancelAnimationFrame(frame.current)
    setValue(v)
  }, [])
  return [value, take, front] as const
}

// Ticks while the sheet is in front.
export function useTick(on: boolean, ms: number, tick: () => void) {
  const latest = useRef(tick)
  useEffect(() => {
    latest.current = tick
  })
  useEffect(() => {
    if (!on || isCalm()) return
    const timer = setInterval(() => latest.current(), ms)
    return () => clearInterval(timer)
  }, [on, ms])
}

// A real range input over the whole scene, so dragging anywhere works, and so do the arrow keys.
export function Drag({ label, value, onChange, min = 0, max = 100 }: { label: string; value: number; onChange: (v: number) => void; min?: number; max?: number }) {
  return (
    <input
      className={s.drag}
      type="range"
      min={min}
      max={max}
      step="any"
      value={value}
      aria-label={label}
      onChange={(e) => onChange(Number(e.target.value))}
    />
  )
}

export type Frame = {
  ctx: CanvasRenderingContext2D
  w: number
  h: number
  // Seconds since the sheet came to the front, and since the last frame.
  t: number
  dt: number
  ink: string
  // Where the pointer is. `on` eases between 0 and 1 as it comes and goes.
  pointer: { x: number; y: number; on: number; over: boolean; dx: number; down: boolean }
}

// A canvas that is sharp on any screen, only runs while in front, and knows the pointer.
export function Canvas({ draw, className, onTap }: { draw: (f: Frame) => void; className?: string; onTap?: () => void }) {
  const ref = useRef<HTMLCanvasElement | null>(null)
  const front = useFront(ref)
  const latest = useRef(draw)
  const pointer = useRef<Frame['pointer']>({ x: 0, y: 0, on: 0, over: false, dx: 0, down: false })
  useEffect(() => {
    latest.current = draw
  })

  useEffect(() => {
    const canvas = ref.current!
    const ctx = canvas.getContext('2d')!
    const ink = getComputedStyle(canvas).color
    const calm = isCalm()
    let frame = 0
    let last = 0
    let t = 0
    const paint = (now: number) => {
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0
      last = now
      t = calm ? 6 : t + dt
      const p = pointer.current
      p.on += ((p.over ? 1 : 0) - p.on) * (calm ? 1 : 0.12)
      const scale = canvas.width / (canvas.offsetWidth || 1)
      ctx.setTransform(scale, 0, 0, scale, 0, 0)
      ctx.clearRect(0, 0, canvas.offsetWidth, canvas.offsetHeight)
      latest.current({ ctx, w: canvas.offsetWidth, h: canvas.offsetHeight, t, dt, ink, pointer: p })
      p.dx = 0
    }
    const loop = (now: number) => {
      paint(now)
      frame = requestAnimationFrame(loop)
    }
    const fit = () => {
      const scale = Math.min(2, window.devicePixelRatio || 1)
      canvas.width = canvas.offsetWidth * scale
      canvas.height = canvas.offsetHeight * scale
      if (!frame) paint(performance.now())
    }
    const observer = new ResizeObserver(fit)
    observer.observe(canvas)
    if (front && !calm) frame = requestAnimationFrame(loop)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [front])

  const move = (e: PointerEvent) => {
    // The sheet may be scaled down to fit, so measure against its real size.
    const box = ref.current!.getBoundingClientRect()
    const scale = box.width / ref.current!.offsetWidth || 1
    const p = pointer.current
    const x = (e.clientX - box.left) / scale
    p.dx += p.over ? x - p.x : 0
    p.x = x
    p.y = (e.clientY - box.top) / scale
    p.over = true
  }
  const leave = () => {
    pointer.current.over = false
    pointer.current.down = false
  }
  return (
    <canvas
      ref={ref}
      className={`${s.canvas} ${className ?? ''}`}
      aria-hidden="true"
      onPointerMove={move}
      onPointerDown={(e) => {
        move(e)
        pointer.current.down = true
      }}
      onPointerUp={(e) => {
        pointer.current.down = false
        if (e.pointerType !== 'mouse') pointer.current.over = false
      }}
      onPointerLeave={leave}
      onPointerCancel={leave}
      onClick={onTap}
    />
  )
}
