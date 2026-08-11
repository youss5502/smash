import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'

gsap.registerPlugin(ScrollTrigger)

const REDUCED_MOTION = '(prefers-reduced-motion: reduce)'

export function prefersReducedMotion(): boolean {
  return window.matchMedia(REDUCED_MOTION).matches
}

/**
 * Smooth scroll, driven off GSAP's ticker so scrub timelines stay in sync with
 * the interpolated position rather than the raw one. Returns a teardown.
 */
export function initSmoothScroll(): () => void {
  if (prefersReducedMotion()) return () => {}

  const lenis = new Lenis({ lerp: 0.1 })
  const raf = (time: number) => lenis.raf(time * 1000)

  lenis.on('scroll', ScrollTrigger.update)
  gsap.ticker.add(raf)
  gsap.ticker.lagSmoothing(0)

  // Dev-only handle so the running scene can be driven from the console /
  // an automated pass. Stripped from production builds.
  if (import.meta.env.DEV) {
    Object.assign(window, { __smash: { gsap, ScrollTrigger, lenis } })
  }

  return () => {
    gsap.ticker.remove(raf)
    gsap.ticker.lagSmoothing(500, 33)
    lenis.destroy()
  }
}

export { gsap, ScrollTrigger }
