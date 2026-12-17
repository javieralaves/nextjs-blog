import Link from 'next/link'
import Bench from '@/components/Bench'
import { getPosts, formatDate } from '@/lib/writing'
import { roles, site } from '@/lib/site'

export default function Home() {
  const posts = getPosts().slice(0, 3)
  const recent = roles.slice(0, 4)
  return (
    <div className="page">
      <section className="intro">
        <h1>
          I design and build software for the <em>frontier</em>, and try to make it feel trustworthy.
        </h1>
        <p className="now">
          <strong>Now · Madrid</strong>
          Design Partner at Sparkle, working on{' '}
          <a href={site.links.superfocus}>Superfocus</a>. Also running{' '}
          <a href={site.links.capacityLabs}>Capacity Labs</a>.
        </p>
      </section>

      <Bench />

      <div className="home-lower">
        <section aria-labelledby="writing-h">
          <h2 id="writing-h">Writing</h2>
          <ul className="post-list">
            {posts.map((p) => (
              <li key={p.slug}>
                <Link href={`/writing/${p.slug}`}>
                  <span className="t">{p.title}</span>
                  <span className="d">{formatDate(p.date, 'short')}</span>
                </Link>
              </li>
            ))}
          </ul>
          <p>
            <Link href="/writing">All writing →</Link>
          </p>
        </section>
        <section aria-labelledby="work-h">
          <h2 id="work-h">Recent work</h2>
          <ul className="post-list">
            {recent.map((r) => (
              <li key={r.company}>
                <Link href={`/work#${r.company.toLowerCase().replace(/\s+/g, '-')}`}>
                  <span className="t">{r.company}</span>
                  <span className="d">{r.years}</span>
                  <span className="s">{r.frontier}</span>
                </Link>
              </li>
            ))}
          </ul>
          <p>
            <Link href="/work">The whole decade →</Link>
          </p>
        </section>
      </div>
    </div>
  )
}
