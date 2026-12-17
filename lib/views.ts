import type { Kind, Sheet, Stack } from './stacks'

// The same sheets can be stacked in more than one way. Nothing here reads files,
// so the pages, the canvas and the reader all share it.

export type ViewId = 'project' | 'theme' | 'type'

export const views: { id: ViewId; label: string; path: string }[] = [
  { id: 'project', label: 'Project', path: '/' },
  { id: 'theme', label: 'Theme', path: '/by/theme' },
  { id: 'type', label: 'Type', path: '/by/type' },
]

// A sheet that remembers which project it came from.
export type Card = Sheet & { key: string; from: { id: string; name: string; years: string; start: number | null } }

export type Pile = {
  id: string
  path: string
  name: string
  years: string
  role?: string
  cards: Card[]
  ledTo: string[]
  // What the panel behind the last sheet says. A value can point at other stacks.
  facts: { label: string; value?: string; stacks?: { id: string; name: string }[] }[]
}

const groupOf: Record<Kind, string> = {
  question: 'Open questions',
  note: 'Notes',
  code: 'Code',
  commit: 'Code',
  changelog: 'Code',
  press: 'Press',
  video: 'Videos',
  file: 'Free files',
  event: 'Events',
  document: 'Thesis',
}

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-')
const brief = (s: Stack) => ({ id: s.id, name: s.name })

const cardsOf = (s: Stack): Card[] =>
  s.sheets.map((sheet) => ({
    ...sheet,
    key: `${s.id}/${sheet.slug}`,
    from: { id: s.id, name: s.name, years: s.years, start: s.start },
  }))

function byProject(stacks: Stack[]): Pile[] {
  return stacks.map((s) => {
    const from = stacks.filter((o) => o.ledTo.includes(s.id)).map(brief)
    const to = stacks.filter((o) => s.ledTo.includes(o.id)).map(brief)
    return {
      id: s.id,
      path: `/stacks/${s.id}`,
      name: s.name,
      years: s.years,
      role: s.role,
      cards: cardsOf(s),
      ledTo: s.ledTo,
      facts: [
        { label: 'Part of', value: s.partOf },
        ...(s.handoff ? [{ label: 'Handed over as', value: s.handoff }] : []),
        ...(from.length ? [{ label: 'Came from', stacks: from }] : []),
        ...(to.length ? [{ label: 'Led to', stacks: to }] : []),
      ],
    }
  })
}

export function pilesBy(view: ViewId, stacks: Stack[]): Pile[] {
  if (view === 'project') return byProject(stacks)
  const groups = new Map<string, Card[]>()
  for (const card of stacks.flatMap(cardsOf)) {
    const name = view === 'theme' ? card.theme : groupOf[card.kind]
    groups.set(name, [...(groups.get(name) ?? []), card])
  }
  return [...groups].map(([name, cards]) => {
    const starts = cards.flatMap((c) => (c.from.start ? [c.from.start] : []))
    const projects = new Map(cards.map((c) => [c.from.id, { id: c.from.id, name: c.from.name }]))
    return {
      id: `${view}/${slug(name)}`,
      path: `/by/${view}/${slug(name)}`,
      name,
      years: starts.length ? `Since ${Math.min(...starts)}` : 'Not started',
      cards,
      ledTo: [],
      facts: [{ label: 'From', stacks: [...projects.values()] }],
    }
  })
}

// What an address is showing: how things are stacked, and which stack is open.
export function parsePath(path: string): { view: ViewId; id: string | null } | null {
  if (path === '/') return { view: 'project', id: null }
  const project = path.match(/^\/stacks\/([a-z0-9-]+)$/)
  if (project) return { view: 'project', id: project[1] }
  const group = path.match(/^\/by\/(theme|type)(?:\/([a-z0-9-]+))?$/)
  if (!group) return null
  return { view: group[1] as ViewId, id: group[2] ? `${group[1]}/${group[2]}` : null }
}
