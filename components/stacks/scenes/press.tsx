'use client'

import { useRef } from 'react'
import { Canvas, type Frame } from './kit'

// Printed the way newspapers print a picture: one size of ink, in bigger and smaller dots.

type Draw = (ctx: CanvasRenderingContext2D, w: number, h: number) => void

function Halftone({ picture }: { picture: Draw }) {
  const plate = useRef<{ key: string; tone: Float32Array; cols: number; rows: number } | null>(null)
  const gap = 7.2

  const expose = (w: number, h: number) => {
    const key = `${w}x${h}`
    if (plate.current?.key === key) return plate.current
    // Rows sit half a step apart, so the grid reads at an angle like a real screen.
    const cols = Math.ceil(w / gap) + 1
    const rows = Math.ceil(h / (gap * 0.866)) + 1
    const small = document.createElement('canvas')
    small.width = w
    small.height = h
    const ctx = small.getContext('2d', { willReadFrequently: true })!
    ctx.fillStyle = '#fff'
    ctx.fillRect(0, 0, w, h)
    picture(ctx, w, h)
    const data = ctx.getImageData(0, 0, w, h).data
    const tone = new Float32Array(cols * rows)
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        let sum = 0
        let n = 0
        for (let dy = -2; dy <= 2; dy += 2) {
          for (let dx = -2; dx <= 2; dx += 2) {
            const px = Math.round((x + (y % 2) / 2) * gap + dx)
            const py = Math.round(y * gap * 0.866 + dy)
            if (px < 0 || py < 0 || px >= w || py >= h) continue
            sum += data[(py * w + px) * 4]
            n += 1
          }
        }
        tone[y * cols + x] = n ? 1 - sum / n / 255 : 0
      }
    }
    plate.current = { key, tone, cols, rows }
    return plate.current
  }

  const draw = ({ ctx, w, h, t, ink, pointer }: Frame) => {
    const { tone, cols, rows } = expose(Math.round(w), Math.round(h))
    ctx.fillStyle = ink
    ctx.beginPath()
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const px = (x + (y % 2) / 2) * gap
        const py = y * gap * 0.866
        const inked = Math.min(1, Math.max(0, t * 1.8 - (px / w) * 0.8 - (py / h) * 0.3))
        const near = pointer.on * Math.exp(-(((px - pointer.x) ** 2 + (py - pointer.y) ** 2) / 2600))
        const dark = tone[y * cols + x]
        const r = Math.sqrt(Math.min(1, Math.max(0, dark + near * (0.45 - dark * 0.75)))) * gap * 0.6 * inked
        if (r < 0.35) continue
        ctx.moveTo(px + r, py)
        ctx.arc(px, py, r, 0, 7)
      }
    }
    ctx.fill()
  }
  return <Canvas draw={draw} />
}

const shade = (ctx: CanvasRenderingContext2D, w: number, h: number, from = 0.05, to = 0.38) => {
  const g = ctx.createLinearGradient(0, 0, w * 0.3, h)
  g.addColorStop(0, `rgba(0,0,0,${from})`)
  g.addColorStop(1, `rgba(0,0,0,${to})`)
  ctx.fillStyle = g
  ctx.fillRect(0, 0, w, h)
}

const figure =
  (text: string): Draw =>
  (ctx, w, h) => {
    shade(ctx, w, h)
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    const family = getComputedStyle(document.body).fontFamily
    ctx.font = `800 100px ${family}`
    ctx.letterSpacing = '-5px'
    const size = Math.min((w * 0.88 * 100) / ctx.measureText(text).width, h * 0.8)
    ctx.font = `800 ${size}px ${family}`
    ctx.letterSpacing = `${-size * 0.05}px`
    ctx.fillStyle = '#000'
    ctx.fillText(text, w / 2 - size * 0.02, h / 2 + size * 0.03)
  }

const portrait: Draw = (ctx, w, h) => {
  shade(ctx, w, h, 0.42, 0.12)
  const u = h / 10
  const x = w / 2
  const round = (cx: number, cy: number, rw: number, rh: number, r: number, light: number, dark: number) => {
    const g = ctx.createLinearGradient(cx - rw / 2, cy - rh / 2, cx + rw / 2, cy + rh / 2)
    g.addColorStop(0, `rgb(${light},${light},${light})`)
    g.addColorStop(1, `rgb(${dark},${dark},${dark})`)
    ctx.fillStyle = g
    ctx.beginPath()
    ctx.roundRect(cx - rw / 2, cy - rh / 2, rw, rh, r)
    ctx.fill()
  }
  round(x, u * 1.3, u * 0.35, u * 2, u * 0.1, 90, 20)
  round(x, u * 0.7, u * 0.9, u * 0.9, u * 0.45, 60, 0)
  round(x, u * 4.2, u * 8, u * 4.6, u * 1.6, 255, 150)
  round(x, u * 4.2, u * 6.4, u * 3, u * 1.1, 40, 0)
  round(x - u * 1.5, u * 4.2, u * 1.1, u * 1.5, u * 0.55, 255, 235)
  round(x + u * 1.5, u * 4.2, u * 1.1, u * 1.5, u * 0.55, 255, 235)
  round(x, u * 9.2, u * 6, u * 4.2, u * 1.4, 235, 110)
}

export const Millions = () => <Halftone picture={figure('$64M')} />
export const Seed = () => <Halftone picture={figure('$7.5M')} />
export const Preorder = () => <Halftone picture={portrait} />
