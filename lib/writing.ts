import fs from 'node:fs'
import path from 'node:path'
import matter from 'gray-matter'
import { unified } from 'unified'
import remarkParse from 'remark-parse'
import remarkGfm from 'remark-gfm'
import remarkRehype from 'remark-rehype'
import rehypeSlug from 'rehype-slug'
import rehypeStringify from 'rehype-stringify'

const dir = path.join(process.cwd(), 'content', 'writing')

export type PostMeta = {
  slug: string
  title: string
  date: string
  summary?: string
  draft?: boolean
}

function readMeta(file: string): PostMeta {
  const { data } = matter(fs.readFileSync(path.join(dir, file), 'utf8'))
  return {
    slug: file.replace(/\.md$/, ''),
    title: String(data.title),
    date: String(data.date),
    summary: data.summary ? String(data.summary) : undefined,
    draft: Boolean(data.draft),
  }
}

const showDrafts = process.env.NODE_ENV !== 'production'

export function getPosts(): PostMeta[] {
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith('.md'))
    .map(readMeta)
    .filter((p) => showDrafts || !p.draft)
    .sort((a, b) => (a.date < b.date ? 1 : -1))
}

export async function getPost(slug: string) {
  const file = path.join(dir, `${slug}.md`)
  if (!/^[a-z0-9-]+$/.test(slug) || !fs.existsSync(file)) return null
  const { content } = matter(fs.readFileSync(file, 'utf8'))
  const meta = readMeta(`${slug}.md`)
  if (meta.draft && !showDrafts) return null
  const html = String(
    await unified()
      .use(remarkParse)
      .use(remarkGfm)
      .use(remarkRehype)
      .use(rehypeSlug)
      .use(rehypeStringify)
      .process(content),
  )
  const words = content.split(/\s+/).filter(Boolean).length
  return { ...meta, html, minutes: Math.max(1, Math.round(words / 230)) }
}

export function formatDate(iso: string, style: 'long' | 'short' = 'long') {
  return new Date(`${iso}T12:00:00Z`).toLocaleDateString('en-GB', {
    day: style === 'long' ? 'numeric' : undefined,
    month: style === 'long' ? 'long' : 'short',
    year: 'numeric',
    timeZone: 'UTC',
  })
}
