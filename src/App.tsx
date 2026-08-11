import { useEffect } from 'react'
import { initSmoothScroll } from './lib/motion'
import Hud from './components/Hud'
import Hero from './components/Hero'
import SmashFilmCanvas from './components/SmashFilmCanvas'
import LineUp from './components/LineUp'
import HeatWipe from './components/HeatWipe'

export default function App() {
  useEffect(() => initSmoothScroll(), [])

  return (
    <>
      <Hud />
      <main>
        <Hero />
        <SmashFilmCanvas />
        <LineUp />
      </main>
      <HeatWipe />
      <div className="grain" aria-hidden="true" />
    </>
  )
}
