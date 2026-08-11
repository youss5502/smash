import { useEffect, useRef } from 'react'
import { gsap, prefersReducedMotion } from '../lib/motion'
import { CLOSER } from '../content/scenes'
import Subject from './Subject'

/**
 * The close. One shot, one line, one control.
 *
 * The button is a real <button> with no handler yet rather than an <a href="#">
 * — a link that goes nowhere is a broken promise, a button that is not wired is
 * just unwired. Give it an onClick or swap it for an anchor when the
 * destination exists.
 */
export default function FinalCta() {
  const rootRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const root = rootRef.current
    if (!root || prefersReducedMotion()) return

    const ctx = gsap.context((self) => {
      gsap.fromTo(
        self.selector!('.closer__reveal'),
        { opacity: 0, y: 12, filter: 'blur(3px)' },
        {
          opacity: 1,
          y: 0,
          filter: 'blur(0px)',
          duration: 0.85,
          ease: 'expo.out',
          stagger: 0.08,
          scrollTrigger: {
            trigger: root,
            start: 'top 70%',
            toggleActions: 'play none none reverse',
          },
        },
      )
    }, root)

    return () => ctx.revert()
  }, [])

  return (
    <section className="closer" id="start-a-project" ref={rootRef}>
      <div className="closer__glow" aria-hidden="true" />

      <div className="closer__inner">
        <div className="closer__shot closer__reveal">
          <Subject className="subject--closer" sizes="(min-width: 60rem) 34vw, 70vw" />
        </div>

        <h2 className="closer__title closer__reveal">
          {CLOSER.title.map((line) => (
            <span className="closer__line" key={line}>
              {line}
            </span>
          ))}
        </h2>

        <p className="closer__by closer__reveal">{CLOSER.by}</p>
        <p className="closer__ask closer__reveal">{CLOSER.ask}</p>

        <div className="closer__reveal">
          <button type="button" className="closer__cta">
            {CLOSER.cta}
          </button>
        </div>
      </div>
    </section>
  )
}
