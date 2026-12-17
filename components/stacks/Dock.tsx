'use client'

import { useRef, type CSSProperties, type ReactNode } from 'react'
import { Refraction } from './glass'
import styles from './stacks.module.css'

// One control for both scales: on the canvas each bar is a year, in an open stack
// each bar is a sheet. A real range input sits on top, so touch, mouse, keyboard
// and screen readers all work the way they do everywhere else.

type Props = {
  name: string
  bars: number[]
  value: number
  label: string
  spoken: string
  onChange: (i: number) => void
  before?: ReactNode
  after?: ReactNode
}

export default function Dock({ name, bars, value, label, spoken, onChange, before, after }: Props) {
  const dock = useRef<HTMLDivElement | null>(null)
  const lens = useRef<HTMLSpanElement | null>(null)
  return (
    <div className={styles.dockSpace}>
      <div
        ref={dock}
        className={styles.dock}
        style={{ '--n': bars.length, '--at': value } as CSSProperties}
        data-wide={bars.length > 8 ? '' : undefined}
      >
        <Refraction target={dock} bezel={20} bend={46} blur={5} />
        {before}
        <div className={styles.track}>
          {bars.map((height, i) => (
            <i key={`${name}-${i}`} style={{ '--h': height, '--i': i } as CSSProperties} data-past={i < value ? '' : undefined} data-here={i === value ? '' : undefined} />
          ))}
          <input
            type="range"
            min={0}
            max={bars.length - 1}
            step={1}
            value={value}
            aria-label={name}
            aria-valuetext={spoken}
            onChange={(e) => onChange(Number(e.target.value))}
          />
          <span className={styles.lensPath} aria-hidden="true">
            <span ref={lens} className={styles.lens}>
              {label}
            </span>
          </span>
          <Refraction target={lens} bezel={16} bend={34} blur={2.5} />
        </div>
        {after}
      </div>
    </div>
  )
}
