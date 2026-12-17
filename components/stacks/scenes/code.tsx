'use client'

import { useRef, useState, type CSSProperties } from 'react'
import { Canvas, Drag, times, useFront, usePlay, useTick, type SceneProps } from './kit'
import s from './scenes.module.css'

const vars = (v: Record<string, string | number>) => v as CSSProperties

// ---- A trade that only closes when it goes all the way round ----

export function TradeLoop() {
  const ref = useRef<HTMLDivElement | null>(null)
  const [agents, setAgents] = useState(3)
  const [step, setStep] = useState(0)
  const front = useFront(ref)
  useTick(front, 1700, () => setStep((n) => n + 1))
  return (
    <button
      ref={ref as never}
      type="button"
      className={s.trade}
      aria-label={`${agents} agents trading. Add one more`}
      onClick={() => setAgents(agents === 6 ? 3 : agents + 1)}
    >
      <svg viewBox="-150 -110 300 220" aria-hidden="true">
        <circle r="78" className={s.ring} />
        <g key={agents}>
          {times(agents, (i) => (
            <g key={i} className={s.agent} style={vars({ '--turn': `${(i * 360) / agents - 90}deg` })}>
              <circle r="25" />
              <circle r="2.6" cx="-7" cy="-2" />
              <circle r="2.6" cx="7" cy="-2" />
            </g>
          ))}
          {times(agents, (i) => (
            <g key={i} className={s.good} style={vars({ '--turn': `${((i + step) * 360) / agents - 90 + 360 / agents / 2}deg` })}>
              {i % 3 === 0 && <circle r="8" />}
              {i % 3 === 1 && <rect x="-7" y="-7" width="14" height="14" rx="1.5" />}
              {i % 3 === 2 && <path d="M0-9 9 7H-9Z" />}
            </g>
          ))}
        </g>
      </svg>
    </button>
  )
}

// ---- The four apps ----

export function Suite() {
  const [budget, setBudget] = useState(2)
  const [vote, setVote] = useState<null | boolean>(null)
  const [done, setDone] = useState(1)
  const [coins, setCoins] = useState(3)
  return (
    <div className={s.suite}>
      <button type="button" onClick={() => setBudget((budget + 1) % 4)} aria-label="Budgets: share it out differently">
        <svg viewBox="0 0 60 60" aria-hidden="true">
          <circle cx="30" cy="30" r="21" className={s.dial} />
          <circle cx="30" cy="30" r="21" pathLength="100" className={s.dialed} style={{ strokeDashoffset: 100 - [25, 45, 62, 84][budget] }} />
        </svg>
        <span>Budgets</span>
      </button>
      <div>
        <p className={s.ballot}>
          <button type="button" aria-pressed={vote === true} onClick={() => setVote(vote === true ? null : true)}>
            Yes
          </button>
          <button type="button" aria-pressed={vote === false} onClick={() => setVote(vote === false ? null : false)}>
            No
          </button>
          <i style={vars({ '--yes': vote === null ? 0.5 : vote ? 0.68 : 0.32 })} />
        </p>
        <span>Voting</span>
      </div>
      <button type="button" onClick={() => setDone((done + 1) % 4)} aria-label="Projects: move a task along">
        <p className={s.columns} aria-hidden="true">
          {times(3, (i) => (
            <i key={i} style={vars({ '--col': i < done ? 1 : 0, '--row': i < done ? done - 1 - i : i - done })} data-done={i < done ? '' : undefined} />
          ))}
        </p>
        <span>Projects</span>
      </button>
      <button type="button" onClick={() => setCoins(coins === 7 ? 1 : coins + 1)} aria-label="Rewards: add one">
        <p className={s.coins} aria-hidden="true">
          {times(coins, (i) => (
            <i key={i} style={vars({ '--i': i })} />
          ))}
        </p>
        <span>Rewards</span>
      </button>
    </div>
  )
}

// ---- One dot per commit. Ten of them are hollow: those are Ignacio’s ----

