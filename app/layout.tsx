import type { Metadata, Viewport } from 'next'
import Link from 'next/link'
import { Caveat, Fraunces, Inter, JetBrains_Mono } from 'next/font/google'
import Sky from '@/components/Sky'
import ThemeToggle from '@/components/ThemeToggle'
import NavLink from '@/components/NavLink'
import { themeScript } from '@/components/theme'
import { site } from '@/lib/site'
import './globals.css'

const display = Fraunces({ subsets: ['latin'], variable: '--font-display', axes: ['opsz', 'SOFT'] })
const text = Inter({ subsets: ['latin'], variable: '--font-text' })
const hand = Caveat({ subsets: ['latin'], variable: '--font-hand' })
const mono = JetBrains_Mono({ subsets: ['latin'], variable: '--font-mono' })

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.name, template: `%s · ${site.name}` },
  description: site.description,
  openGraph: { type: 'website', siteName: site.name, url: site.url },
  twitter: { card: 'summary_large_image' },
  alternates: { types: { 'application/rss+xml': '/feed.xml' } },
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f3ede2' },
    { media: '(prefers-color-scheme: dark)', color: '#0b1020' },
  ],
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${display.variable} ${text.variable} ${hand.variable} ${mono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <Sky />
        <a className="skip" href="#main">
          Skip to content
        </a>
        <header className="site-header">
          <Link href="/" className="wordmark" aria-label={`${site.name}, home`}>
            javieralav<span>.es</span>
          </Link>
          <nav aria-label="Main">
            <NavLink href="/work">Work</NavLink>
            <NavLink href="/writing">Writing</NavLink>
            <NavLink href="/about">About</NavLink>
          </nav>
          <ThemeToggle />
        </header>
        <main id="main">{children}</main>
        <footer className="site-footer">
          <p>Made by hand in Madrid.</p>
          <ul>
            <li>
              <Link href="/colophon">Colophon</Link>
            </li>
            <li>
              <a href="/2021">The 2021 site</a>
            </li>
            <li>
              <a href="/feed.xml">RSS</a>
            </li>
            <li>
              <a href={site.links.github} rel="me">
                GitHub
              </a>
            </li>
          </ul>
        </footer>
      </body>
    </html>
  )
}
