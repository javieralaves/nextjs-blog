import { ImageResponse } from 'next/og'
import { site } from '@/lib/site'

export const alt = `${site.name}: designer, developer and writer in Madrid`
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default function OpengraphImage() {
  const grid = 'rgba(243,237,226,0.12)'
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: 72,
          background: '#2f5d50',
          backgroundImage: `linear-gradient(${grid} 1px, transparent 1px), linear-gradient(90deg, ${grid} 1px, transparent 1px)`,
          backgroundSize: '60px 60px',
          color: '#f3ede2',
        }}
      >
        <div style={{ display: 'flex', fontSize: 34, letterSpacing: -0.5 }}>
          javieralav<span style={{ color: '#e2b04a' }}>.es</span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ fontSize: 84, lineHeight: 1.05, letterSpacing: -2, maxWidth: 980 }}>
            Software for the frontier, made trustworthy.
          </div>
          <div style={{ marginTop: 28, fontSize: 30, color: 'rgba(243,237,226,0.75)' }}>
            Javier Alaves · Designer, developer and writer · Madrid
          </div>
        </div>
      </div>
    ),
    size,
  )
}