export function Commits() {
  return (
    <Canvas
      draw={({ ctx, w, h, t, ink, pointer }) => {
        const total = 277
        const cols = Math.ceil(Math.sqrt((total * (w - 40)) / (h - 40)))
        const gap = (w - 40) / cols
        const rows = Math.ceil(total / cols)
        ctx.fillStyle = ctx.strokeStyle = ink
        ctx.lineWidth = 1.4
        for (let i = 0; i < total; i++) {
          const x = 20 + ((i % cols) + 0.5) * gap
          const y = h / 2 + (Math.floor(i / cols) + 0.5 - rows / 2) * gap
          const born = Math.min(1, Math.max(0, (t - i * 0.006) * 4))
          const far = Math.hypot(x - pointer.x, y - pointer.y)
          const near = pointer.on * Math.exp(-((far / 46) ** 2))
          const wave = 0.1 * Math.sin(t * 1.6 - i * 0.09)
          const r = gap * (0.25 + wave * 0.35 + near * 0.3) * born
          ctx.beginPath()
          ctx.arc(x, y, Math.max(0, i < 267 ? r : r - 0.7), 0, 7)
          if (i < 267) ctx.fill()
          else ctx.stroke()
        }
      }}
    />
  )
}

// ---- The scorer, working. In beach volleyball you switch sides every seven points ----

export function Scorer() {
  const [score, setScore] = useState([4, 2])
  const total = score[0] + score[1]
  const swapped = Math.floor(total / 7) % 2 === 1
  const soon = 7 - (total % 7)
  return (
    <div className={s.scorer} data-swapped={swapped ? '' : undefined}>
      {score.map((n, i) => (
        <button key={i} type="button" aria-label={`Point for team ${i + 1}, now ${n}`} onClick={() => setScore(score.map((v, k) => v + (k === i ? 1 : 0)))}>
          <span key={n}>{n}</span>
        </button>
      ))}
      <p aria-live="polite">
        {total > 0 && soon === 7 ? 'Switch sides' : times(7, (i) => <i key={i} data-on={i < 7 - soon ? '' : undefined} />)}
      </p>
    </div>
  )
}

// ---- The app on each date in its history ----

export function History({ card }: SceneProps) {
  const ref = useRef<HTMLDivElement | null>(null)
  const last = card.rows.length - 1
  const [at, setAt] = useState(0)
  const own = useRef(false)
  const front = useFront(ref)
  useTick(front && at < last, 900, () => !own.current && setAt((n) => Math.min(last, n + 1)))
  const has = (i: number) => (at >= i ? '' : undefined)
  return (
    <div ref={ref} className={s.history}>
      <div className={s.phone} aria-hidden="true">
        <span data-on={has(6)} className={s.bell} />
        <span data-on={has(0)} className={s.match}>
          <i />
          <i />
          <i />
          <i data-on={has(2)} />
          <b data-on={has(3)} />
        </span>
        <span data-on={has(4)} className={s.stars}>
          {times(5, (i) => (
            <svg key={i} viewBox="0 0 12 12">
              <path d="m6 1 1.6 3.3 3.6.5-2.6 2.5.6 3.6L6 9.2l-3.2 1.7.6-3.6L.8 4.8l3.6-.5Z" />
            </svg>
          ))}
        </span>
        <span data-on={has(1)} className={s.days}>
          {times(7, (i) => (
            <i key={i} data-on={i === 5 ? '' : undefined} />
          ))}
        </span>
        <span data-on={has(0)} data-gone={has(5)} className={s.ranks}>
          {times(3, (i) => (
            <i key={i} style={{ width: `${88 - i * 18}%` }} />
          ))}
        </span>
      </div>
      <ol>
        {card.rows.map((r, i) => (
          <li key={r.label}>
            <button
              type="button"
              data-past={i <= at ? '' : undefined}
              aria-current={i === at ? 'step' : undefined}
              onClick={() => {
                own.current = true
                setAt(i)
              }}
            >
              <span>{r.value}</span>
              {r.label}
            </button>
          </li>
        ))}
      </ol>
    </div>
  )
}

// ---- The review, before and after. Drag the edge across ----

const Grid = ({ cols, gap }: { cols: number; gap: number }) => (
  <span className={s.cardGrid} style={{ gridTemplateColumns: `repeat(${cols}, 1fr)`, gap }}>
    {times(cols * 2, (i) => (
      <i key={i}>
        <b />
        <u />
        <u />
      </i>
    ))}
  </span>
)

export function Review() {
  const ref = useRef<HTMLDivElement | null>(null)
  const [at, setAt] = usePlay(ref, 92, 46, 1700)
  return (
    <div ref={ref} className={s.review} style={vars({ '--at': `${at}%` })}>
      <div data-after="">
        <Grid cols={4} gap={16} />
      </div>
      <div data-before="">
        <Grid cols={3} gap={32} />
      </div>
      <span className={s.edge} aria-hidden="true">
        <svg viewBox="0 0 24 24" width="18" height="18">
          <path d="M9 7 4 12l5 5M15 7l5 5-5 5" />
        </svg>
      </span>
      <Drag label="Compare before and after" value={at} onChange={setAt} />
    </div>
  )
}
