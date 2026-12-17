import type { CSSProperties } from 'react'
import type { Pile as PileData } from '@/lib/views'
import { PileIcon } from './icons'
import styles from './stacks.module.css'

// Screens and posters are printed edge to edge, so they show as dark edges in the pile.
export const isSolid = (kind: string) => kind === 'video' || kind === 'event'

type Props = { pile: PileData; first: number; isAhead: (start: number | null) => boolean }

export default function Pile({ pile, first, isAhead }: Props) {
  const { cards, id } = pile
  const icon = <PileIcon id={id} kind={cards[0].kind} className={styles.icon} />
  const about = (i: number) => {
    const { key, stock, kind, from } = cards[i]
    return {
      'data-card': key,
      'data-stock': stock,
      'data-solid': isSolid(kind) ? '' : undefined,
      'data-ahead': isAhead(from.start) ? '' : undefined,
    }
  }
  const born = (i: number) => (cards[i].from.start ?? first + 14) - first

  // One sheet is folded once and stands up, so it has a form of its own.
  if (cards.length === 1) {
    const style = { '--born': born(0) } as CSSProperties
    return (
      <span className={styles.pile} data-pile={id} data-folded="">
        <span className={styles.plot} />
        <span className={styles.cast} style={{ '--count': 2 } as CSSProperties} />
        <span className={styles.lying} style={style} {...about(0)} />
        <span className={styles.standing} style={style} {...about(0)}>
          {icon}
        </span>
      </span>
    )
  }

  // Sheets that haven't landed yet leave no gap in the pile.
  let z = 0
  const leaves = cards
    .map((_, i) => i)
    .reverse()
    .map((i) => ({ i, z: isAhead(cards[i].from.start) ? z : z++ }))
  return (
    <span className={styles.pile} data-pile={id} style={{ '--count': cards.length } as CSSProperties}>
      <span className={styles.plot} />
      <span className={styles.cast} style={{ '--count': z } as CSSProperties} />
      {leaves.map(({ i, z }) => (
        <span
          key={cards[i].key}
          className={styles.leaf}
          data-z={z}
          style={{ '--z': z, '--born': born(i) } as CSSProperties}
          {...about(i)}
        >
          {i === 0 && icon}
        </span>
      ))}
    </span>
  )
}
