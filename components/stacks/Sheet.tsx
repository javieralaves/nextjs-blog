import type { CSSProperties } from 'react'
import type { Kind } from '@/lib/stacks'
import type { Card } from '@/lib/views'
import { KindIcon, PileIcon } from './icons'
import { isSolid } from './Pile'
import { scenes } from './scenes'
import styles from './stacks.module.css'

const kinds: Record<Kind, string> = {
  question: 'Open question',
  note: 'Note',
  code: 'Code',
  press: 'Press',
  changelog: 'Change log',
  video: 'Video',
  file: 'Free file',
  event: 'Event',
  commit: 'Commit',
  document: 'Document',
}

type Props = { card: Card; pile: string; folded: boolean; grouped: boolean }

// What it is on the left. On the right a detail, or the project when sheets are mixed.
function KindLine({ card, grouped }: { card: Card; grouped: boolean }) {
  const aside = grouped ? card.from.name : card.detail
  return (
    <p className={styles.kind}>
      <KindIcon kind={card.kind} />
      {kinds[card.kind]}
      {aside && <span>{aside}</span>}
    </p>
  )
}

const Prose = ({ html }: { html: string }) => <div className={styles.prose} dangerouslySetInnerHTML={{ __html: html }} />

// Every sheet says where it stands: a link you can check, or Javi's own account.
function Source({ card }: { card: Card }) {
  return (
    <footer className={styles.source}>
      <p>
        {card.stock === 'public' && 'Public'}
        {card.stock === 'own' && 'First-hand'}
        {card.stock === 'open' && 'Still open'}
      </p>
      {card.link && (
        <a href={card.link.href} target="_blank" rel="noreferrer">
          {card.link.label}
          <svg viewBox="0 0 12 12" width="11" height="11" aria-hidden="true">
            <path d="M3 9 9 3M4 3h5v5" />
          </svg>
        </a>
      )}
    </footer>
  )
}

// The running time over a ruler with one tick per minute, so a longer video is visibly longer.
function Tape({ length }: { length: string }) {
  const [m, s] = length.split(':').map(Number)
  const minutes = m + s / 60
  return (
    <p className={styles.tape} style={{ '--end': minutes / 60 } as CSSProperties}>
      <svg viewBox="0 0 300 12" preserveAspectRatio="none" aria-hidden="true">
        {Array.from({ length: 61 }, (_, i) => (
          <path key={i} d={`M${i * 5} 12V${i % 10 === 0 ? 0 : 5}`} data-past={i <= minutes ? '' : undefined} />
        ))}
      </svg>
      <span>{length}</span>
    </p>
  )
}

function Rows({ card }: { card: Card }) {
  if (!card.rows.length) return null
  return (
    <ul className={styles.rows}>
      {card.rows.map((r) => (
        <li key={r.label}>
          <span>{r.label}</span>
          <b>{r.value}</b>
        </li>
      ))}
    </ul>
  )
}

function Words({ card, grouped }: { card: Card; grouped: boolean }) {
  const line = <KindLine card={card} grouped={grouped} />
  const title = <h2>{card.title}</h2>
  switch (card.kind) {
    case 'press':
      return (
        <>
          {title}
          <Prose html={card.html} />
        </>
      )
    case 'commit':
      return (
        <>
          <p className={styles.mono}>
            {card.commit.map((l) => (
              <span key={l}>{l}</span>
            ))}
          </p>
          {title}
          <Prose html={card.html} />
          <ul className={styles.diff}>
            {card.changes.map((c) => (
              <li key={c.before}>
                <del>{c.before}</del>
                <ins>{c.after}</ins>
              </li>
            ))}
          </ul>
        </>
      )
    case 'file':
      return (
        <>
          {line}
          {title}
          {card.users ? (
            <div className={styles.users}>
              <p>{card.users}</p>
              <Prose html={card.html.replace(`<p>${card.users} `, '<p>')} />
            </div>
          ) : (
            <Prose html={card.html} />
          )}
        </>
      )
    case 'code': {
      const [owner, repo] = card.link ? new URL(card.link.href).pathname.slice(1).split('/') : []
      return (
        <>
          {line}
          {title}
          <Prose html={card.html} />
          {repo && (
            <p className={styles.mono}>
              <span>
                {owner}/{repo}
              </span>
            </p>
          )}
        </>
      )
    }
    default:
      return (
        <>
          {card.length && <Tape length={card.length} />}
          {line}
          {title}
          <Prose html={card.html} />
        </>
      )
  }
}

export default function Sheet({ card, pile, folded, grouped }: Props) {
  const Scene = scenes[card.key]
  const scene = Scene && (
    <div className={styles.scene}>
      <Scene card={card} />
    </div>
  )
  const about = { 'data-stock': card.stock, 'data-kind': card.kind, 'data-solid': isSolid(card.kind) ? '' : undefined }
  const words = (
    <div className={styles.words}>
      <Words card={card} grouped={grouped} />
      {!Scene && <Rows card={card} />}
      <Source card={card} />
    </div>
  )
  // A stack of one is a single sheet folded once: the scene is the half that
  // stood up on the canvas, the words are the half that lay on it.
  if (folded) {
    return (
      <article className={styles.unfolded} {...about}>
        <div className={styles.upper} data-half="">
          {scene}
          <span className={styles.face} data-face="" {...about} aria-hidden="true">
            <PileIcon id={pile} kind={card.kind} className={styles.icon} />
          </span>
        </div>
        <div className={styles.lower}>{words}</div>
      </article>
    )
  }
  return (
    <article className={styles.sheet} {...about}>
      {card.kind === 'press' && (
        <p className={styles.masthead}>
          {card.publication}
          <span>{grouped ? card.from.name : card.detail}</span>
        </p>
      )}
      {scene}
      {words}
    </article>
  )
}
