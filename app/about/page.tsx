import type { Metadata } from 'next'
import Link from 'next/link'
import { site } from '@/lib/site'

export const metadata: Metadata = {
  title: 'About',
  description: site.description,
}

const offTheClock = [
  { title: 'Running', body: 'Half marathons, daily walks, and padel when friends are around.' },
  { title: 'Coffee', body: 'Home barista. Change one variable, taste, adjust.' },
  { title: 'Furniture', body: 'Sketches of furniture and physical objects I want to make.' },
  { title: 'Cooking', body: 'Healthy, simple, done properly.' },
  { title: 'Speed', body: 'Karting, and more Formula 1 than is reasonable.' },
  { title: 'Night sky', body: 'Stargazing. It is why this site has a night mode.' },
  { title: 'Stories', body: 'Anime, One Piece especially, and a long reading list.' },
  { title: 'Learning', body: 'Picking an unfamiliar subject and going deep, regularly.' },
]

export default function About() {
  return (
    <div className="narrow">
      <p className="eyebrow">About</p>
      <h1 className="page-title">Hi, I&apos;m Javi.</h1>
      <div className="prose">
        <p>
          I&apos;m a designer, developer and writer based in Madrid, and I travel often. For more than a decade I have
          been turning frontier technologies into products people can trust: a robot that teaches kids to code,
          applications for DAOs and cooperatives, community software, onchain finance, and now AI-native personal
          software.
        </p>
        <p>
          Today I&apos;m a Design Partner at Sparkle, where I work on{' '}
          <a href={site.links.superfocus}>Superfocus</a>, and I run{' '}
          <a href={site.links.capacityLabs}>Capacity Labs</a>, an independent research, design and software studio.
          I design in code more than in mockups: the fastest way to know whether something works is to use it.
        </p>
        <h2>What I care about</h2>
        <p>
          Ambitious, carefully made work, and a life that can sustain it. I would rather do demanding creative work for
          decades than burn bright for a year. That means health, time with the people I love, regular movement,
          writing in public, and talking directly with the people who use what I make.
        </p>
        <p>
          The things I want to make are not all software. Writing, physical objects, furniture and animation are all on
          the list.
        </p>
        <h2 id="off-the-clock">Off the clock</h2>
      </div>
      <ul className="cards">
        {offTheClock.map((c) => (
          <li key={c.title}>
            <h3>{c.title}</h3>
            <p>{c.body}</p>
          </li>
        ))}
      </ul>
      <div className="prose" style={{ marginTop: '3rem' }}>
        <h2>Elsewhere</h2>
        <p>
          Code on <a href={site.links.github}>GitHub</a>. Writing <Link href="/writing">here</Link>, with an{' '}
          <a href="/feed.xml">RSS feed</a> if you still use one.
        </p>
      </div>
    </div>
  )
}
