import { useEffect, useRef, useState } from 'react'
import { books, CV, ui } from './content'
import { startFace } from './face'
import { useMedia, usePrefs } from './prefs'

export function CvButtons() {
  const { t } = usePrefs()
  return (
    <div className="flex flex-wrap items-center gap-3">
      <a className="btn btn-main" href={CV} target="_blank" rel="noopener" hrefLang="fr">
        {t(ui.viewCv)}<span className="sr-only"> ({t(ui.cvNote)}, {t(ui.newTab)})</span>
      </a>
      <a className="btn btn-line" href={CV} download="CV-Maryem-Ben-Salem.pdf" hrefLang="fr">
        {t(ui.downloadCv)}<span className="sr-only"> ({t(ui.cvNote)})</span>
      </a>
    </div>
  )
}

function Scene() {
  const { t } = usePrefs()
  const wide = useMedia('(min-width: 768px)')
  const still = useMedia('(prefers-reduced-motion: reduce)')
  const canvas = useRef<HTMLCanvasElement>(null)
  const img = useRef<HTMLImageElement>(null)
  const [live, setLive] = useState(false)
  const [book, setBook] = useState<number | null>(null)

  useEffect(() => {
    if (still || !canvas.current || !img.current) return
    const stop = startFace({
      canvas: canvas.current, img: img.current, wide,
      onReady: () => setLive(true), onLost: () => setLive(false),
    })
    return () => { stop(); setLive(false) }
  }, [still, wide])

  return (
    <div className="scene">
      <div className="art">
        <img ref={img} src={wide ? './hero.webp' : './hero-still.webp'} alt={t(ui.character)} fetchPriority="high"
          style={{ visibility: live ? 'hidden' : 'visible' }} />
        {!still && <canvas key={String(wide)} ref={canvas} aria-hidden style={{ visibility: live ? 'visible' : 'hidden' }} />}
      </div>
      <svg className="books" viewBox="0 0 1152 864" role="group" aria-label={t(ui.books)}>
        {books.map((b, i) => (
          <a key={i} href={b.href} aria-label={`${t(b.name)} : ${t(b.to)}`}
            onPointerEnter={() => setBook(i)} onPointerLeave={() => setBook(null)} onFocus={() => setBook(i)} onBlur={() => setBook(null)}>
            <polygon points={b.points} />
          </a>
        ))}
      </svg>
      <p className="booktip" aria-hidden>
        {book === null ? t(ui.bookHint) : <><strong>{t(books[book].name)}</strong> {t(books[book].to)}</>}
      </p>
    </div>
  )
}

export default function Hero() {
  const { t } = usePrefs()
  return (
    <section id="home" className="hero" aria-labelledby="name">
      <Scene />
      <div className="wrap hero-copy">
        <h1 id="name">Maryem <br />Ben Salem</h1>
        <p className="role">{t(ui.role)}</p>
        <CvButtons />
      </div>
    </section>
  )
}
