import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import { ui, type Lang, type T } from './content'

type Theme = 'light' | 'dark'
type Prefs = { lang: Lang; setLang: (l: Lang) => void; theme: Theme; toggleTheme: () => void; t: (s: T) => string }
const Ctx = createContext<Prefs>(null!)
export const usePrefs = () => useContext(Ctx)

const save = (k: string, v: string) => { try { localStorage.setItem(k, v) } catch { /* private mode */ } }

/** First values are set by the small script in index.html, before the first paint. */
export function PrefsProvider({ children }: { children: ReactNode }) {
  const root = document.documentElement
  const [lang, setL] = useState<Lang>(root.lang === 'en' ? 'en' : 'fr')
  const [theme, setTheme] = useState<Theme>(root.dataset.theme === 'dark' ? 'dark' : 'light')
  const t = useCallback((s: T) => s[lang], [lang])
  useEffect(() => {
    root.lang = lang
    document.title = ui.docTitle[lang]
    document.querySelector('meta[name=description]')?.setAttribute('content', ui.docDesc[lang])
  }, [lang, root])
  useEffect(() => {
    root.dataset.theme = theme
    document.querySelector('meta[name=theme-color]')?.setAttribute('content', theme === 'dark' ? '#211C2B' : '#EDE8F3')
  }, [theme, root])
  const setLang = (l: Lang) => { save('lang', l); setL(l) }
  const toggleTheme = () => { const n = theme === 'dark' ? 'light' : 'dark'; save('theme', n); setTheme(n) }
  return <Ctx.Provider value={{ lang, setLang, theme, toggleTheme, t }}>{children}</Ctx.Provider>
}

export function useMedia(q: string) {
  const [m, set] = useState(() => matchMedia(q).matches)
  useEffect(() => {
    const l = matchMedia(q)
    const f = () => set(l.matches)
    f()
    l.addEventListener('change', f)
    return () => l.removeEventListener('change', f)
  }, [q])
  return m
}
