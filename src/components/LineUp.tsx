import { useEffect, useRef } from 'react'
import { gsap, prefersReducedMotion } from '../lib/motion'
import { LINEUP, NAV } from '../content/scenes'

/** Read from NAV so the heading can never drift from the HUD index again. */
const INDEX = NAV.find((entry) => entry.id === 'the-line-up')?.index ?? ''

const HEAT_STEPS = [1, 2, 3, 4, 5]

export default function LineUp() {
  const rootRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const root = rootRef.current
    if (!root || prefersReducedMotion()) return

    const ctx = gsap.context((self) => {
      const select = self.selector!
      const [grid] = select('.lineup__grid')

      // Triggered, not scrubbed: a card's arrival shouldn't play back at
      // whatever speed the reader happens to be scrolling. It still reverses
      // on the way up, like everything else on the page.
      gsap.fromTo(
        select('.lineup__head'),
        { opacity: 0, y: 18, filter: 'blur(6px)' },
        {
          opacity: 1,
          y: 0,
          filter: 'blur(0px)',
          duration: 0.7,
          ease: 'expo.out',
          scrollTrigger: {
            trigger: root,
            start: 'top 72%',
            toggleActions: 'play none none reverse',
          },
        },
      )

      gsap.fromTo(
        select('.card'),
        { opacity: 0, y: 26, filter: 'blur(8px)' },
        {
          opacity: 1,
          y: 0,
          filter: 'blur(0px)',
          duration: 0.7,
          ease: 'expo.out',
          stagger: 0.09,
          scrollTrigger: {
            trigger: grid,
            start: 'top 84%',
            toggleActions: 'play none none reverse',
          },
        },
      )
    }, root)

    return () => ctx.revert()
  }, [])

  return (
    <section className="lineup" id="the-line-up" ref={rootRef}>
      <div className="lineup__glow" aria-hidden="true" />

      <div className="lineup__inner">
        <header className="lineup__head">
          <p className="lineup__eyebrow">THE MENU // THREE BUILDS</p>
          <h2 className="lineup__title">
            <span className="lineup__num">// {INDEX}.</span> The Line-Up
          </h2>
        </header>

        <ul className="lineup__grid">
          {LINEUP.map((item) => (
            <li className="card" key={item.id}>
              <div className="card__frame">
                <span className="card__halo" aria-hidden="true" />
                <img
                  className="card__shot"
                  src={item.shot}
                  width={800}
                  height={620}
                  loading="lazy"
                  decoding="async"
                  alt=""
                />
              </div>

              <h3 className="card__name">{item.name}</h3>

              <dl className="card__specs">
                <div className="card__spec">
                  <dt>BUILD</dt>
                  <dd>{item.build}</dd>
                </div>
                <div className="card__spec">
                  <dt>HEAT</dt>
                  <dd>
                    <span className="card__heat">
                      {HEAT_STEPS.map((step) => (
                        <i key={step} data-on={step <= item.heat ? '' : undefined} />
                      ))}
                      <span className="u-visually-hidden">{item.heat} of 5</span>
                    </span>
                  </dd>
                </div>
                <div className="card__spec">
                  <dt>PRICE</dt>
                  <dd>{item.price}</dd>
                </div>
              </dl>

              <p className="card__note">{item.note}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
