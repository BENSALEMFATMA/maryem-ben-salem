import { useEffect } from 'react'
import { ui } from './content'
import Cursor from './Cursor'
import Header from './Header'
import Hero from './Hero'
import { PrefsProvider, usePrefs } from './prefs'
import { About, Contact, Education, Experience, Projects, Skills } from './Sections'

function Page() {
  const { t } = usePrefs()
  useEffect(() => {
    // The page is drawn after load, so a shared link to a section needs a nudge.
    if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView()
  }, [])
  return (
    <>
      <a className="skip" href="#main">{t(ui.skip)}</a>
      <Header />
      <main id="main" tabIndex={-1}>
        <Hero />
        <About />
        <Skills />
        <Projects />
        <Experience />
        <Education />
        <Contact />
      </main>
      <Cursor />
    </>
  )
}

export default function App() {
  return <PrefsProvider><Page /></PrefsProvider>
}
