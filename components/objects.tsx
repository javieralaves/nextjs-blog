// Hand-drawn objects for the workbench. Each one sits in its own viewBox and
// scales to whatever width the bench gives it. Colours come from CSS variables
// so night mode can re-tint them.

const ink = 'var(--obj-ink)'
const hand = { fontFamily: 'var(--font-hand)' }
const mono = { fontFamily: 'var(--font-mono)' }

// Math.sin and Math.cos can differ in the last digits between Node and the
// browser, which breaks hydration. Round anything computed with them.
const round = (n: number) => Math.round(n * 1000) / 1000

export function Notebook() {
  return (
    <svg viewBox="0 0 220 280" role="img" aria-hidden="true">
      <rect x="18" y="14" width="190" height="258" rx="10" fill="var(--paper-2)" stroke={ink} strokeWidth="2" />
      <rect x="12" y="8" width="190" height="258" rx="10" fill="var(--terracotta)" stroke={ink} strokeWidth="2" />
      <rect x="12" y="8" width="22" height="258" rx="6" fill="var(--terracotta-dark)" />
      <rect x="166" y="8" width="10" height="258" fill="var(--ink-strong)" />
      <rect x="52" y="64" width="104" height="58" rx="4" fill="var(--paper)" stroke={ink} strokeWidth="1.5" />
      <text x="104" y="92" textAnchor="middle" fontSize="22" fill="var(--ink-strong)" style={hand}>Field notes</text>
      <text x="104" y="112" textAnchor="middle" fontSize="9" letterSpacing="1.5" fill="var(--ink-soft)" style={mono}>2021 — ∞</text>
      <path d="M52 220 q 20 -8 40 0 t 40 0" fill="none" stroke="var(--terracotta-dark)" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}

export function Phone() {
  return (
    <svg viewBox="0 0 130 260" role="img" aria-hidden="true">
      <rect x="4" y="4" width="122" height="252" rx="22" fill="var(--ink-strong)" />
      <rect x="11" y="11" width="108" height="238" rx="16" fill="var(--paper)" />
      <rect x="48" y="16" width="34" height="8" rx="4" fill="var(--ink-strong)" />
      <text x="20" y="46" fontSize="13" fontWeight="600" fill="var(--ink-strong)" style={{ fontFamily: 'var(--font-display)' }}>Today</text>
      <text x="20" y="58" fontSize="6.5" fill="var(--ink-soft)" style={mono}>2 GOALS · 3H PROTECTED</text>
      {[72, 100, 128, 156, 184, 212].map((y, i) => (
        <g key={y}>
          <text x="18" y={y + 3} fontSize="6" fill="var(--ink-soft)" style={mono}>{String(8 + i * 2).padStart(2, '0')}</text>
          <line x1="32" y1={y} x2="112" y2={y} stroke="var(--line)" strokeWidth="1" />
        </g>
      ))}
      <rect x="36" y="76" width="74" height="40" rx="5" fill="var(--green)" />
      <text x="42" y="90" fontSize="7" fill="var(--paper)" style={mono}>DEEP WORK</text>
      <rect x="42" y="96" width="40" height="3" rx="1.5" fill="var(--paper)" opacity="0.6" />
      <rect x="36" y="134" width="74" height="18" rx="5" fill="var(--ochre)" />
      <rect x="36" y="160" width="74" height="44" rx="5" fill="none" stroke="var(--green)" strokeWidth="1.5" strokeDasharray="4 3" />
      <text x="42" y="174" fontSize="7" fill="var(--green)" style={mono}>PROTECTED</text>
      <rect x="36" y="212" width="74" height="16" rx="5" fill="var(--terracotta)" opacity="0.85" />
    </svg>
  )
}

export function Polaroid() {
  return (
    <svg viewBox="0 0 170 205" role="img" aria-hidden="true">
      <defs>
        <clipPath id="polaroid-photo">
          <rect x="14" y="14" width="142" height="142" />
        </clipPath>
      </defs>
      <rect x="4" y="4" width="162" height="196" rx="3" fill="#fbf8f1" stroke={ink} strokeWidth="1.5" />
      <rect x="14" y="14" width="142" height="142" fill="var(--paper-2)" />
      <image href="/images/profile.jpg" x="14" y="14" width="142" height="142" preserveAspectRatio="xMidYMid slice" clipPath="url(#polaroid-photo)" />
      <text x="85" y="186" textAnchor="middle" fontSize="20" fill="#2a2520" style={hand}>hi, I&apos;m Javi</text>
      <rect x="60" y="-4" width="50" height="16" fill="var(--tape)" opacity="0.8" transform="rotate(-4 85 4)" />
    </svg>
  )
}

export function Robot() {
  return (
    <svg viewBox="0 0 180 210" role="img" aria-hidden="true">
      <line x1="90" y1="10" x2="90" y2="34" stroke={ink} strokeWidth="2.5" />
      <circle cx="90" cy="10" r="7" fill="var(--terracotta)" stroke={ink} strokeWidth="2" />
      <rect x="40" y="34" width="100" height="70" rx="16" fill="var(--ochre)" stroke={ink} strokeWidth="2" />
      <rect x="54" y="48" width="72" height="42" rx="10" fill="var(--ink-strong)" />
      <circle cx="74" cy="66" r="8" fill="var(--paper)" />
      <circle cx="106" cy="66" r="8" fill="var(--paper)" />
      <circle cx="76" cy="67" r="3.5" fill="var(--ink-strong)" />
      <circle cx="108" cy="67" r="3.5" fill="var(--ink-strong)" />
      <path d="M80 80 q10 6 20 0" fill="none" stroke="var(--paper)" strokeWidth="2" strokeLinecap="round" />
      <rect x="80" y="104" width="20" height="10" fill="var(--blue)" stroke={ink} strokeWidth="2" />
      <rect x="30" y="114" width="120" height="62" rx="12" fill="var(--blue)" stroke={ink} strokeWidth="2" />
      <rect x="52" y="126" width="76" height="30" rx="5" fill="var(--paper)" stroke={ink} strokeWidth="1.5" />
      <text x="90" y="146" textAnchor="middle" fontSize="14" fill="var(--green)" style={mono}>&lt;/&gt;</text>
      <circle cx="58" cy="186" r="16" fill="var(--ink-strong)" />
      <circle cx="122" cy="186" r="16" fill="var(--ink-strong)" />
      <circle cx="58" cy="186" r="6" fill="var(--ochre)" />
      <circle cx="122" cy="186" r="6" fill="var(--ochre)" />
      <rect x="18" y="130" width="12" height="30" rx="6" fill="var(--ochre)" stroke={ink} strokeWidth="2" />
      <rect x="150" y="130" width="12" height="30" rx="6" fill="var(--ochre)" stroke={ink} strokeWidth="2" />
    </svg>
  )
}

export function ChairSketch() {
  return (
    <svg viewBox="0 0 240 200" role="img" aria-hidden="true">
      <defs>
        <pattern id="graph" width="12" height="12" patternUnits="userSpaceOnUse">
          <path d="M12 0H0V12" fill="none" stroke="var(--graph-line)" strokeWidth="0.7" />
        </pattern>
      </defs>
      <rect x="4" y="4" width="232" height="192" fill="var(--paper)" stroke={ink} strokeWidth="1.5" />
      <rect x="4" y="4" width="232" height="192" fill="url(#graph)" />
      <g fill="none" stroke="var(--graphite)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M70 40 L76 104" />
        <path d="M118 36 L120 100" />
        <path d="M70 40 Q94 30 118 36" />
        <path d="M74 70 Q96 62 119 66" opacity="0.6" />
        <path d="M60 106 L130 100 L150 118 L80 126 Z" />
        <path d="M62 108 L58 168" />
        <path d="M80 126 L78 182" />
        <path d="M150 118 L152 176" />
        <path d="M130 100 L132 150" opacity="0.5" />
      </g>
      <g stroke="var(--terracotta)" strokeWidth="1" fill="none">
        <path d="M176 100 V182" />
        <path d="M172 100 H180 M172 182 H180" />
      </g>
      <text x="186" y="146" fontSize="9" fill="var(--terracotta)" style={mono}>450</text>
      <text x="160" y="40" fontSize="20" fill="var(--graphite)" style={hand}>v3?</text>
      <g transform="rotate(-24 120 170)">
        <rect x="60" y="164" width="130" height="10" fill="var(--ochre)" stroke={ink} strokeWidth="1.2" />
        <path d="M190 164 L206 169 L190 174 Z" fill="#e8cfa6" stroke={ink} strokeWidth="1.2" />
        <path d="M201 167.4 L206 169 L201 170.6 Z" fill="var(--ink-strong)" />
        <rect x="52" y="164" width="10" height="10" fill="var(--terracotta)" stroke={ink} strokeWidth="1.2" />
      </g>
    </svg>
  )
}

export function Coffee() {
  return (
    <svg viewBox="0 0 150 140" role="img" aria-hidden="true">
      <circle cx="70" cy="72" r="62" fill="var(--saucer)" stroke={ink} strokeWidth="1.5" />
      <circle cx="70" cy="72" r="46" fill="#fbf8f1" stroke={ink} strokeWidth="2" />
      <path d="M114 62 q 28 -4 28 12 q 0 16 -28 12" fill="none" stroke={ink} strokeWidth="9" strokeLinecap="round" />
      <path d="M114 62 q 28 -4 28 12 q 0 16 -28 12" fill="none" stroke="#fbf8f1" strokeWidth="5.5" strokeLinecap="round" />
      <circle cx="70" cy="72" r="37" fill="#6b4226" />
      <circle cx="70" cy="72" r="33" fill="#a0673d" opacity="0.6" />
      <path d="M70 92 C 48 76, 52 56, 66 60 C 69 61, 70 64, 70 66 C 70 64, 71 61, 74 60 C 88 56, 92 76, 70 92 Z" fill="#f1e2c8" />
      <path d="M70 66 V 86" stroke="#c99a6b" strokeWidth="1.2" />
    </svg>
  )
}

export function RaceBib() {
  return (
    <svg viewBox="0 0 210 160" role="img" aria-hidden="true">
      <rect x="6" y="6" width="198" height="148" rx="6" fill="#fbf8f1" stroke={ink} strokeWidth="1.5" />
      <rect x="6" y="6" width="198" height="30" rx="6" fill="var(--terracotta)" />
      <rect x="6" y="28" width="198" height="8" fill="var(--terracotta)" />
      <text x="105" y="27" textAnchor="middle" fontSize="12" letterSpacing="3" fill="#fbf8f1" style={mono}>HALF MARATHON</text>
      <text x="105" y="104" textAnchor="middle" fontSize="54" fontWeight="700" fill="#2a2520" style={{ fontFamily: 'var(--font-display)' }}>21.1</text>
      <text x="105" y="130" textAnchor="middle" fontSize="9" letterSpacing="2" fill="#6f665a" style={mono}>KM · KEEP GOING</text>
      {[
        [18, 48],
        [192, 48],
        [18, 142],
        [192, 142],
      ].map(([x, y]) => (
        <g key={`${x}-${y}`}>
          <circle cx={x} cy={y} r="4" fill="none" stroke="#9a9184" strokeWidth="1.5" />
          <path d={`M${x - 8} ${y + 1} L${x + 8} ${y - 1}`} stroke="#9a9184" strokeWidth="1.5" />
        </g>
      ))}
    </svg>
  )
}

export function StarChart() {
  const stars: [number, number, number][] = [
    [70, 58, 2.4], [112, 62, 2.2], [84, 86, 1.6], [92, 88, 1.6], [100, 90, 1.6],
    [74, 118, 2.2], [114, 112, 2.6], [50, 40, 1], [130, 36, 1.2], [140, 100, 1],
    [40, 110, 1.1], [60, 140, 0.9], [124, 140, 1.2], [96, 30, 0.8], [150, 70, 0.9],
  ]
  return (
    <svg viewBox="0 0 180 180" role="img" aria-hidden="true">
      <circle cx="90" cy="90" r="86" fill="#e8dcc4" stroke={ink} strokeWidth="1.5" />
      {Array.from({ length: 24 }, (_, i) => {
        const a = (i / 24) * Math.PI * 2
        return (
          <line key={i} x1={round(90 + Math.cos(a) * 78)} y1={round(90 + Math.sin(a) * 78)} x2={round(90 + Math.cos(a) * 85)} y2={round(90 + Math.sin(a) * 85)} stroke={ink} strokeWidth={i % 6 === 0 ? 1.6 : 0.8} />
        )
      })}
      <circle cx="90" cy="90" r="74" fill="#16203a" />
      <g stroke="#8fa3c9" strokeWidth="0.8" opacity="0.8">
        <path d="M70 58 L84 86 L92 88 L100 90 L112 62 M84 86 L74 118 M100 90 L114 112" fill="none" />
      </g>
      {stars.map(([x, y, r]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r={r} fill="#fdf6e3" />
      ))}
      <text x="90" y="146" textAnchor="middle" fontSize="6.5" letterSpacing="1.6" fill="#c9d3ea" style={mono}>MADRID · 40.4°N</text>
    </svg>
  )
}

export function Stamp() {
  // A studio card, stamped.
  return (
    <svg viewBox="0 0 170 120" role="img" aria-hidden="true">
      <defs>
        <path id="stamp-ring" d="M120 60 m -30 0 a 30 30 0 1 1 60 0 a 30 30 0 1 1 -60 0" />
      </defs>
      <rect x="4" y="4" width="162" height="112" rx="4" fill="#fbf8f1" stroke={ink} strokeWidth="1.5" />
      <text x="16" y="26" fontSize="8" letterSpacing="1.5" fill="#6f665a" style={mono}>STUDIO</text>
      <text x="16" y="96" fontSize="17" fill="#2a2520" style={hand}>made in</text>
      <text x="16" y="110" fontSize="17" fill="#2a2520" style={hand}>Madrid</text>
      <g transform="rotate(-14 120 60)" opacity="0.88">
        <circle cx="120" cy="60" r="41" fill="none" stroke="var(--green)" strokeWidth="2.5" />
        <circle cx="120" cy="60" r="21" fill="none" stroke="var(--green)" strokeWidth="1.2" />
        <text fontSize="7.6" letterSpacing="2" fill="var(--green)" style={mono}>
          <textPath href="#stamp-ring">CAPACITY LABS · MADRID · STUDIO ·</textPath>
        </text>
        <text x="120" y="66" textAnchor="middle" fontSize="17" fontWeight="600" fill="var(--green)" style={{ fontFamily: 'var(--font-display)' }}>CL</text>
      </g>
    </svg>
  )
}
