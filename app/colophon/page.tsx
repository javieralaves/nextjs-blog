import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Colophon',
  description: 'How this site is made.',
}

export default function Colophon() {
  return (
    <div className="narrow">
      <p className="eyebrow">Colophon</p>
      <h1 className="page-title">How this is made</h1>
      <div className="prose">
        <p>
          The home page is a workbench: a cutting mat with the things I make lying on it. Every object is drawn by hand
          in SVG and opens up when you pick it up.
        </p>
        <h2>The sky</h2>
        <p>
          Turn the lights off and the background becomes the night sky over Madrid (40.4°N, 3.7°W) for the current
          minute. About 1,300 stars down to magnitude 4.8 are converted from their catalogue positions to altitude and
          azimuth using local sidereal time, then projected from the zenith as if you were lying on your back looking
          up: north at the top, east on the left. Star positions and constellation lines come from{' '}
          <a href="https://github.com/ofrohn/d3-celestial">d3-celestial</a> by Olaf Frohn (BSD-3-Clause), derived from
          the Hipparcos catalogue.
        </p>
        <h2>Type</h2>
        <p>
          Headings in Fraunces, text in Inter, notes in Caveat and labels in JetBrains Mono.
        </p>
        <h2>Stack</h2>
        <p>
          Next.js and React, with essays written in Markdown. Hosted on Vercel. Built together with Claude, my AI
          pair, in a session that started with “it&apos;s been a gazillion years since I updated this.”
        </p>
        <h2>Previously</h2>
        <p>
          The <a href="/2021">2021 version</a> of this site is kept as it was, Berlin and all.
        </p>
      </div>
    </div>
  )
}
