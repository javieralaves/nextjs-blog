import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  // The badge sits on top of the control at the bottom of /stacks. Errors still show.
  devIndicators: false,
  async rewrites() {
    // The preserved 2021 site lives as a static page in public/2021.
    return [
      { source: '/2021', destination: '/2021/index.html' },
      // Every stack can also be read as the markdown file it comes from.
      { source: '/stacks/:id([a-z0-9-]+)\\.md', destination: '/stacks/:id/text' },
    ]
  },
  async redirects() {
    // Old post URLs from the 2021 site keep working.
    return [
      { source: '/posts/:slug', destination: '/writing/:slug', permanent: true },
      { source: '/stacks', destination: '/', permanent: false },
    ]
  },
}

export default nextConfig
