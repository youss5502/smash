import { useEffect, useRef } from 'react'
import { gsap, prefersReducedMotion } from '../lib/motion'
import Subject from './Subject'

export default function Hero() {
  const heroRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const hero = heroRef.current
    if (!hero || prefersReducedMotion()) return

    const ctx = gsap.context((self) => {
      const stage = self.selector!('.hero__stage')
      const title = self.selector!('.hero__title')
      const lines = self.selector!('.hero__title-line')

      /* ---- Opening shot: one orchestrated moment, then it never repeats. --
         The headline rises out of its mask while the display face widens from
         condensed to fully extended — the word flattens the way the patty
         does. The griddle blooms once, on the frame the type lands.
         ponytail: `font-stretch` is a layout-affecting property, so this one
         tween is not composited. It runs on a single element for ~1.2s at load
         and is gated behind reduced motion. If it ever profiles hot, bake the
         headline to SVG and morph the paths instead. */
      gsap
        .timeline({ defaults: { ease: 'expo.out' } })
        .fromTo(
          '.hero__eyebrow',
          { opacity: 0, y: 10, filter: 'blur(6px)' },
          { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.7 },
          0.15,
        )
        // `y: 0` is load-bearing: the CSS pre-state is a transform, and GSAP
        // otherwise keeps that px offset and stacks yPercent on top of it.
        .fromTo(
          lines,
          { yPercent: 112, y: 0 },
          { yPercent: 0, y: 0, duration: 1.05, stagger: 0.085 },
          0.3,
        )
        .fromTo(
          title,
          { '--stretch': '66%' },
          { '--stretch': '125%', duration: 1.25 },
          0.3,
        )
        .to(stage, { '--bloom': 1, duration: 0.26, ease: 'power2.out' }, 1.02)
        .to(stage, { '--bloom': 0, duration: 1.5, ease: 'power2.inOut' }, 1.28)
        .fromTo(
          '.hero__support',
          { opacity: 0, y: 12, filter: 'blur(6px)' },
          { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.75 },
          1.12,
        )

      /* ---- Scrubbed camera move ----------------------------------------
         The copy leaves upward and out of focus; the subject pushes in; the
         griddle comes up to full heat and the vignette closes around it. */
      const mm = gsap.matchMedia()

      mm.add(
        {
          isDesktop: '(min-width: 60rem)',
          isHandheld: '(max-width: 59.999rem)',
        },
        (context) => {
          const { isDesktop } = context.conditions as { isDesktop: boolean }

          const scrub = gsap.timeline({
            defaults: { ease: 'none', duration: 1 },
            scrollTrigger: {
              trigger: hero,
              start: 'top top',
              end: 'bottom bottom',
              scrub: 0.6,
            },
          })

          scrub
            .to(
              '.hero__copy',
              {
                yPercent: isDesktop ? -30 : -22,
                opacity: 0,
                // Blur on a large text block is expensive on phones — desktop only.
                ...(isDesktop ? { filter: 'blur(14px)' } : null),
                duration: 0.46,
              },
              0,
            )
            .to(
              stage,
              {
                '--push': isDesktop ? 1.34 : 1.14,
                '--glow': 1,
                '--vig': 1,
              },
              0,
            )
            .to('.smoke', { yPercent: isDesktop ? -12 : -6 }, 0)
            // Sparks catch as the plate is stoked, then settle. They exist for
            // the first third of the move only — a flourish, not a loop.
            .to(stage, { '--spark': 1, duration: 0.14 }, 0)
            .to(stage, { '--spark': 0, duration: 0.32 }, 0.24)
        },
      )
    }, hero)

    return () => ctx.revert()
  }, [])

  return (
    <section className="hero" ref={heroRef} id="the-sear">
      <div className="hero__stage">
        <div className="spot" aria-hidden="true" />

        <div className="griddle" aria-hidden="true">
          <div className="griddle__plate" />
          <div className="griddle__core" />
        </div>

        <div className="hero__inner">
          {/* Steam and sparks are anchored to this box, so they follow the
              subject wherever the layout puts it. */}
          <div className="hero__object" aria-hidden="true">
            <span className="subject__halo" />
            <Subject className="subject--hero" />

            <div className="smoke">
              <i />
              <i />
              <i />
              <i />
            </div>

            <div className="sparks">
              <i />
              <i />
              <i />
              <i />
              <i />
              <i />
            </div>
          </div>

          <div className="hero__copy">
            <p className="hero__eyebrow">
              FIRE-GRIDDLED <b>//</b> EST. 2026
            </p>

            <h1 className="hero__title">
              <span className="hero__title-mask">
                <span className="hero__title-line">Smash</span>
              </span>
              <span className="hero__title-mask">
                <span className="hero__title-line">
                  <span className="hero__title-slash">/</span> Made Loud
                </span>
              </span>
            </h1>

            <p className="hero__support">BEEF. HEAT. NO APOLOGIES.</p>
          </div>
        </div>

        <div className="vignette" aria-hidden="true" />
      </div>
    </section>
  )
}
