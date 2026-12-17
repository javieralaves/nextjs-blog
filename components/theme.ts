export type Theme = 'day' | 'night'

export const THEME_EVENT = 'themechange'

export function setTheme(theme: Theme) {
  const root = document.documentElement
  const apply = () => {
    root.dataset.theme = theme
    try {
      localStorage.setItem('theme', theme)
    } catch {}
    window.dispatchEvent(new CustomEvent(THEME_EVENT, { detail: theme }))
  }
  const doc = document as Document & { startViewTransition?: (cb: () => void) => unknown }
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (doc.startViewTransition && !reduce) doc.startViewTransition(apply)
  else apply()
}

// Runs before paint (inlined in <head>) so the page never flashes the wrong theme.
export const themeScript = `(function(){try{var t=localStorage.getItem('theme');if(t!=='day'&&t!=='night'){t=window.matchMedia('(prefers-color-scheme: dark)').matches?'night':'day'}document.documentElement.dataset.theme=t}catch(e){document.documentElement.dataset.theme='day'}})()`
