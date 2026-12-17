import type { Metadata } from 'next'
import Link from 'next/link'
import { formatDate, getPosts } from '@/lib/writing'

export const metadata: Metadata = {
  title: 'Writing',
  description: 'Field notes on design, product and building things that last.',
}

export default function Writing() {
  const posts = getPosts()
  return (
    <div className="narrow">
      <p className="eyebrow">Writing</p>
      <h1 className="page-title">Field notes</h1>
      <p className="lede">
        Essays on design, product and building things that last. The notebook was closed for a while.{' '}
        <span className="hand">It&apos;s open again.</span>
      </p>
      <ul className="post-list">
        {posts.map((p) => (
          <li key={p.slug}>
            <Link href={`/writing/${p.slug}`}>
              <span className="t">
                {p.title}
                {p.draft ? ' (draft)' : ''}
              </span>
              <span className="d">{formatDate(p.date, 'short')}</span>
              {p.summary && <span className="s">{p.summary}</span>}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
