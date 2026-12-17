'use client'

import { useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import { Icon, marks } from '../icons'
import { Canvas, clamp, Drag, noise, times, useFront, usePlay, useReveal, useTick } from './kit'
import s from './scenes.module.css'

const vars = (v: Record<string, string | number>) => v as CSSProperties

// ---- Protected time: everything else makes way ----

const meetings = [[4, 22], [58, 16], [30, 26], [72, 20], [12, 18], [46, 24]] as const

export function Protected() {
  const ref = useRef<HTMLDivElement | null>(null)
  const [at, setAt] = usePlay(ref, 0, 52)
  const width = 34
  const left = (at / 100) * (100 - width)
  return (
    <div ref={ref} className={s.protected}>
      {meetings.map(([x, w], i) => {
        const before = x + w / 2 < left + width / 2
        const to = before ? Math.min(x, left - w - 2) : Math.max(x, left + width + 2)
        return <i key={i} style={vars({ left: `${to}%`, width: `${w}%`, '--row': i })} />
      })}
      <span className={s.shield} style={{ left: `${left}%`, width: `${width}%` }}>
        <b />
      </span>
      <Drag label="Move the protected time" value={at} onChange={setAt} />
    </div>
  )
}

// ---- Making it legible: a lens over raw data ----

const hex = times(560, (i) => '0123456789abcdef'[Math.floor(noise(i * 1.7) * 16)]).join('')

export function Legible() {
  const ref = useRef<HTMLDivElement | null>(null)
  const move = (e: PointerEvent) => {
    const box = ref.current!.getBoundingClientRect()
    ref.current!.style.setProperty('--x', `${((e.clientX - box.left) / box.width) * 100}%`)
    ref.current!.style.setProperty('--y', `${((e.clientY - box.top) / box.height) * 100}%`)
    ref.current!.dataset.held = ''
  }
  return (
    <div ref={ref} className={s.legible} onPointerMove={move} onPointerDown={move} aria-hidden="true">
      <p>{hex}</p>
      <div>
        <span>money</span>
        <span>trust</span>
        <span>legible</span>
      </div>
      <i />
    </div>
  )
}

// ---- Writing by talking: a voice that settles into lines ----

const words = [26, 14, 34, 20, 10, 30, 16, 24, 12, 30, 22, 8, 28, 18, 32, 14, 20, 26, 10, 24]
const lines: { x: number; y: number; w: number }[] = []
for (let x = 0, y = 0, i = 0; i < words.length; i++) {
  if (x + words[i] > 100) {
    x = 0
    y += 1
  }
  lines.push({ x, y, w: words[i] })
  x += words[i] + 3
}

export function Talk() {
  const ref = useRef<HTMLDivElement | null>(null)
  const [written, setWritten] = useState(false)
  const front = useFront(ref)
  useTick(front, 3400, () => setWritten((w) => !w))
  return (
    <div ref={ref} className={s.talk} data-written={written ? '' : undefined}>
      <div>
        {lines.map(({ x, y, w }, i) => (
          <i
            key={i}
            style={vars({
              '--i': i,
              '--tall': `${(18 + noise(i + 9) * 82 * Math.sin(((i + 1) / 21) * Math.PI)).toFixed(1)}%`,
              left: written ? `${x}%` : `${i * 5 + 1.5}%`,
              top: written ? `${14 + y * 19}%` : '50%',
              width: written ? `${w}%` : '2%',
            })}
          />
        ))}
      </div>
      <button type="button" aria-label={written ? 'Talk' : 'Turn it into text'} onClick={() => setWritten(!written)}>
        <Icon icon={written ? marks.Mic : marks.Quill} size={22} />
      </button>
    </div>
  )
}

// ---- A chat thread that turns into a game ----

const chat = [[6, 8, 46], [48, 22, 44], [6, 36, 34], [30, 50, 62], [6, 64, 52], [56, 78, 36], [6, 88, 40], [44, 4, 30]] as const
const players = [[16, 26], [34, 62], [14, 76], [40, 22], [62, 28], [84, 24], [66, 70], [86, 66]] as const

export function Court() {
  const ref = useRef<HTMLDivElement | null>(null)
  const [playing, setPlaying] = useState(false)
  useReveal(ref, () => setPlaying(true), 1300)
  return (
    <div ref={ref} className={s.court} data-playing={playing ? '' : undefined}>
      <span className={s.lines} />
      {chat.map(([x, y, w], i) => (
        <i
          key={i}
          style={vars(
            playing
              ? { left: `${players[i][0]}%`, top: `${players[i][1]}%`, width: '26px', height: '26px', '--i': i }
              : { left: `${x + w / 2}%`, top: `${y + 5}%`, width: `${w}%`, height: '22px', '--i': i },
          )}
        />
      ))}
      <b />
      <button type="button" aria-label={playing ? 'Back to the chat' : 'Make it a game'} onClick={() => setPlaying(!playing)} />
    </div>
  )
}

// ---- Posting as you build ----

export function InPublic() {
  const ref = useRef<HTMLDivElement | null>(null)
  const front = useFront(ref)
  const [posts, setPosts] = useState([0, 1, 2, 3])
  const [liked, setLiked] = useState<number[]>([1])
  useTick(front, 2600, () => setPosts((p) => [p[0] - 1, ...p.slice(0, 4)]))
  return (
    <div ref={ref} className={s.posts}>
      {posts.map((id, i) => (
        <button
          key={id}
          type="button"
          aria-label="Like this post"
          aria-pressed={liked.includes(id)}
          style={vars({ '--n': i, '--w': `${45 + noise(id + 40) * 45}%` })}
          onClick={() => setLiked((l) => (l.includes(id) ? l.filter((n) => n !== id) : [...l, id]))}
        >
          <i />
          <span>
            <b />
            <b />
          </span>
          <svg viewBox="0 0 24 24" width="20" height="20">
            <path d="M12 20S4 15 4 9a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 6-8 11-8 11Z" />
          </svg>
        </button>
      ))}
    </div>
  )
}

// ---- A course taken together ----

const road = 'M18 150C70 150 70 40 130 40S190 160 250 160S310 50 382 50'

export function Together() {
  const ref = useRef<HTMLDivElement | null>(null)
  const [at, setAt] = usePlay(ref, 12, 100, 2600)
  return (
    <div ref={ref} className={s.together}>
      <svg viewBox="0 0 400 200" aria-hidden="true">
        <path d={road} className={s.road} />
        <path d={road} className={s.walked} pathLength="100" style={{ strokeDashoffset: 100 - at }} />
        {[0, 33, 66, 100].map((stop) => (
          <circle key={stop} r="7" className={s.stop} data-done={at >= stop - 0.5 ? '' : undefined} style={{ offsetPath: `path('${road}')`, offsetDistance: `${stop}%` }} />
        ))}
        {times(6, (i) => (
          <g key={i} className={s.walker} style={vars({ offsetPath: `path('${road}')`, offsetDistance: `${Math.max(0, at - (5 - i) * 5)}%`, '--i': 5 - i })}>
            <circle r="13" />
            <circle r="2" cx="-4" cy="-2" />
            <circle r="2" cx="4" cy="-2" />
          </g>
        ))}
      </svg>
      <Drag label="Walk the course" value={at} onChange={setAt} />
    </div>
  )
}

// ---- A company growing around its first designer ----

export function Hires() {
  const ref = useRef<HTMLDivElement | null>(null)
  const [later, setLater] = useState(false)
  useReveal(ref, () => setLater(true), 1600)
  const people = later ? 52 : 20
  return (
    <div ref={ref} className={s.hires} data-later={later ? '' : undefined}>
      <div>
        {times(52, (i) => {
          // A spiral, so the company grows outwards from where he sat down.
          const turn = i * 2.39996
          const far = Math.sqrt(i) * (later ? 12.4 : 18)
          const design = i === 0 ? 'first' : later && i < 4 ? 'team' : later && i === 4 ? 'maybe' : undefined
          return (
            <i
              key={i}
              data-design={design}
              data-here={i < people ? '' : undefined}
              style={vars({ '--x': `${(Math.cos(turn) * far * 1.5).toFixed(1)}px`, '--y': `${(Math.sin(turn) * far).toFixed(1)}px`, '--i': i })}
            />
          )
        })}
      </div>
      <p className={s.pair}>
        <button type="button" aria-pressed={!later} onClick={() => setLater(false)}>
          First twenty
        </button>
        <button type="button" aria-pressed={later} onClick={() => setLater(true)}>
          Past fifty
        </button>
      </p>
    </div>
  )
}

// ---- A small world, with only a few teams on it ----

const teams = [[0.35, 0.2], [0.5, 1.4], [-0.15, 2.7], [0.1, 4.4]]

export function SmallWorld() {
  const spin = useRef({ at: 0, speed: 0.3 })
  return (
    <Canvas
      className={s.grab}
      draw={({ ctx, w, h, dt, ink, pointer }) => {
        const r = Math.min(w, h) * 0.4
        const s = spin.current
        if (pointer.down) s.speed = dt ? clamp((pointer.dx / r) * (1 / dt), -9, 9) : s.speed
        else s.speed += (0.3 - s.speed) * 0.02
        s.at += s.speed * dt
        ctx.fillStyle = ink
        const point = (lat: number, lon: number) => {
          const x = Math.cos(lat) * Math.sin(lon + s.at)
          const z = Math.cos(lat) * Math.cos(lon + s.at)
          const y = -Math.sin(lat)
          return { x: w / 2 + x * r, y: h / 2 + (y * 0.94 + z * 0.3) * r * 0.98, z: z * 0.95 - y * 0.3 }
        }
        for (let i = 0; i < 620; i++) {
          const lat = Math.asin(1 - (2 * (i + 0.5)) / 620)
          const p = point(lat, i * 2.39996)
          ctx.globalAlpha = p.z > 0 ? 0.16 + p.z * 0.5 : 0.07
          ctx.beginPath()
          ctx.arc(p.x, p.y, p.z > 0 ? 0.8 + p.z * 0.9 : 0.7, 0, 7)
          ctx.fill()
        }
        teams.forEach(([lat, lon], i) => {
          const p = point(lat, lon)
          ctx.globalAlpha = p.z > 0 ? 1 : 0.12
          ctx.beginPath()
          ctx.arc(p.x, p.y, (i === 0 ? 13 : 7) * (0.75 + 0.25 * p.z), 0, 7)
          ctx.fill()
        })
        ctx.globalAlpha = 1
      }}
    />
  )
}

// ---- One thing knocking over the next ----

const steps = ['Thesis', 'Post', 'Lior', 'Eden Block']

export function Dominoes() {
  const ref = useRef<HTMLDivElement | null>(null)
  const [fallen, setFallen] = useState(false)
  useReveal(ref, () => setFallen(true), 1200)
  return (
    <button
      ref={ref as never}
      type="button"
      className={s.dominoes}
      data-fallen={fallen ? '' : undefined}
      aria-label={fallen ? 'Stand them up again' : 'Push the first one'}
      onClick={() => setFallen(!fallen)}
    >
      {steps.map((step, i) => (
        <span key={step} style={vars({ '--i': i, '--back': steps.length - i })} data-last={i === steps.length - 1 ? '' : undefined}>
          <i />
          <b>{step}</b>
        </span>
      ))}
    </button>
  )
}

// ---- A building that becomes tokens ----

const shape = ['...##...', '..####..', '.######.', '########', '.##..##.', '.##..##.', '.######.', '.##..##.', '.##..##.']
const bricks = shape.flatMap((row, y) => [...row].flatMap((c, x) => (c === '#' ? [{ x, y }] : [])))

export function Tokens() {
  const ref = useRef<HTMLDivElement | null>(null)
  const [split, setSplit] = useState(false)
  useReveal(ref, () => setSplit(true), 1500)
  return (
    <button
      ref={ref as never}
      type="button"
      className={s.tokens}
      data-split={split ? '' : undefined}
      aria-label={split ? 'Put the building back' : 'Split the building into tokens'}
      onClick={() => setSplit(!split)}
    >
      {bricks.map(({ x, y }, i) => (
        <i
          key={i}
          style={vars({
            '--x': split ? (i % 10) * 1.55 - 7 : x - 3.5,
            '--y': split ? Math.floor(i / 10) * 1.7 - 2.6 : y - 4,
            '--i': i,
          })}
        />
      ))}
    </button>
  )
}

// ---- Bricks that turn into a robot, one tap at a time ----

type Brick = [x: number, z: number, w: number, dark?: boolean]
const robot: Brick[] = [
  [1, 0, 1], [3, 0, 1], [1, 1, 3], [1, 2, 3], [0, 2, 1], [4, 2, 1], [1, 3, 3], [2, 4, 1, true], [1, 5, 3], [1, 6, 3], [1, 7, 3], [2, 8, 1, true],
]
const U = 25
const H = 17

function BrickShape({ brick: [x, z, w, dark], i }: { brick: Brick; i: number }) {
  // Isometric: x runs down to the right, depth runs up to the right.
  const at = (px: number, d: number, pz: number) => `${(px * 0.87 + d * 0.87) * U},${(px * 0.42 - d * 0.42) * U - pz * H}`
  const poly = (...points: string[]) => points.join(' ')
  return (
    <g className={s.brick} data-dark={dark ? '' : undefined} style={vars({ '--i': i })}>
      <polygon points={poly(at(x, 0, z), at(x + w, 0, z), at(x + w, 0, z + 1), at(x, 0, z + 1))} />
      <polygon points={poly(at(x + w, 0, z), at(x + w, 1, z), at(x + w, 1, z + 1), at(x + w, 0, z + 1))} />
      <polygon points={poly(at(x, 0, z + 1), at(x + w, 0, z + 1), at(x + w, 1, z + 1), at(x, 1, z + 1))} />
      {times(w, (n) => {
        const [cx, cy] = at(x + n + 0.5, 0.5, z + 1).split(',').map(Number)
        return (
          <g key={n}>
            <path d={`M${cx - 8} ${cy}v-5h16v5a8 4 0 0 1-16 0Z`} />
            <ellipse cx={cx} cy={cy - 5} rx="8" ry="4" />
          </g>
        )
      })}
      {z === 6 && w === 3 && (
        <g className={s.eyes}>
          <circle cx={Number(at(x + 0.8, 0, z + 0.5).split(',')[0])} cy={Number(at(x + 0.8, 0, z + 0.5).split(',')[1])} r="4" />
          <circle cx={Number(at(x + 2.2, 0, z + 0.5).split(',')[0])} cy={Number(at(x + 2.2, 0, z + 0.5).split(',')[1])} r="4" />
        </g>
      )}
    </g>
  )
}

export function Bricks() {
  const ref = useRef<HTMLDivElement | null>(null)
  const [count, setCount] = useState(4)
  const front = useFront(ref)
  const own = useRef(false)
  useTick(front && count < robot.length, 520, () => !own.current && setCount((c) => Math.min(robot.length, c + 1)))
  return (
    <button
      ref={ref as never}
      type="button"
      className={s.bricks}
      aria-label={count === robot.length ? 'Start again' : 'Add a brick'}
      onClick={() => {
        own.current = true
        setCount((c) => (c === robot.length ? 2 : c + 1))
      }}
    >
      <svg viewBox="-60 -172 230 246" aria-hidden="true">
        <ellipse cx="66" cy="28" rx="84" ry="26" className={s.floor} />
        {robot.slice(0, count).map((brick, i) => (
          <BrickShape key={i} brick={brick} i={i} />
        ))}
      </svg>
    </button>
  )
}

// ---- An early robot, looking back at you ----

export function RobotFace() {
  const ref = useRef<HTMLButtonElement | null>(null)
  const [happy, setHappy] = useState(false)
  const look = (e: PointerEvent) => {
    const box = ref.current!.getBoundingClientRect()
    ref.current!.style.setProperty('--x', String(clamp(((e.clientX - box.left) / box.width) * 2 - 1, -1, 1)))
    ref.current!.style.setProperty('--y', String(clamp(((e.clientY - box.top) / box.height) * 2 - 1, -1, 1)))
  }
  return (
    <button
      ref={ref}
      type="button"
      className={s.robot}
      data-happy={happy ? '' : undefined}
      aria-label="Say hello to the robot"
      onPointerMove={look}
      onPointerLeave={() => {
        ref.current!.style.setProperty('--x', '0')
        ref.current!.style.setProperty('--y', '0')
      }}
      onClick={() => setHappy(!happy)}
    >
      <span className={s.antenna} />
      <span className={s.head}>
        <span className={s.visor}>
          <i />
          <i />
        </span>
      </span>
      <span className={s.neck} />
      <span className={s.body}>
        <i />
        <i />
        <i />
      </span>
    </button>
  )
}

// ---- Design files, sent by email ----

export function Email() {
  const ref = useRef<HTMLDivElement | null>(null)
  const [sent, setSent] = useState(0)
  return (
    <div ref={ref} className={s.email}>
      <div key={sent} data-again={sent ? '' : undefined}>
        <p>
          <span>To</span> The developer
        </p>
        <p className={s.files}>
          <span data-file="Ps">Photoshop</span>
          <span data-file="Ai">Illustrator</span>
        </p>
        <button type="button" onClick={() => setSent(sent + 1)}>
          Send
        </button>
      </div>
      {sent > 0 && (
        <svg key={`gone-${sent}`} viewBox="0 0 120 80" aria-hidden="true">
          <rect x="1" y="1" width="118" height="78" rx="6" />
          <path d="M3 5 60 46 117 5" />
        </svg>
      )}
    </div>
  )
}

// ---- A bit of everything ----

export function Everything() {
  const [on, setOn] = useState<number | null>(null)
  const tile = (i: number, label: string, art: React.ReactNode) => (
    <button key={label} type="button" aria-pressed={on === i} onClick={() => setOn(on === i ? null : i)} style={vars({ '--i': i })}>
      {art}
      <span>{label}</span>
    </button>
  )
  return (
    <div className={s.everything}>
      {tile(
        0,
        'Graphics',
        <svg viewBox="0 0 120 60">
          <path pathLength="1" d="M10 50C30 0 60 0 60 30S95 60 110 10" />
          <rect x="6" y="46" width="8" height="8" />
          <rect x="106" y="6" width="8" height="8" />
        </svg>,
      )}
      {tile(
        1,
        'Websites',
        <svg viewBox="0 0 60 60">
          <path d="M6 12h48v38H6ZM6 22h48" />
          <path d="M13 31h18M13 39h12" />
          <rect x="38" y="29" width="10" height="13" />
        </svg>,
      )}
      {tile(
        2,
        'Articles',
        <svg viewBox="0 0 60 60">
          <path d="M10 14h26" strokeWidth="5" />
          <path pathLength="1" d="M10 26h40M10 34h36M10 42h40M10 50h22" />
        </svg>,
      )}
      {tile(3, 'Ads', <Icon icon={marks.Megaphone} />)}
      {tile(
        4,
        'Metrics',
        <svg viewBox="0 0 120 60" data-bars="">
          {[18, 28, 22, 38, 34, 50].map((h, i) => (
            <rect key={i} x={10 + i * 18} y={56 - h} width="10" height={h} style={vars({ '--i': i })} />
          ))}
        </svg>,
      )}
    </div>
  )
}

