'use client'

import { useEffect, useRef, useState } from 'react'
import { THEME_EVENT, type Theme } from './theme'

// The real sky over Madrid, right now. Stars are placed with a standard
// equatorial → horizontal conversion and drawn as if you were lying on your
// back looking up: zenith in the middle, north at the top, east on the left.

const MADRID = { lat: 40.4168, lon: -3.7038 }
const rad = Math.PI / 180

type SkyData = { stars: [number, number, number][]; lines: [number, number][][] }

function localSiderealDegrees(date: Date, lon: number) {
  const jd = date.getTime() / 86400000 + 2440587.5
  const gmst = 280.46061837 + 360.98564736629 * (jd - 2451545)
  return (((gmst + lon) % 360) + 360) % 360
}

function project(ra: number, dec: number, lst: number) {
  const lat = MADRID.lat * rad
  const ha = (lst - ra) * rad
  const d = dec * rad
  const sinAlt = Math.sin(d) * Math.sin(lat) + Math.cos(d) * Math.cos(lat) * Math.cos(ha)
  const alt = Math.asin(sinAlt)
  const az = Math.atan2(-Math.sin(ha) * Math.cos(d), Math.cos(lat) * Math.sin(d) - Math.sin(lat) * Math.cos(d) * Math.cos(ha))
  // Stereographic projection from the zenith; the horizon lands on r = 1.
  const r = Math.tan((Math.PI / 2 - alt) / 2)
  return { alt, x: -r * Math.sin(az), y: -r * Math.cos(az) }
}

export default function Sky() {
  const canvas = useRef<HTMLCanvasElement | null>(null)
  const [night, setNight] = useState(false)
  const [stamp, setStamp] = useState('')

  useEffect(() => {
    setNight(document.documentElement.dataset.theme === 'night')
    const onChange = (e: Event) => setNight((e as CustomEvent<Theme>).detail === 'night')
    window.addEventListener(THEME_EVENT, onChange)
    return () => window.removeEventListener(THEME_EVENT, onChange)
  }, [])

  useEffect(() => {
    if (!night || !canvas.current) return
    let data: SkyData | null = null
    let frame = 0
    let minuteTimer = 0
    let cancelled = false
    const el = canvas.current
    const ctx = el.getContext('2d')
    if (!ctx) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    type Placed = { x: number; y: number; size: number; phase: number }
    let placed: Placed[] = []
    let segments: [number, number, number, number][] = []

    const layout = () => {
      if (!data) return
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const w = window.innerWidth
      const h = window.innerHeight
      el.width = w * dpr
      el.height = h * dpr
      el.style.width = `${w}px`
      el.style.height = `${h}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const now = new Date()
      const lst = localSiderealDegrees(now, MADRID.lon)
      const R = Math.hypot(w, h) * 0.62
      const cx = w / 2
      const cy = h / 2
      placed = []
      for (const [ra, dec, mag] of data.stars) {
        const p = project(ra, dec, lst)
        if (p.alt < 0) continue
        placed.push({
          x: cx + p.x * R,
          y: cy + p.y * R,
          size: Math.max(0.45, (5.2 - mag) * 0.5),
          phase: (ra * 13.7 + dec * 7.1) % (Math.PI * 2),
        })
      }
      segments = []
      for (const line of data.lines) {
        for (let i = 1; i < line.length; i++) {
          const a = project(line[i - 1][0], line[i - 1][1], lst)
          const b = project(line[i][0], line[i][1], lst)
          if (a.alt < 0 || b.alt < 0) continue
          segments.push([cx + a.x * R, cy + a.y * R, cx + b.x * R, cy + b.y * R])
        }
      }
      setStamp(
        now.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Madrid' }),
      )
    }

    const draw = (t: number) => {
      ctx.clearRect(0, 0, el.width, el.height)
      ctx.strokeStyle = 'rgba(150, 172, 214, 0.11)'
      ctx.lineWidth = 0.8
      ctx.beginPath()
      for (const [x1, y1, x2, y2] of segments) {
        ctx.moveTo(x1, y1)
        ctx.lineTo(x2, y2)
      }
      ctx.stroke()
      for (const s of placed) {
        const twinkle = reduce ? 1 : 0.78 + 0.22 * Math.sin(t / 900 + s.phase)
        ctx.globalAlpha = Math.min(1, 0.35 + s.size * 0.35) * twinkle
        ctx.fillStyle = '#fdf6e3'
        ctx.beginPath()
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2)
        ctx.fill()
        if (s.size > 2) {
          ctx.globalAlpha = 0.12 * twinkle
          ctx.beginPath()
          ctx.arc(s.x, s.y, s.size * 3.2, 0, Math.PI * 2)
          ctx.fill()
        }
      }
      ctx.globalAlpha = 1
      if (!reduce) frame = requestAnimationFrame(draw)
    }

    import('@/lib/sky-data.json').then((mod) => {
      if (cancelled) return
      data = (mod.default ?? mod) as unknown as SkyData
      layout()
      frame = requestAnimationFrame(draw)
      minuteTimer = window.setInterval(() => {
        layout()
        if (reduce) draw(0)
      }, 60_000)
    })

    const onResize = () => {
      layout()
      if (reduce) draw(0)
    }
    window.addEventListener('resize', onResize)
    return () => {
      cancelled = true
      cancelAnimationFrame(frame)
      clearInterval(minuteTimer)
      window.removeEventListener('resize', onResize)
      ctx.clearRect(0, 0, el.width, el.height)
    }
  }, [night])

  return (
    <>
      <canvas ref={canvas} className="sky" aria-hidden="true" data-on={night ? '' : undefined} />
      {night && stamp && (
        <p className="sky-stamp">
          Sky over Madrid · {stamp} · <span>live</span>
        </p>
      )}
    </>
  )
}
