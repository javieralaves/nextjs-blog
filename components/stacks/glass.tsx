'use client'

import { useEffect, useId, useState, type RefObject } from 'react'

// Bends whatever is behind an element along its rounded edge, the way a thick
// piece of glass does. Only Chromium can run an SVG filter on a backdrop, so
// everywhere else the plain frosted blur in the stylesheet stays.

type Options = { bezel: number; bend: number; blur: number }

function edgeMap(w: number, h: number, bezel: number) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')!
  const image = ctx.createImageData(w, h)
  const r = Math.min(w, h) / 2
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      // Distance from the rim, and the direction that points out of it.
      const px = x + 0.5 - w / 2
      const py = y + 0.5 - h / 2
      const cx = Math.max(Math.abs(px) - (w / 2 - r), 0) * Math.sign(px)
      const cy = Math.max(Math.abs(py) - (h / 2 - r), 0) * Math.sign(py)
      const length = Math.hypot(cx, cy) || 1
      const depth = Math.min(Math.max(r - length, 0) / bezel, 1)
      const bend = 1 - Math.sqrt(1 - (1 - depth) ** 2)
      const i = (y * w + x) * 4
      image.data[i] = 127.5 - (cx / length) * bend * 127
      image.data[i + 1] = 127.5 - (cy / length) * bend * 127
      image.data[i + 3] = 255
    }
  }
  ctx.putImageData(image, 0, 0)
  return canvas.toDataURL()
}

export function Refraction({ target, bezel, bend, blur }: Options & { target: RefObject<HTMLElement | null> }) {
  const id = `glass-${useId().replace(/[^a-z0-9]/gi, '')}`
  const [map, setMap] = useState<{ w: number; h: number; url: string } | null>(null)

  useEffect(() => {
    const el = target.current
    if (!el || !('userAgentData' in navigator)) return
    const measure = () => {
      const w = el.offsetWidth
      const h = el.offsetHeight
      if (w && h) setMap({ w, h, url: edgeMap(w, h, bezel) })
    }
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    return () => observer.disconnect()
  }, [target, bezel])

  useEffect(() => {
    if (map && target.current) target.current.style.backdropFilter = `blur(${blur}px) url(#${id}) saturate(1.2)`
  }, [map, target, id, blur])

  if (!map) return null
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
      <filter
        id={id}
        x="0"
        y="0"
        width={map.w}
        height={map.h}
        filterUnits="userSpaceOnUse"
        primitiveUnits="userSpaceOnUse"
        colorInterpolationFilters="sRGB"
      >
        <feImage href={map.url} x="0" y="0" width={map.w} height={map.h} result="edge" preserveAspectRatio="none" />
        <feDisplacementMap in="SourceGraphic" in2="edge" scale={bend} xChannelSelector="R" yChannelSelector="G" />
      </filter>
    </svg>
  )
}
