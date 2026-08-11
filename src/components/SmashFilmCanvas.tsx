import { useEffect, useRef, useState } from 'react'
import { gsap, prefersReducedMotion } from '../lib/motion'
import { FILM } from '../content/scenes'

/**
 * The cook, as a scroll-scrubbed frame sequence.
 *
 * Not a <video>: the point is that scroll position IS the transport, so the
 * sequence has to seek to an exact frame in both directions with no decode
 * latency. 224 stills on a canvas do that; a media element does not.
 *
 * Nothing goes through React state per frame — the scrubber writes straight to
 * the 2D context. React only hears about the four phase changes, which is four
 * renders across the whole section.
 */

// Vite resolves these at build time into hashed URLs. Sorting the keys is what
// guarantees frame order — the zero-padded filenames make a plain
// lexicographic sort correct.
const FRAME_MODULES = import.meta.glob('../assets/sequence/smash/*.webp', {
  eager: true,
  query: '?url',
  import: 'default',
}) as Record<string, string>

const ALL_FRAMES: readonly string[] = Object.keys(FRAME_MODULES)
  .sort()
  .map((key) => FRAME_MODULES[key])

/** Phones step through every third frame — same files, a third of the fetches. */
const MOBILE_STRIDE = 3
const PRELOAD_CONCURRENCY = 8

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.decoding = 'async'
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error(src))
    img.src = src
  })
}

function phaseIndexForFrame(sourceFrame: number): number {
  let found = 0
  FILM.phases.forEach((phase, i) => {
    if (sourceFrame + 1 >= phase.from) found = i
  })
  return found
}

