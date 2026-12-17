import type { Metadata, Viewport } from 'next'
import Link from 'next/link'
import { Inter, JetBrains_Mono } from 'next/font/google'
import NavLink from '@/components/NavLink'
import { site } from '@/lib/site'
import './globals.css'

const text = Inter({ subsets: ['latin'], variable: '--font-text' })
const mono = JetBrains_Mono({ subsets: ['latin'], variable: '--font-mono' })

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.name, template: `%s · ${site.name}` },
  description: site.description,
  openGraph: { type: 'website', siteName: site.name, url: site.url },
  twitter: { card: 'summary_large_image' },
  alternates: { types: { 'application/rss+xml': '/feed.xml' } },
}

export const viewport: Viewport = { themeColor: '#f9f9f9', viewportFit: 'cover' }

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${text.variable} ${mono.variable}`}>
      <body>
        <a className="skip" href="#main">
          Skip to content
        </a>
        <header className="site-header">
          <Link href="/" className="wordmark" aria-label={`${site.name}, home`}>
            {site.name}
          </Link>
          <nav aria-label="Main">
            <NavLink href="/work">Work</NavLink>
            <NavLink href="/writing">Writing</NavLink>
            <NavLink href="/about">About</NavLink>
          </nav>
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
