import large from '../assets/burger-1186.webp'
import small from '../assets/burger-700.webp'

/**
 * The one photographed asset on the site, reused across every scene at
 * different framings — same object, moving camera. Grading into the dark
 * scene happens in CSS (`.subject`), not here.
 */
export default function Subject({
  className = '',
  sizes = '(min-width: 60rem) 30vw, 64vw',
}: {
  className?: string
  /** Override when a caller renders the shot larger than the hero does. */
  sizes?: string
}) {
  return (
    <img
      className={`subject ${className}`.trim()}
      src={large}
      srcSet={`${small} 700w, ${large} 1186w`}
      sizes={sizes}
      width={1186}
      height={954}
      alt=""
      decoding="async"
    />
  )
}
