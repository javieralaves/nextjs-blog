import { ImageResponse } from 'next/og'
import { site } from '@/lib/site'

export const alt = `${site.name}: designer, developer and writer in Madrid`
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

// A pile of paper seen from the same angle as the home page.
const sheets = ['#ffffff', '#1b1b1d', '#ffffff', '#ffffff', '#1b1b1d', '#ffffff']

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          justifyContent: 'space-between',
          padding: 72,
          background: 'linear-gradient(#f9f9f9, #e2e2e4)',
          color: '#111113',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', maxWidth: 560 }}>
          <div style={{ display: 'flex', fontSize: 34, letterSpacing: -1 }}>{site.name}</div>
          <div style={{ display: 'flex', fontSize: 76, lineHeight: 1.02, letterSpacing: -4 }}>
            What I’ve been adding to since 2013
          </div>
        </div>
        <svg width="460" height="486" viewBox="0 0 460 486">
          {sheets.map((fill, i) => (
            <path
              key={i}
              d={`M230 ${270 - i * 34}L440 ${378 - i * 34}L230 ${486 - i * 34}L20 ${378 - i * 34}Z`}
              fill={fill}
              stroke="#c9c9cc"
            />
          ))}
        </svg>
      </div>
    ),
    size,
  )
}
