import { useEffect, useRef, useState } from 'react'
import { sections, ui } from './content'
import { usePrefs } from './prefs'

function useActive() {
  const [active, set] = useState('home')
  useEffect(() => {
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && set(e.target.id)),
      { rootMargin: '-40% 0px -55% 0px' },
    )
    sections.forEach((s) => { const el = document.getElementById(s.id); if (el) io.observe(el) })
    return () => io.disconnect()
  }, [])
  return active
}

function Controls() {
  const { lang, setLang, theme, toggleTheme, t } = usePrefs()
  const other = lang === 'fr' ? 'en' : 'fr'
  return (
    <div className="flex items-center gap-1">
      <button type="button" className="ctl" onClick={() => setLang(other)} lang={other}
        aria-label={other === 'en' ? 'FR / EN, switch to English' : 'FR / EN, passer en français'}>
        <span className={lang === 'fr' ? 'on' : 'offl'}>FR</span>
        <span aria-hidden className="opacity-40">/</span>
        <span className={lang === 'en' ? 'on' : 'offl'}>EN</span>
      </button>
      <button type="button" className="ctl w-11" onClick={toggleTheme} aria-label={t(theme === 'dark' ? ui.toLight : ui.toDark)}>
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden>
          {theme === 'dark'
            ? <><circle cx="12" cy="12" r="4.2" /><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4" /></>
            : <path d="M19.5 14.2A8 8 0 0 1 9.8 4.5a8 8 0 1 0 9.7 9.7Z" strokeLinejoin="round" />}
        </svg>
      </button>
    </div>
  )
}

export default function Header() {
  const { t } = usePrefs()
  const active = useActive()
  const dlg = useRef<HTMLDialogElement>(null)
  const [stuck, setStuck] = useState(false)
  useEffect(() => {
    const f = () => setStuck(scrollY > 24)
    f()
    addEventListener('scroll', f, { passive: true })
    return () => removeEventListener('scroll', f)
  }, [])
  const links = (onClick?: () => void) => sections.map((s) => (
    <a key={s.id} href={`#${s.id}`} onClick={onClick} className="navlink" aria-current={active === s.id ? 'true' : undefined}>{t(s.label)}</a>
  ))
  return (
    <header className={`site-header ${stuck ? 'stuck' : ''}`}>
      <div className="wrap flex h-16 items-center justify-between gap-4">
        <nav aria-label={t(ui.nav)} className="-ml-3 hidden lg:flex">{links()}</nav>
        <button type="button" className="ctl -ml-3 lg:hidden" aria-haspopup="dialog" onClick={() => dlg.current?.showModal()}>
          <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden><path d="M4 8h16M4 16h11" /></svg>
          {t(ui.menu)}
        </button>
        <Controls />
      </div>
      <dialog ref={dlg} className="menu" aria-label={t(ui.nav)} onClick={(e) => e.target === dlg.current && dlg.current?.close()}>
        <div className="p-6">
          <button type="button" className="ctl -ml-3 mb-4" onClick={() => dlg.current?.close()}>{t(ui.close)}</button>
          <nav aria-label={t(ui.nav)} className="flex flex-col">{links(() => dlg.current?.close())}</nav>
        </div>
      </dialog>
    </header>
  )
}
