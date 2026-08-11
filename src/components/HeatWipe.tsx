import { useEffect, useRef } from 'react'
import { gsap, prefersReducedMotion } from '../lib/motion'
import { NAV } from '../content/scenes'

/**
 * The handoff between scenes.
 *
 * One fixed layer for the whole page. Each boundary gets a timeline that runs
 * `--heat` 0 → 1 → 0 while the outgoing stage slides away, so the transition is
 * scrubbed by scroll and reverses exactly when you scroll back up. Outside its
 * range every timeline clamps to 0, so the layer is invisible — and cheap —
 * everywhere except the boundaries themselves.
 *
 * The layer only ever adds light (`screen`) and is masked away at the top and
 * bottom, so it can brighten a scene but can never cover the HUD or hide type.
 */
export default function HeatWipe() {
  const layerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const layer = layerRef.current
    if (!layer || prefersReducedMotion()) return

    const sections = NAV.filter((entry) => entry.status === 'built')
      .map((entry) => document.getElementById(entry.id))
      .filter((el): el is HTMLElement => el !== null)

    if (sections.length < 2) return

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia()

      mm.add(
        { isDesktop: '(min-width: 60rem)', isHandheld: '(max-width: 59.999rem)' },
        (context) => {
          const { isDesktop } = context.conditions as { isDesktop: boolean }

          sections.slice(1).forEach((incoming, i) => {
            const outgoing = sections[i]
            const outgoingStage = outgoing.querySelector<HTMLElement>(
              '.hero__stage, .scene__stage',
            )

            const tl = gsap.timeline({
              defaults: { ease: 'none' },
              scrollTrigger: {
                // Exactly the window in which the outgoing stage unsticks and
                // scrolls off, trimmed at both ends to keep the flare short.
                trigger: incoming,
                start: 'top bottom-=12%',
                end: 'top top+=12%',
                scrub: 0.45,
              },
            })

            tl.fromTo(layer, { '--heat': 0 }, { '--heat': 1, duration: 0.45 }, 0).to(
              layer,
              { '--heat': 0, duration: 0.55 },
              0.45,
            )

            // A short focus pull on the scene that is leaving. By this point its
            // copy has already faded out, so nothing readable is ever blurred.
            // Desktop only — a full-viewport blur is not worth it on a phone.
            if (outgoingStage && isDesktop) {
              tl.fromTo(
                outgoingStage,
                { filter: 'blur(0px)' },
                { filter: 'blur(3px)', duration: 0.45 },
                0,
              ).to(outgoingStage, { filter: 'blur(0px)', duration: 0.55 }, 0.45)
            }
          })
        },
      )
    })

    return () => ctx.revert()
  }, [])

  return (
    <div className="heat" ref={layerRef} aria-hidden="true">
      <span className="heat__veil" />
      <span className="heat__glow" />
      <span className="heat__haze" />
    </div>
  )
}
