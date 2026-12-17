import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { formatDate, getPost, getPosts } from '@/lib/writing'

type Props = { params: Promise<{ slug: string }> }

export const dynamicParams = false

export function generateStaticParams() {
  return getPosts().map((p) => ({ slug: p.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = await getPost((await params).slug)
  if (!post) return {}
  return {
    title: post.title,
    description: post.summary,
    openGraph: { type: 'article', publishedTime: post.date },
  }
}

export default async function Post({ params }: Props) {
  const post = await getPost((await params).slug)
  if (!post) notFound()
  return (
    <article className="narrow">
      <p className="eyebrow">Field notes</p>
      <h1 className="page-title">{post.title}</h1>
      <p className="post-meta">
        <time dateTime={post.date}>{formatDate(post.date)}</time>
        <span>·</span>
        <span>{post.minutes} min read</span>
      </p>
      <div className="prose" dangerouslySetInnerHTML={{ __html: post.html }} />
      <Link className="back" href="/writing">
        ← All field notes
      </Link>
    </article>
  )
}
