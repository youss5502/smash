/**
 * Scene content. The reel is a sequence, so the numbering is real information:
 * it is the order the process happens in, not decoration.
 *
 * NAV drives the HUD (index bar + shot chip) and includes scenes that are not
 * built yet, marked `pending` so nothing links to a destination that does not
 * exist. SCENES drives the generic <Scene /> component — the hero renders
 * itself, because its motion is one-of-a-kind and abstracting over a single
 * special case buys nothing.
 */

export type NavEntry = {
  id: string
  index: string
  nav: string
  status: 'built' | 'pending'
}

export const NAV: readonly NavEntry[] = [
  { id: 'the-sear', index: '01', nav: 'SEAR', status: 'built' },
  { id: 'the-film', index: '02', nav: 'COOK', status: 'built' },
  { id: 'the-line-up', index: '03', nav: 'LINE-UP', status: 'built' },
]

/**
 * The scrubbed film. One continuous take, cut into four phases by frame index —
 * the phases only change the copy and the HUD label, never the playback.
 *
 * Boundaries were read off the extracted sequence, not guessed:
 *   088  press still down, sparks off the plate
 *   089  press starts lifting
 *   118  cheese lowered onto the patty
 *   119  cheese down, hand withdrawing
 *   150  cheese fully melted
 *   151  bloom cut, the build starts floating apart
 */
export type FilmPhase = {
  id: string
  /** First frame (1-based) this phase owns. */
  from: number
  label: string
  eyebrow: string
  title: string
  body: string
}

export const FILM = {
  id: 'the-film',
  index: '02',
  phases: [
    {
      id: 'press',
      from: 1,
      label: 'THE PRESS',
      eyebrow: 'ONE TAKE // PHASE 01',
      title: 'The Press',
      body: 'Ninety-two grams of loose-packed chuck meets carbon steel at 260°C. The weight goes on once and stays there.',
    },
    {
      id: 'lift',
      from: 89,
      label: 'THE LIFT',
      eyebrow: 'ONE TAKE // PHASE 02',
      title: 'The Lift',
      body: 'Four seconds under the press, then off. Everything that makes the crust has already happened by now.',
    },
    {
      id: 'melt',
      from: 119,
      label: 'THE MELT',
      eyebrow: 'ONE TAKE // PHASE 03',
      title: 'The Melt',
      body: 'American, laid on while the plate is still working. It goes over the edge or it was cut too small.',
    },
    {
      id: 'assemble',
      from: 151,
      label: 'THE BUILD',
      eyebrow: 'ONE TAKE // PHASE 04',
      title: 'The Build',
      body: 'Brioche, pickle, shredded lettuce, house sauce. Closed in the order it was always going to close in.',
    },
  ] as readonly FilmPhase[],
}

/**
 * The menu. Deliberately not numbered — these are parallel choices, not a
 * sequence, and numbering them would be decoration pretending to be structure.
 * What separates them is what a customer actually picks on: what's in it, and
 * how hot it runs.
 */
export type LineUpItem = {
  id: string
  name: string
  shot: string
  build: string
  /** 0–5, rendered as a meter. */
  heat: number
  note: string
  price: string
}

/**
 * Craft proof before the close. Three figures, nothing else — the restraint is
 * the argument. No chapter number: the numbered series belongs to the three
 * sections in the HUD index, and inventing an 04 here would contradict it.
 */
export const METHOD = {
  eyebrow: 'PROOF OF WORK',
  title: 'The Method',
  stats: [
    { id: 'beef', figure: '92G', label: 'LOOSE-PACKED BEEF' },
    { id: 'plate', figure: '260°C', label: 'CARBON STEEL' },
    { id: 'press', figure: '01 PRESS', label: 'NO SECOND TAKE' },
  ],
} as const

export const CLOSER = {
  title: ['Made under pressure.', 'Built to be remembered.'],
  by: 'A cinematic food experience by Mina Adel.',
  ask: 'Want your brand to feel this alive?',
  cta: 'Start a project',
} as const

export const LINEUP: readonly LineUpItem[] = [
  {
    id: 'original',
    name: 'The Original',
    shot: '/assets/lineup-original.webp',
    build: 'DOUBLE BEEF',
    heat: 1,
    price: '$9',
    note: 'Two smashed patties, American cheese, dill pickle, raw onion, yellow mustard. The one every other build gets measured against.',
  },
  {
    id: 'inferno',
    name: 'The Inferno',
    shot: '/assets/lineup-inferno.webp',
    build: 'DOUBLE BEEF',
    heat: 5,
    price: '$11',
    note: 'Fermented chilli, crisp fried onion, aged pepper jack, fresh red chilli on top. It does not ask how you feel about heat.',
  },
  {
    id: 'crispy',
    name: 'The Crispy',
    shot: '/assets/lineup-crispy.webp',
    build: 'BUTTERMILK CHICKEN',
    heat: 2,
    price: '$10',
    note: 'Buttermilk-brined thigh fried to a shattering crust, dill pickle, shredded lettuce, house sauce.',
  },
]

