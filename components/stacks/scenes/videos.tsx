'use client'

import { useRef, useState, type CSSProperties } from 'react'
import { Drag, times, usePlay, useReveal } from './kit'
import s from './scenes.module.css'

const vars = (v: Record<string, string | number>) => v as CSSProperties

const Handle = () => <span className={s.handle} aria-hidden="true" />

// ---- A table that copes with any width ----

export function Table() {
  const ref = useRef<HTMLDivElement | null>(null)
  const [at, setAt] = usePlay(ref, 100, 62, 1600)
  return (
    <div ref={ref} className={s.lab}>
      <div className={s.table} style={{ width: `${40 + at * 0.6}%` }}>
        {times(5, (r) => (
          <p key={r} data-head={r === 0 ? '' : undefined}>
            <i />
            <b style={{ width: `${[40, 70, 55, 80, 62][r]}%` }} />
            <u style={{ width: `${[50, 64, 80, 48, 70][r]}%` }} />
            <u style={{ width: `${[40, 50, 60, 44, 52][r]}%` }} />
            <em />
          </p>
        ))}
        <Handle />
      </div>
      <Drag label="Resize the table" value={at} onChange={setAt} />
    </div>
  )
}

// ---- Things pinned to the edges they belong to ----

export function Pins() {
  const ref = useRef<HTMLDivElement | null>(null)
  const [at, setAt] = usePlay(ref, 100, 40, 1700)
  return (
    <div ref={ref} className={s.lab}>
      <div className={s.pins} style={{ width: `${46 + at * 0.54}%`, height: `${62 + at * 0.38}%` }}>
        <i data-pin="left" />
        <i data-pin="right" />
        <i data-pin="centre" />
        <i data-pin="both" />
        <Handle />
      </div>
      <Drag label="Resize the frame" value={at} onChange={setAt} />
    </div>
  )
}

// ---- The same resize, done to a frame and to a group ----

const Face = () => (
  <>
    <i />
    <b />
    <u />
    <u />
  </>
)

export function Groups() {
  const ref = useRef<HTMLDivElement | null>(null)
  const [at, setAt] = usePlay(ref, 0, 72, 1700)
  const wide = 1 + at / 130
  return (
    <div ref={ref} className={`${s.lab} ${s.groups}`}>
      <div>
        <span style={{ width: 104 * wide }}>
          <span className={s.inside}>
            <Face />
          </span>
          <Handle />
        </span>
        <p>Frame</p>
      </div>
      <div>
        <span data-group="" style={{ width: 104 * wide }}>
          <span className={s.inside} style={{ transform: `scaleX(${wide})` }}>
            <Face />
          </span>
          <Handle />
        </span>
        <p>Group</p>
      </div>
      <Drag label="Resize both" value={at} onChange={setAt} />
    </div>
  )
}

// ---- A feed, from the old one to the polished one ----

const versions = ['Old', 'Iterations', 'Private beta', 'Polished']

export function Feed() {
  const ref = useRef<HTMLDivElement | null>(null)
  const [at, setAt] = usePlay(ref, 0, 3, 3600)
  const now = Math.round(at)
  return (
    <div ref={ref} className={`${s.lab} ${s.feed}`} data-version={now}>
      <div aria-hidden="true">
        {times(2, (i) => (
          <article key={i}>
            <i />
            <b />
            <u />
            <u />
            <em />
            <span>
              <i />
              <i />
              <i />
            </span>
          </article>
        ))}
      </div>
      <p aria-hidden="true">
        {versions.map((v, i) => (
          <span key={v} data-on={i === now ? '' : undefined}>
            {v}
          </span>
        ))}
      </p>
      <Drag label={`Version: ${versions[now]}`} value={at} onChange={setAt} max={3} />
    </div>
  )
}

// ---- Posting, for real. It goes no further than this sheet ----

export function Compose() {
  const ref = useRef<HTMLDivElement | null>(null)
  const [posts, setPosts] = useState<{ id: number; text: string }[]>([])
  const [text, setText] = useState('')
  const typed = useRef(false)
  const hello = 'Say something'
  useReveal(ref, () => {
    let i = 0
    const timer = setInterval(() => {
      if (typed.current || i >= hello.length) return clearInterval(timer)
      i += 1
      setText(hello.slice(0, i))
    }, 60)
  })
  const post = () => {
    if (!text.trim()) return
    typed.current = true
    setPosts((p) => [{ id: (p[0]?.id ?? 0) + 1, text: text.trim() }, ...p].slice(0, 2))
    setText('')
  }
  return (
    <div ref={ref} className={`${s.lab} ${s.compose}`}>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          post()
        }}
      >
        <input
          aria-label="Write a post"
          maxLength={60}
          value={text}
          onFocus={() => {
            if (!typed.current) setText('')
            typed.current = true
          }}
          onChange={(e) => setText(e.target.value)}
        />
        <button type="submit" disabled={!text.trim()}>
          Post
        </button>
      </form>
      <ul aria-live="polite">
        {posts.map((p) => (
          <li key={p.id}>
            <i />
            {p.text}
          </li>
        ))}
        {times(2, (i) => (
          <li key={`blank-${i}`} data-blank="" aria-hidden="true">
            <i />
            <b style={vars({ width: `${70 - i * 22}%` })} />
          </li>
        ))}
      </ul>
    </div>
  )
}
