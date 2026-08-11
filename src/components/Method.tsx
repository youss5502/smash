import { useEffect, useRef } from 'react'
import { gsap, prefersReducedMotion } from '../lib/motion'
import { METHOD } from '../content/scenes'

/**
 * Craft proof, set as an editorial spread.
 *
 * One trigger per row rather than one group stagger: each figure arrives on its
 * own as you reach it, which is what makes it read as a page turning instead of
 * a list animating. The move is deliberately the smallest one on the site —
 * opacity, 12px, 3px of blur, and nothing else.
 */
export default function Method() {
  const rootRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const root = rootRef.current
    if (!root || prefersReducedMotion()) return

    const ctx = gsap.context((self) => {
      const reveal = (target: Element, start: string) =>
        gsap.fromTo(
          target,
          { opacity: 0, y: 12, filter: 'blur(3px)' },
          {
            opacity: 1,
            y: 0,
            filter: 'blur(0px)',
            duration: 0.8,
            ease: 'expo.out',
            scrollTrigger: {
              trigger: target,
              start,
              toggleActions: 'play none none reverse',
            },
          },
        )

      self.selector!('.method__head').forEach((el: Element) => reveal(el, 'top 84%'))
      self.selector!('.method__row').forEach((el: Element) => reveal(el, 'top 88%'))
    }, root)

    return () => ctx.revert()
  }, [])

  return (
    <section className="method" id="the-method" ref={rootRef}>
      <div className="method__floor" aria-hidden="true" />

      <div className="method__inner">
        <header className="method__head">
          <p className="method__eyebrow">{METHOD.eyebrow}</p>
          <h2 className="method__title">
            <span className="method__slash">//</span> {METHOD.title}
          </h2>
        </header>

        <dl className="method__list">
          {METHOD.stats.map((stat) => (
            <div className="method__row" key={stat.id}>
              <dt className="method__figure">{stat.figure}</dt>
              <dd className="method__label">{stat.label}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
