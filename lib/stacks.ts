import fs from 'node:fs'
import path from 'node:path'
import matter from 'gray-matter'
import { unified } from 'unified'
import remarkParse from 'remark-parse'
import remarkGfm from 'remark-gfm'
import remarkRehype from 'remark-rehype'
import rehypeStringify from 'rehype-stringify'

const dir = path.join(process.cwd(), 'content', 'stacks')

export type Kind =
  | 'question'
  | 'note'
  | 'code'
  | 'press'
  | 'changelog'
  | 'video'
  | 'file'
  | 'event'
  | 'commit'
  | 'document'

// What a sheet is made of. Paper is public, vellum is first-hand, glass is an open question.
export type Stock = 'public' | 'own' | 'open'

export type Sheet = {
  slug: string
  title: string
  kind: Kind
  stock: Stock
  theme: string
  detail?: string
  users?: string
  length?: string
  link?: { href: string; label: string }
  html: string
  rows: { label: string; value: string }[]
  changes: { before: string; after: string }[]
  commit: string[]
  publication?: string
  // Development only, read from the private reference file. Never set in production.
  todo?: string
}

type Meta = {
  id: string
  name: string
  order: number
  years: string
  when: 'now' | 'next' | 'before'
  for: string
  partOf: string
  role?: string
  handoff?: string
  ledTo: string[]
  // The year it started. Stacks that haven't started yet have none.
  start: number | null
}

export type Stack = Meta & { sheets: Sheet[] }

const markdown = unified().use(remarkParse).use(remarkGfm).use(remarkRehype).use(rehypeStringify)

const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

// A sheet is a "## Title", a list of facts, then prose and sometimes a second list.
function parseSheet(block: string, theme: string): Sheet {
  const [title, ...lines] = block.trim().split('\n')
  const facts: Record<string, string> = {}
  while (lines.length && (lines[0].trim() === '' || /^- \w+: /.test(lines[0]))) {
    const line = lines.shift()!
    if (line.trim() === '') {
      if (Object.keys(facts).length) break
      continue
    }
    const [, key, value] = line.match(/^- (\w+): (.+)$/)!
    facts[key] = value.trim()
  }

  const prose: string[] = []
  const rows: Sheet['rows'] = []
  const changes: Sheet['changes'] = []
  let commit: string[] = []
  for (const line of lines) {
    const change = line.match(/^- before: (.+); after: (.+)$/)
    const row = line.match(/^- (.+): (.+)$/)
    if (change) changes.push({ before: change[1], after: change[2] })
    else if (row) rows.push({ label: row[1], value: row[2] })
    else if (line.startsWith('Commit header: ')) commit = line.slice(15).split(' / ')
    else prose.push(line)
  }

  const kind = facts.type as Kind
  const link = facts.link?.match(/^(\S+) \((.+)\)$/)
  return {
    slug: slugify(title),
    title: title.trim(),
    kind,
    stock: kind === 'question' ? 'open' : facts.source === 'public' ? 'public' : 'own',
    theme: facts.theme ?? theme,
    publication: facts.publication,
    detail: facts.detail,
    users: facts.users,
    length: facts.length,
    link: link ? { href: link[1], label: link[2] } : undefined,
    html: String(markdown.processSync(prose.join('\n'))),
    rows,
    changes,
    commit,
  }
}

// Gaps only Javi can fill live in a private, untracked file and only show while developing.
function readTodos(id: string): Map<string, string> {
  const todos = new Map<string, string>()
  if (process.env.NODE_ENV === 'production') return todos
  const file = path.join(process.cwd(), 'reference', 'stacks-content.md')
  if (!fs.existsSync(file)) return todos
  const section = fs
    .readFileSync(file, 'utf8')
    .split(/^# /m)
    .find((s) => new RegExp(`^- id: ${id}$`, 'm').test(s))
  for (const block of section?.split(/^## /m).slice(1) ?? []) {
    const todo = block.match(/^TODO \(Javi\): (.+)$/m)
    if (todo) todos.set(slugify(block.split('\n')[0]), todo[1])
  }
  return todos
}

function readStack(file: string): Stack {
  const id = file.replace(/\.md$/, '')
  const { data, content } = matter(fs.readFileSync(path.join(dir, file), 'utf8'))
  const todos = readTodos(id)
  return {
    id,
    name: String(data.title),
    order: Number(data.order),
    years: String(data.years),
    when: data.when,
    for: String(data.for),
    partOf: String(data.part_of),
    role: data.role ? String(data.role) : undefined,
    handoff: data.handoff ? String(data.handoff) : undefined,
    ledTo: data.led_to ?? [],
    start: Number(String(data.years).match(/\d{4}/)?.[0]) || null,
    sheets: content
      .split(/^## /m)
      .slice(1)
      .map((block) => parseSheet(block, String(data.theme)))
      .map((s) => (todos.has(s.slug) ? { ...s, todo: todos.get(s.slug) } : s)),
  }
}

export function getStacks(): Stack[] {
  const all = fs
    .readdirSync(dir)
    .filter((f) => f.endsWith('.md'))
    .map(readStack)
    .sort((a, b) => a.order - b.order)
  // Something happening now with no year written down belongs to the latest year.
  const latest = Math.max(...all.map((s) => s.start ?? 0))
  return all.map((s) => (s.when === 'now' && !s.start ? { ...s, start: latest } : s))
}

// The file itself is the text version, so people and agents read the same thing.
export function getStackText(id: string): string | null {
  const file = path.join(dir, `${id}.md`)
  if (!/^[a-z0-9-]+$/.test(id) || !fs.existsSync(file)) return null
  return fs.readFileSync(file, 'utf8')
}
