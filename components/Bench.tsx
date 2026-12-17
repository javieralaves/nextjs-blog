'use client'

import Link from 'next/link'
import { useCallback, useEffect, useRef, useState, type ComponentType, type CSSProperties } from 'react'
import { ChairSketch, Coffee, Notebook, Phone, Polaroid, RaceBib, Robot, Stamp, StarChart } from './objects'
import { setTheme } from './theme'
import { site } from '@/lib/site'
import styles from './Bench.module.css'

type Item = {
  id: string
  label: string
  kicker: string
  title: string
  body: string
  Art: ComponentType
  // Placement on the mat, in percent of the bench, plus a resting tilt.
  x: number
  y: number
  w: number
  tilt: number
  link?: { href: string; label: string; external?: boolean }
  action?: 'lights'
}

const items: Item[] = [
  {
    id: 'notebook',
    label: 'Notebook: writing',
    kicker: 'Writing',
    title: 'Field notes',
    body: 'Essays on design, product and building things that last. The notebook sat in a drawer for a few years; it is open again.',
    Art: Notebook,
    x: 5, y: 9, w: 19, tilt: -6,
    link: { href: '/writing', label: 'Read the notes' },
  },
  {
    id: 'phone',
    label: 'Phone: what I work on now',
    kicker: 'Now',
    title: 'Superfocus',
    body: 'At Sparkle I design Superfocus, software that helps people decide what matters, protect time for it and follow through. Most of my thinking about AI, coaching and personal software ends up here.',
    Art: Phone,
    x: 29, y: 6, w: 11.5, tilt: 5,
    link: { href: site.links.superfocus, label: 'Visit Superfocus', external: true },
  },
  {
    id: 'polaroid',
    label: 'Polaroid: about me',
    kicker: 'About',
    title: 'Hi, I’m Javi',
    body: 'Designer, developer and writer based in Madrid, travelling often. I care about ambitious, carefully made work, and a life with room for it.',
    Art: Polaroid,
    x: 46, y: 7, w: 14, tilt: -3,
    link: { href: '/about', label: 'More about me' },
  },
  {
    id: 'robot',
    label: 'Robot: my work',
    kicker: 'Work',
    title: 'A decade at the frontier',
    body: 'A robot that teaches kids to code, DAOs, tokenised real estate, onchain finance, AI coaching. Every one of them was new, and every one had to feel trustworthy before anyone would use it.',
    Art: Robot,
    x: 68, y: 5, w: 15, tilt: 6,
    link: { href: '/work', label: 'See the work' },
  },
  {
    id: 'stamp',
    label: 'Stamp: Capacity Labs',
    kicker: 'Studio',
    title: 'Capacity Labs',
    body: 'An independent research, design and software studio in Madrid. Product experiments, editorial work, and a lot of research into living in this city.',
    Art: Stamp,
    x: 85, y: 30, w: 13, tilt: -7,
    link: { href: site.links.capacityLabs, label: 'Visit the studio', external: true },
  },
  {
    id: 'chair',
    label: 'Graph paper: furniture sketches',
    kicker: 'Off the clock',
    title: 'Furniture sketches',
    body: 'Not everything I design is software. I sketch furniture and physical objects, and I would like more of them to make it off the paper.',
    Art: ChairSketch,
    x: 4, y: 56, w: 21, tilt: 3,
  },
  {
    id: 'coffee',
    label: 'Coffee cup',
    kicker: 'Off the clock',
    title: 'Coffee',
    body: 'Home barista. Dialling in a shot is a small daily lesson in craft: change one thing, taste, adjust.',
    Art: Coffee,
    x: 29, y: 62, w: 11, tilt: 0,
  },
  {
    id: 'bib',
    label: 'Race bib: running',
    kicker: 'Off the clock',
    title: '21.1 km',
    body: 'Half marathons, daily walks, padel with friends. And karting, and a lot of Formula 1.',
    Art: RaceBib,
    x: 44, y: 56, w: 17, tilt: -5,
  },
  {
    id: 'stars',
    label: 'Star chart: turn the lights off',
    kicker: 'Night mode',
    title: 'The sky over Madrid',
    body: 'Turn the lights off and the background becomes the real sky over Madrid, computed for this minute. The bright stars and constellation lines are where they actually are right now.',
    Art: StarChart,
    x: 70, y: 52, w: 15.5, tilt: 4,
    action: 'lights',
  },
]

export default function Bench() {
  const [open, setOpen] = useState<Item | null>(null)
  const lastTrigger = useRef<HTMLButtonElement | null>(null)
  const panelRef = useRef<HTMLDivElement | null>(null)

  const close = useCallback(() => {
    setOpen(null)
    lastTrigger.current?.focus()
  }, [])

  useEffect(() => {
    if (!open) return
    panelRef.current?.focus()
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, close])

  return (
    <div className={styles.wrap}>
      <div className={styles.mat} data-open={open ? '' : undefined}>
        <div className={styles.rulerTop} aria-hidden="true" />
        <div className={styles.rulerLeft} aria-hidden="true" />
        <span className={styles.matLabel} aria-hidden="true">the workshop — pick something up</span>
        <ul className={styles.items}>
          {items.map((item, i) => (
            <li
              key={item.id}
              className={styles.item}
              style={
                {
                  '--x': `${item.x}%`,
                  '--y': `${item.y}%`,
                  '--w': `${item.w}%`,
                  '--tilt': `${item.tilt}deg`,
                  '--i': i,
                } as CSSProperties
              }
            >
              <button
                type="button"
                className={styles.object}
                aria-label={item.label}
                aria-expanded={open?.id === item.id}
                aria-controls="bench-panel"
                data-active={open?.id === item.id ? '' : undefined}
                onClick={(e) => {
                  lastTrigger.current = e.currentTarget
                  setOpen(open?.id === item.id ? null : item)
                }}
              >
                <item.Art />
              </button>
              <span className={styles.caption} aria-hidden="true">
                {item.kicker === 'Off the clock' ? item.title : item.kicker}
              </span>
            </li>
          ))}
        </ul>
      </div>

      <div
        id="bench-panel"
        ref={panelRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="false"
        aria-label={open?.title ?? 'Details'}
        className={styles.panel}
        data-visible={open ? '' : undefined}
        hidden={!open}
      >
        {open && (
          <div className={styles.tag} key={open.id}>
            <span className={styles.hole} aria-hidden="true" />
            <p className={styles.kicker}>{open.kicker}</p>
            <h2 className={styles.title}>{open.title}</h2>
            <p className={styles.body}>{open.body}</p>
            <div className={styles.actions}>
              {open.link &&
                (open.link.external ? (
                  <a className={styles.cta} href={open.link.href} target="_blank" rel="noreferrer">
                    {open.link.label} ↗
                  </a>
                ) : (
                  <Link className={styles.cta} href={open.link.href}>
                    {open.link.label} →
                  </Link>
                ))}
              {open.action === 'lights' && (
                <button
                  type="button"
                  className={styles.cta}
                  onClick={() => {
                    const next = document.documentElement.dataset.theme === 'night' ? 'day' : 'night'
                    setTheme(next)
                  }}
                >
                  Toggle the lights
                </button>
              )}
              <button type="button" className={styles.put} onClick={close}>
                Put it down
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
