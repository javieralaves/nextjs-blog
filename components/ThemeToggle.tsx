'use client'

import { useEffect, useState } from 'react'
import { setTheme, THEME_EVENT, type Theme } from './theme'

export default function ThemeToggle() {
  const [theme, setLocal] = useState<Theme | null>(null)

  useEffect(() => {
    setLocal((document.documentElement.dataset.theme as Theme) ?? 'day')
    const onChange = (e: Event) => setLocal((e as CustomEvent<Theme>).detail)
    window.addEventListener(THEME_EVENT, onChange)
    return () => window.removeEventListener(THEME_EVENT, onChange)
  }, [])

  const night = theme === 'night'
  return (
    <button
      type="button"
      className="lamp"
      aria-pressed={night}
      onClick={() => setTheme(night ? 'day' : 'night')}
      title={night ? 'Turn the lights on' : 'Turn the lights off and see the sky over Madrid'}
    >
      <span className="lamp-bulb" aria-hidden="true" />
      <span>{theme === null ? 'Lights' : night ? 'Lights on' : 'Lights off'}</span>
    </button>
  )
}
