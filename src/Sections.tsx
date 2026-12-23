import { useEffect, useRef, useState } from 'react'
import {
  about, cards, contact, education, EMAIL, experienceTitle, featured, jobs, projectNames, projectsTitle, skills, skillsTitle, ui,
} from './content'
import { CvButtons } from './Hero'
import { usePrefs } from './prefs'

export function About() {
  const { t } = usePrefs()
  return (
    <section id="about" className="sec" aria-labelledby="h-about">
      <div className="wrap">
        <h2 id="h-about">{t(about.title)}</h2>
        <div className="grid gap-x-20 gap-y-12 lg:grid-cols-[1.7fr_1fr]">
          <div>
            <p className="lead">{t(about.lead)}</p>
            <p className="mt-7 max-w-[62ch]">{t(about.body)}</p>
          </div>
          <div className="aside">
            <h3>{t(about.otherTitle)}</h3>
            {about.other.map((o, i) => <p key={i}>{t(o)}</p>)}
          </div>
        </div>
      </div>
    </section>
  )
}

export function Skills() {
  const { t } = usePrefs()
  return (
    <section id="skills" className="sec tint" aria-labelledby="h-skills">
      <div className="wrap">
        <h2 id="h-skills">{t(skillsTitle)}</h2>
        <ul className="stack">
          {skills.map((s, i) => (
            <li key={i} className={`spine c${i % 5} o${i % 4}`}>
              <div>
                <h3>{t(s.name)}</h3>
                {s.detail && <p>{t(s.detail)}</p>}
              </div>
              {s.used && (
                <p className="used">
                  <span>{t(ui.usedIn)}</span>
                  {s.used.map((u) => <a key={u} href={`#${u}`}>{t(projectNames[u])}</a>)}
                </p>
              )}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

/** The control points sit on a glass tube that fills with grain as the page is read. */
function Steps({ project }: { project: (typeof featured)[number] }) {
  const { t } = usePrefs()
  const ref = useRef<HTMLOListElement>(null)
  useEffect(() => {
    const el = ref.current!
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return el.style.setProperty('--fill', '1')
    let q = 0
    const f = () => {
      q = 0
      const b = el.getBoundingClientRect()
      const v = Math.min(1, Math.max(0.04, (innerHeight * 0.68 - b.top) / b.height))
      el.style.setProperty('--fill', v.toFixed(3))
    }
    const on = () => { q ||= requestAnimationFrame(f) }
    f()
    addEventListener('scroll', on, { passive: true })
    addEventListener('resize', on)
    return () => { cancelAnimationFrame(q); removeEventListener('scroll', on); removeEventListener('resize', on) }
  }, [])
  return (
    <ol ref={ref} className={`steps ${project.id === 'ateeka' ? 'thread' : 'tube'}`}>
      {project.steps.map((s, i) => (
        <li key={i}>
          <span className="num" aria-hidden>{i + 1}</span>
          <h4>{t(s.h)}</h4>
          <p>{t(s.p)}</p>
        </li>
      ))}
    </ol>
  )
}

export function Projects() {
  const { t } = usePrefs()
  return (
    <section id="projects" className="sec" aria-labelledby="h-projects">
      <div className="wrap">
        <h2 id="h-projects">{t(projectsTitle)}</h2>
        {featured.map((p) => (
          <article key={p.id} id={p.id} className="feature" aria-labelledby={`t-${p.id}`}>
            <header>
              <h3 id={`t-${p.id}`}>{t(p.title)}</h3>
              <p className="org">{t(p.org)}</p>
              <p className="meta">{t(p.kind)}<br />{t(p.date)}</p>
              {p.site && (
                <a className="link mt-4" href={p.site} target="_blank" rel="noopener">
                  {t(ui.visitSite)}<span className="sr-only"> {t(p.org)} ({t(ui.newTab)})</span>
                </a>
              )}
            </header>
            <Steps project={p} />
          </article>
        ))}
        <div className="cards">
          {cards.map((c) => (
            <article key={c.id} id={c.id} className={`card card-${c.id}`} aria-labelledby={`t-${c.id}`}>
              <h3 id={`t-${c.id}`}>{t(c.title)}</h3>
              <p className="org">{t(c.org)}</p>
              <p className="meta">{t(c.kind)}<br />{t(c.date)}</p>
              <ul>{c.points.map((x, i) => <li key={i}>{t(x)}</li>)}</ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

export function Experience() {
  const { t } = usePrefs()
  return (
    <section id="experience" className="sec tint" aria-labelledby="h-experience">
      <div className="wrap">
        <h2 id="h-experience">{t(experienceTitle)}</h2>
        <ol className="jobs">
          {jobs.map((j, i) => (
            <li key={i}>
              <p className="when">{t(j.date)}</p>
              <div>
                <h3>{t(j.role)}</h3>
                <p className="org">{t(j.org)}</p>
              </div>
              <div>
                {j.points && <ul>{j.points.map((p, k) => <li key={k}>{t(p)}</li>)}</ul>}
                {j.project && (
                  <a className="link" href={`#${j.project}`}>{t(ui.seeProject)}<span className="sr-only"> {t(projectNames[j.project])}</span></a>
                )}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

export function Education() {
  const { t } = usePrefs()
  return (
    <section id="education" className="sec" aria-labelledby="h-education">
      <div className="wrap">
        <h2 id="h-education">{t(education.title)}</h2>
        <ol className="edu">
          {education.items.map((e, i) => (
            <li key={i}>
              <p className="when">{e.date}</p>
              <div><h3>{t(e.h)}</h3><p className="org">{t(e.p)}</p></div>
            </li>
          ))}
        </ol>
        <div className="mt-20 grid gap-x-20 gap-y-14 lg:grid-cols-[1.7fr_1fr]">
          <div>
            <h3 className="sub">{t(education.certTitle)}</h3>
            <dl className="defs">
              {education.certs.map((c) => <div key={c.h}><dt>{c.h}</dt><dd>{t(c.p)}</dd></div>)}
            </dl>
          </div>
          <div>
            <h3 className="sub">{t(education.langTitle)}</h3>
            <dl className="defs langs">
              {education.langs.map((l) => <div key={l.h.en}><dt>{t(l.h)}</dt><dd>{t(l.p)}</dd></div>)}
            </dl>
          </div>
        </div>
      </div>
    </section>
  )
}

export function Contact() {
  const { t } = usePrefs()
  const [msg, setMsg] = useState<'copied' | 'copyFail' | null>(null)
  const copy = async () => {
    try { await navigator.clipboard.writeText(EMAIL); setMsg('copied') } catch { setMsg('copyFail') }
    setTimeout(() => setMsg(null), 3000)
  }
  return (
    <section id="contact" className="sec contact" aria-labelledby="h-contact">
      <div className="wrap">
        <h2 id="h-contact">{t(contact.title)}</h2>
        <p>{t(contact.body)}</p>
        <a className="mail" href={`mailto:${EMAIL}`}>{EMAIL.split('@')[0]}<wbr />@{EMAIL.split('@')[1]}</a>
        <div className="flex flex-wrap items-center gap-3">
          <CvButtons />
          <button type="button" className="btn btn-line" onClick={copy}>{t(ui.copy)}</button>
          <span role="status" className="min-h-6">{msg && t(ui[msg])}</span>
        </div>
        <div className="foot">
          <span>Maryem Ben Salem</span>
          <a className="link" href="#home">{t(ui.backTop)}</a>
        </div>
      </div>
    </section>
  )
}
