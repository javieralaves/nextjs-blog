import type { MetadataRoute } from 'next'
import { getPosts } from '@/lib/writing'
import { site } from '@/lib/site'

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ['', '/work', '/writing', '/about', '/colophon'].map((p) => ({ url: `${site.url}${p}` }))
  const posts = getPosts().map((p) => ({ url: `${site.url}/writing/${p.slug}`, lastModified: p.date }))
  return [...pages, ...posts]
}
