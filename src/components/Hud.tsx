import { useEffect, useRef, useState } from 'react'
import { gsap, ScrollTrigger, prefersReducedMotion } from '../lib/motion'
import { NAV, FILM } from '../content/scenes'

const pad = (n: number) => String(Math.floor(n)).padStart(2, '0')

/** Camera-style timecode at 24fps — HH:MM:SS:FF. */
function timecode(elapsedMs: number): string {
  const s = elapsedMs / 1000
  return `${pad(s / 3600)}:${pad((s / 60) % 60)}:${pad(s % 60)}:${pad((s * 24) % 24)}`
}

export default function Hud() {
  const hudRef = useRef<HTMLDivElement>(null)
  const timeRef = useRef<HTMLSpanElement>(null)
  const [activeId, setActiveId] = useState(NAV[0].id)
  const [filmPhase, setFilmPhase] = useState<string | null>(null)

  // The film reports its phase; every other section just uses its own name.
  useEffect(() => {
    const onPhase = (event: Event) =>
      setFilmPhase((event as CustomEvent<string>).detail)
    window.addEventListener('smash:phase', onPhase)
    return () => window.removeEventListener('smash:phase', onPhase)
  }, [])

  // Which scene is under the camera. Changes a handful of times per page, so
  // React state is the right cost here — unlike scroll progress, which is
  // written straight to a CSS variable below.
  useEffect(() => {
    const triggers = NAV.filter((entry) => entry.status === 'built').flatMap((entry) => {
      const el = document.getElementById(entry.id)
      if (!el) return []
      return ScrollTrigger.create({
        trigger: el,
        start: 'top 45%',
        end: 'bottom 45%',
        onToggle: (self) => {
          if (self.isActive) setActiveId(entry.id)
        },
      })
    })

    return () => triggers.forEach((t) => t.kill())
  }, [])

  useEffect(() => {
    const hud = hudRef.current
    if (!hud) return

    // Scroll position feeds the rail node and the film strip through one var.
    const progress = ScrollTrigger.create({
      trigger: document.documentElement,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (self) => hud.style.setProperty('--p', String(self.progress)),
    })

    if (prefersReducedMotion()) return () => progress.kill()

    const ctx = gsap.context(() => {
      gsap
        .timeline({ defaults: { ease: 'expo.out' } })
        .fromTo(
          '.hud__bracket',
          { opacity: 0, scale: 0.9 },
          { opacity: 1, scale: 1, duration: 0.9, stagger: 0.05 },
          0.05,
        )
        .fromTo(
          '.hud__top',
          { opacity: 0, y: -8, filter: 'blur(6px)' },
          { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.8 },
          0.2,
        )
        .fromTo(
          ['.hud__strip', '.hud__rail'],
          { opacity: 0, y: 10, filter: 'blur(6px)' },
          { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.8, stagger: 0.08 },
          1.15,
        )
    }, hud)

    // Only touch the DOM when the rendered string actually changes (~24×/s).
    let frame = 0
    let last = ''
    const started = performance.now()
    const tick = (now: number) => {
      const next = timecode(now - started)
      if (next !== last && timeRef.current) {
        last = next
        timeRef.current.textContent = next
      }
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)

    return () => {
      progress.kill()
      ctx.revert()
      cancelAnimationFrame(frame)
    }
  }, [])

  const active = NAV.find((entry) => entry.id === activeId) ?? NAV[0]

  return (
    <div className="hud" ref={hudRef}>
      <span className="hud__bracket hud__bracket--tl" aria-hidden="true" />
      <span className="hud__bracket hud__bracket--tr" aria-hidden="true" />
      <span className="hud__bracket hud__bracket--bl" aria-hidden="true" />
      <span className="hud__bracket hud__bracket--br" aria-hidden="true" />

      <div className="hud__top">
        <p className="hud__mark">
          <b>SMASH</b>
          <em>FIRE-GRIDDLED</em>
        </p>

        {/*
          Scene index, not a link bar. Only the scene that exists is a link;
          the rest stay dimmed until Phase 3 builds them, so nothing here
          promises a destination it cannot reach.
        */}
        <ol className="hud__nav">
          {NAV.map((entry) => (
            <li
              key={entry.id}
              aria-current={entry.id === activeId ? 'step' : undefined}
              data-status={entry.status}
            >
              {entry.status === 'built' ? (
                <a href={`#${entry.id}`}>
                  <b>{entry.index}.</b> {entry.nav}
                </a>
              ) : (
                <>
                  <b>{entry.index}.</b> {entry.nav}
                </>
              )}
            </li>
          ))}
        </ol>
        <p className="hud__rec" aria-hidden="true">
          <i className="hud__rec-dot" />
          REC
          <span className="hud__rec-time" ref={timeRef}>
            00:00:00:00
          </span>
        </p>
      </div>

      <div className="hud__rail" aria-hidden="true">
        <span className="hud__rail-label">SCROLL TO EXPLORE</span>
        <span className="hud__rail-track">
          <i />
        </span>
      </div>

      <div className="hud__strip" aria-hidden="true">
        <span className="hud__chip">
          <b>// {active.index}.</b>{' '}
          {active.id === FILM.id && filmPhase ? filmPhase : `THE ${active.nav}`}
        </span>
        <span className="hud__film">
          <i />
        </span>
      </div>
    </div>
  )
}