export default function SmashFilmCanvas() {
  const sectionRef = useRef<HTMLElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [phase, setPhase] = useState(0)

  useEffect(() => {
    const section = sectionRef.current
    const canvas = canvasRef.current
    if (!section || !canvas) return

    const context = canvas.getContext('2d', { alpha: false })
    if (!context) return

    const reduced = prefersReducedMotion()
    const mm = gsap.matchMedia()

    // The breakpoint drives both stride and fit, and it has to stay reactive:
    // reading matchMedia once at mount races the first layout pass and can
    // silently hand a phone the full 224-frame desktop set.
    mm.add(
      { isDesktop: '(min-width: 60rem)', isHandheld: '(max-width: 59.999rem)' },
      (mediaContext) => {
        const { isHandheld } = mediaContext.conditions as { isHandheld: boolean }
        const stride = isHandheld ? MOBILE_STRIDE : 1

        // The frames this pass uses, plus a way back to the source index —
        // the phase boundaries are expressed in source frames.
        const frames = ALL_FRAMES.filter((_, i) => i % stride === 0)
        const sourceIndexOf = (i: number) => i * stride

        // Reflects which set is actually live, for verification.
        section.dataset.frames = String(frames.length)
        section.dataset.fit = isHandheld ? 'contain' : 'cover'

        const images: (HTMLImageElement | undefined)[] = new Array(frames.length)
        let disposed = false
        let lastDrawn = -1
        let lastPhase = -1

        /** Nearest decoded frame, so scrubbing never blanks mid-preload. */
        const nearest = (i: number): HTMLImageElement | undefined => {
          if (images[i]) return images[i]
          for (let d = 1; d < images.length; d++) {
            if (images[i - d]) return images[i - d]
            if (images[i + d]) return images[i + d]
          }
          return undefined
        }

        /**
         * Sizes the backing store to the element. Runs before every draw rather
         * than only on resize: devicePixelRatio can still read 1 when the effect
         * first fires, which would leave the canvas at CSS resolution and soft
         * on a HiDPI screen for the rest of the session.
         */
        const resize = () => {
          const dpr = Math.min(window.devicePixelRatio || 1, 2)
          const { width, height } = canvas.getBoundingClientRect()
          const w = Math.round(width * dpr)
          const h = Math.round(height * dpr)
          if (canvas.width === w && canvas.height === h) return
          canvas.width = w
          canvas.height = h
        }

        const draw = (i: number) => {
          const img = nearest(i)
          if (!img) return
          resize()
          const cw = canvas.width
          const ch = canvas.height
          const byWidth = cw / img.naturalWidth
          const byHeight = ch / img.naturalHeight
          // A 16:9 film cover-fitted into a tall phone viewport crops down to a
          // sliver of the action, so portrait letterboxes instead.
          const scale = isHandheld
            ? Math.min(byWidth, byHeight)
            : Math.max(byWidth, byHeight)
          const w = img.naturalWidth * scale
          const h = img.naturalHeight * scale
          context.fillStyle = '#0b0d12'
          context.fillRect(0, 0, cw, ch)
          context.drawImage(img, (cw - w) / 2, (ch - h) / 2, w, h)
          lastDrawn = i
        }

        const onResize = () => {
          if (lastDrawn >= 0) draw(lastDrawn)
        }
        window.addEventListener('resize', onResize)

        const preloadRest = async () => {
          let next = 1
          const worker = async () => {
            while (next < frames.length && !disposed) {
              const i = next++
              try {
                images[i] = await loadImage(frames[i])
              } catch {
                /* a dropped frame just falls back to its neighbour */
              }
            }
          }
          await Promise.all(
            Array.from({ length: PRELOAD_CONCURRENCY }, () => worker()),
          )
        }

        // Poster frame first and alone, so something is on screen before the
        // rest of the sequence starts competing for the connection.
        loadImage(frames[0])
          .then((img) => {
            if (disposed) return
            images[0] = img
            draw(0)
            return preloadRest()
          })
          .catch(() => {})

        if (reduced) {
          // Poster only; the section collapses to one screen and scrolls past.
          return () => {
            disposed = true
            window.removeEventListener('resize', onResize)
          }
        }

        const state = { frame: 0 }
        const scrubber = gsap.to(state, {
          frame: frames.length - 1,
          ease: 'none',
          snap: 'frame',
          scrollTrigger: {
            // Sticky does the pinning (see .film__stage). ScrollTrigger's own
            // pin would inject a pin-spacer and shift every section below it,
            // which is exactly what the heat-wipe boundaries are measured from.
            trigger: section,
            start: 'top top',
            end: 'bottom bottom',
            scrub: true,
          },
          onUpdate: () => {
            const i = state.frame
            if (i !== lastDrawn) draw(i)
            const p = phaseIndexForFrame(sourceIndexOf(i))
            if (p !== lastPhase) {
              lastPhase = p
              setPhase(p)
              // The HUD chip is the existing readout; it only needs to know
              // which phase is live. Four dispatches per pass, not one a frame.
              window.dispatchEvent(
                new CustomEvent('smash:phase', { detail: FILM.phases[p].label }),
              )
            }
          },
        })

        // At exactly progress 0 onUpdate has not run yet, so without this the
        // chip would still read the section's own name until the first scroll.
        window.dispatchEvent(
          new CustomEvent('smash:phase', { detail: FILM.phases[0].label }),
        )

        return () => {
          disposed = true
          window.removeEventListener('resize', onResize)
          scrubber.scrollTrigger?.kill()
          scrubber.kill()
        }
      },
    )

    return () => mm.revert()
  }, [])

  const active = FILM.phases[phase]

  return (
    <section className="scene film" id={FILM.id} ref={sectionRef}>
      <div className="scene__stage film__stage">
        <canvas className="film__canvas" ref={canvasRef} aria-hidden="true" />

        <div className="film__scrim" aria-hidden="true" />

        <div className="scene__inner film__inner">
          <div className="scene__copy film__copy">
            <p className="scene__eyebrow">{active.eyebrow}</p>
            <h2 className="scene__title">
              <span className="scene__num">// {FILM.index}.</span> {active.title}
            </h2>
            <p className="scene__body">{active.body}</p>
          </div>
        </div>

        <div className="vignette" aria-hidden="true" />
      </div>
    </section>
  )
}
