import type { MetadataRoute } from 'next'
import { getStacks } from '@/lib/stacks'
import { getPosts } from '@/lib/writing'
import { site } from '@/lib/site'

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ['', '/work', '/writing', '/about', '/colophon'].map((p) => ({ url: `${site.url}${p}` }))
  const posts = getPosts().map((p) => ({ url: `${site.url}/writing/${p.slug}`, lastModified: p.date }))
  const stacks = getStacks().map((s) => ({ url: `${site.url}/stacks/${s.id}` }))
  return [...pages, ...stacks, ...posts]
}
