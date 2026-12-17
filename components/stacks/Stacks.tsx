'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { usePathname } from 'next/navigation'
import type { Stack } from '@/lib/stacks'
import { parsePath, pilesBy, views, type Pile, type ViewId } from '@/lib/views'
import { site } from '@/lib/site'
import Canvas, { isPlain } from './Canvas'
import Dock from './Dock'
import Reader, { type ReaderHandle } from './Reader'
import { FLAT, flyFrom, placesOf, poseOf, type Pose } from './motion'
import styles from './stacks.module.css'

// How long each year takes when the canvas first fills up. The stylesheet uses the same number.
const YEAR = 130

const homeOf = (view: ViewId) => views.find((v) => v.id === view)!.path
const isCalm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

export default function Stacks({ stacks }: { stacks: Stack[] }) {
  const pathname = usePathname()
  const start = parsePath(pathname) ?? { view: 'project' as const, id: null }
  const [view, setView] = useState<ViewId>(start.view)
  const [openId, setOpenId] = useState(start.id)
  const [leaving, setLeaving] = useState(false)
  const [restacked, setRestacked] = useState(false)
  const [sheet, setSheet] = useState(0)
  const from = useRef<Pose | null>(null)
  const reader = useRef<ReaderHandle | null>(null)
  const root = useRef<HTMLDivElement | null>(null)
  const board = useRef<HTMLDivElement | null>(null)
  const now = useRef(start)

  const all = useMemo(
    () => Object.fromEntries(views.map((v) => [v.id, pilesBy(v.id, stacks)])) as Record<ViewId, Pile[]>,
    [stacks],
  )
  const open = all[view].find((p) => p.id === openId)

  // ---- Time ----

  const { years, bars } = useMemo(() => {
    const starts = stacks.flatMap((s) => (s.start ? [s.start] : []))
    const first = Math.min(...starts)
    const years = Array.from({ length: Math.max(...starts) - first + 1 }, (_, i) => first + i)
    // Each bar is as tall as what was started that year, counted in sheets.
    const sheets = [
      ...years.map((y) => stacks.filter((s) => s.start === y).reduce((n, s) => n + s.sheets.length, 0)),
      stacks.filter((s) => !s.start).length,
    ]
    const most = Math.max(...sheets)
    return { years, bars: sheets.map((n) => 0.18 + 0.82 * (n / most)) }
  }, [stacks])
  const today = years.length - 1
  const [time, setTime] = useState(today)
  const [arriving, setArriving] = useState(openId === null)
  const [intro, setIntro] = useState<number | null>(null)
  const timer = useRef<ReturnType<typeof setInterval> | undefined>(undefined)
  const label = (i: number) => (i === today ? 'Now' : i > today ? 'Next' : String(years[i]))

  // On the first visit the canvas fills up from the first year to now.
  useEffect(() => {
    if (!arriving) return
    if (isCalm()) return setArriving(false)
    // The stacks start landing before this script runs, so pick the count up where they are.
    const landing = root.current?.querySelector('[data-card]')?.getAnimations()[0]
    let i = Math.floor(Number(landing?.currentTime ?? Infinity) / YEAR)
    if (i >= today) return setArriving(false)
    setIntro(i)
    timer.current = setInterval(() => {
      i += 1
      if (i <= today) return setIntro(i)
      clearInterval(timer.current)
      setIntro(null)
      setTimeout(() => setArriving(false), 900)
    }, YEAR)
    return () => clearInterval(timer.current)
    // Runs once, on arrival.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const settle = () => {
    clearInterval(timer.current)
    setIntro(null)
    setArriving(false)
  }

  // On a screen where the canvas scrolls, bring what exists that year into view.
  const scrub = (i: number) => {
    clearInterval(timer.current)
    flushSync(() => {
      setIntro(null)
      setTime(i)
    })
    if (document.documentElement.scrollHeight < window.innerHeight * 1.5) return
    const first = root.current?.querySelector('li:not([data-ahead], [data-dim])')
    if (!first) return
    const top = i >= today ? 0 : first.getBoundingClientRect().top + window.scrollY - window.innerHeight * 0.3
    window.scrollTo({ top, behavior: isCalm() ? 'instant' : 'smooth' })
  }

  // ---- Stacking another way, opening and closing ----

  const restack = useCallback((next: ViewId, animate: boolean) => {
    if (now.current.view === next) return
    const before = animate ? placesOf(board.current!) : null
    now.current = { view: next, id: null }
    flushSync(() => {
      settle()
      setRestacked(true)
      setOpenId(null)
      setView(next)
    })
    document.title = next === 'project' ? site.name : `By ${next} · ${site.name}`
    if (before) flyFrom(board.current!, before)
  }, [])

  const show = useCallback(
    (id: string, animate: boolean) => {
      now.current = { ...now.current, id }
      from.current = animate && !window.matchMedia(FLAT).matches ? poseOf(id) : null
      flushSync(() => {
        settle()
        setSheet(0)
        setLeaving(false)
        setOpenId(id)
      })
      document.title = `${all[now.current.view].find((p) => p.id === id)?.name} · ${site.name}`
      root.current?.querySelector<HTMLElement>('[data-reader] h1')?.focus({ preventScroll: true })
    },
    [all],
  )

  const hide = useCallback(async (animate: boolean) => {
    const { view, id } = now.current
    if (!id) return
    now.current = { view, id: null }
    document.title = view === 'project' ? site.name : `By ${view} · ${site.name}`
    if (animate) {
      const to = poseOf(id)
      setLeaving(true)
      if (to) await reader.current?.leave(to)
    }
    // Picked up again, or something else opened, while it was on its way back.
    if (now.current.id || now.current.view !== view) return
    flushSync(() => {
      setLeaving(false)
      setOpenId(null)
    })
    root.current?.querySelector<HTMLElement>(`[data-stack="${id}"]`)?.focus({ preventScroll: true })
  }, [])

  // Goes where an address points, from wherever we are.
  const goTo = useCallback(
    async (view: ViewId, id: string | null, animate: boolean) => {
      if (now.current.view === view && now.current.id === id) return
      if (now.current.id) await hide(animate)
      if (now.current.view !== view) restack(view, animate && !id)
      if (id && all[view].some((p) => p.id === id)) show(id, animate)
    },
    [all, hide, restack, show],
  )

  // Back and forward. Skip our movement if the browser already drew its own (a swipe).
  useEffect(() => {
    const onPop = (e: PopStateEvent) => {
      const to = parsePath(window.location.pathname)
      if (to) goTo(to.view, to.id, !e.hasUAVisualTransition)
    }
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [goTo])

  const pickUp = (id: string) => {
    window.history.pushState({ fromDesk: true }, '', all[view].find((p) => p.id === id)!.path)
    show(id, true)
  }

  // From one stack straight to another it led to.
  const follow = (id: string) => {
    window.history.pushState(null, '', `/stacks/${id}`)
    goTo('project', id, true)
  }

  const putBack = useCallback(() => {
    if (!now.current.id) return
    if (window.history.state?.fromDesk) return window.history.back()
    window.history.pushState(null, '', homeOf(now.current.view))
    hide(true)
  }, [hide])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && putBack()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [putBack])

  const reading = open && !leaving
  const shownTime = intro ?? time
  const bigYear = intro !== null || time < today ? label(shownTime) : null
  const total = open ? open.cards.length + 1 : 0

  return (
    <div ref={root}>
      <Canvas
        ref={board}
        view={view}
        piles={all[view]}
        year={years[Math.min(time, today)]}
        showNext={time >= today}
        onlyNext={time > today}
        first={years[0]}
        bigYear={bigYear}
        openId={openId}
        away={Boolean(reading)}
        arriving={arriving}
        restacked={restacked}
        onOpen={pickUp}
      >
        <nav className={styles.ways} aria-label="Stack by" style={{ '--at': views.findIndex((v) => v.id === view) } as React.CSSProperties}>
          {views.map((v) => (
            <a
              key={v.id}
              href={v.path}
              aria-current={v.id === view ? 'page' : undefined}
              onClick={(e) => {
                if (!isPlain(e)) return
                e.preventDefault()
                if (v.id === view) return
                window.history.pushState(null, '', v.path)
                restack(v.id, true)
              }}
            >
              {v.label}
            </a>
          ))}
        </nav>
      </Canvas>
      {open && (
        <>
          <div className={styles.scrim} data-leaving={leaving ? '' : undefined} />
          <Reader key={open.id} ref={reader} pile={open} grouped={view !== 'project'} from={from.current} onSheet={setSheet} onFollow={follow} />
        </>
      )}
      {reading ? (
        <Dock
          name="Sheet"
          bars={Array.from({ length: total }, () => 0.8)}
          value={sheet}
          label={sheet === total - 1 ? 'End' : `${sheet + 1}`}
          spoken={open.cards[sheet]?.title ?? 'Where it went'}
          onChange={(i) => reader.current?.go(i)}
          before={
            <a
              href={homeOf(view)}
              className={styles.round}
              aria-label="Put it back"
              onClick={(e) => {
                if (!isPlain(e)) return
                e.preventDefault()
                putBack()
              }}
            >
              <svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true">
                <path d="M5 5 15 15M15 5 5 15" />
              </svg>
            </a>
          }
          after={
            view === 'project' ? (
              <a href={`/stacks/${open.id}.md`} className={styles.round} aria-label="Read as text" title="Read as text">
                <svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true">
                  <path d="M4 5H16M4 10H16M4 15H11" />
                </svg>
              </a>
            ) : (
              <span className={styles.round} aria-hidden="true" />
            )
          }
        />
      ) : (
        <Dock
          name="Year"
          bars={bars}
          value={shownTime}
          label={label(shownTime)}
          spoken={label(shownTime)}
          onChange={scrub}
        />
      )}
    </div>
  )
}
