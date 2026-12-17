import type { Metadata } from 'next'
import { roles, site } from '@/lib/site'

export const metadata: Metadata = {
  title: 'Work',
  description: 'More than a decade of turning frontier technologies into products people trust.',
}

export default function Work() {
  return (
    <div className="narrow" style={{ width: 'min(100% - 2.5rem, 52rem)' }}>
      <p className="eyebrow">Work</p>
      <h1 className="page-title">A decade at the frontier</h1>
      <p className="lede">
        Every place I have worked was building with something new: robots, DAOs, tokens, onchain finance, AI. The
        technology changes. The job stays the same: make it something people understand and trust enough to use.
      </p>
      <ol className="timeline">
        {roles.map((r) => (
          <li key={r.company} id={r.company.toLowerCase().replace(/\s+/g, '-')}>
            <span className="years">{r.years}</span>
            <div>
              <h2>
                {r.company} {r.aka && <small>({r.aka})</small>}
              </h2>
              <p className="role">
                {r.role}
                <span className="frontier">{r.frontier}</span>
              </p>
              <p>{r.summary}</p>
            </div>
          </li>
        ))}
      </ol>
      <p>
        Alongside all of this I run <a href={site.links.capacityLabs}>Capacity Labs</a>, an independent research,
        design and software studio in Madrid.
      </p>
    </div>
  )
}
