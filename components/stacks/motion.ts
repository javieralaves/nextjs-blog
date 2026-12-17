// Where a sheet is, in the canvas and in the hand. Both ends of the movement use
// the same list of transforms, so a sheet turns and grows along one clean path.

// With less motion, or on a very short screen, the open sheets are a plain list instead.
export const FLAT = '(prefers-reduced-motion: reduce), (max-height: 540px)'

export type Pose = {
  // Centre of the stack on screen, and the size of its paper.
  x: number
  y: number
  width: number
  height: number
  folded: boolean
}

// The angle the canvas is seen from. The stylesheet uses the same numbers.
const TILT = 55
const TURN = -45
const GAP = 7
const COS = Math.cos((TILT * Math.PI) / 180)
const SIN = Math.sin((TILT * Math.PI) / 180)

const findPile = (id: string) => document.querySelector<HTMLElement>(`[data-pile="${id}"]`)

// Reads a stack's place from layout, so it is right even while the canvas is moving.
function centreOf(pile: HTMLElement) {
  let x = pile.offsetWidth / 2
  let y = pile.offsetHeight / 2
  for (let n: HTMLElement | null = pile; n; n = n.offsetParent as HTMLElement | null) {
    x += n.offsetLeft
    y += n.offsetTop
  }
  return { x: x - window.scrollX, y: y - window.scrollY }
}

export function poseOf(id: string): Pose | null {
  const pile = findPile(id)
  if (!pile) return null
  const { y } = centreOf(pile)
  if (y < 80 || y > window.innerHeight - 120) window.scrollBy({ top: y - window.innerHeight / 2, behavior: 'instant' })
  return { ...centreOf(pile), width: pile.offsetWidth, height: pile.offsetHeight, folded: 'folded' in pile.dataset }
}

// A sheet lying in its stack. `el` is the sheet's place in the reader.
export function onCanvas(pose: Pose, el: HTMLElement, index: number, count: number) {
  const scale = pose.width / el.offsetWidth
  const parent = el.offsetParent as HTMLElement
  const box = parent.getBoundingClientRect()
  // From the middle of the stack to the top edge of the sheet, along the paper.
  const edge = pose.folded ? -0.875 * pose.width : -pose.height / 2
  const lift = (count - 1 - index) * GAP * SIN
  const x = pose.x + edge * Math.SQRT1_2 - (box.left + el.offsetLeft)
  const y = pose.y + edge * Math.SQRT1_2 * COS - lift - (box.top + el.offsetTop)
  return `translate3d(calc(-50% + ${x.toFixed(2)}px), ${y.toFixed(2)}px, 0px) rotateX(${TILT}deg) rotateZ(${TURN}deg) scale(${scale.toFixed(4)})`
}

// The same sheet in the open stack: `d` sheets behind the one being read, or past it.
export function inHand(d: number, fit: number) {
  const behind = Math.max(d, 0)
  const past = Math.max(-d, 0)
  return `translate3d(calc(-50% + 0px), calc(${behind * -38}px + ${past * 90}%), ${behind * -90 + past * 260}px) rotateX(${past * -32}deg) rotateZ(0deg) scale(${fit})`
}

// ---- Stacking the same sheets another way ----

type Place = { x: number; y: number; z: number; width: number }

export function placesOf(root: HTMLElement): Map<string, Place> {
  const places = new Map<string, Place>()
  root.querySelectorAll<HTMLElement>('[data-pile]').forEach((pile) => {
    const centre = centreOf(pile)
    pile.querySelectorAll<HTMLElement>('[data-card]').forEach((el) => {
      places.set(el.dataset.card!, { ...centre, z: Number(el.dataset.z ?? 0) * GAP, width: pile.offsetWidth })
    })
  })
  return places
}

// Every sheet leaves its old pile, rises, and comes down on its new one.
export function flyFrom(root: HTMLElement, before: Map<string, Place>) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const easing = getComputedStyle(document.documentElement).getPropertyValue('--glide')
  const after = placesOf(root)
  root.querySelectorAll<HTMLElement>('[data-card]:not([data-ahead])').forEach((el) => {
    const a = before.get(el.dataset.card!)
    const b = after.get(el.dataset.card!)
    if (!a || !b) return
    // From a distance on screen to the same distance along the paper.
    const across = a.x - b.x
    const down = (a.y - b.y) / COS
    const x = (across - down) * Math.SQRT1_2
    const y = (across + down) * Math.SQRT1_2
    const at = (t: number, z: number, scale: number) =>
      `translate3d(${(x * t).toFixed(1)}px, ${(y * t).toFixed(1)}px, ${z.toFixed(1)}px) scale(${scale.toFixed(3)})`
    const scale = a.width / b.width
    const rise = 70 + Math.min(160, Math.hypot(across, down) * 0.16)
    const timing = { duration: 950, delay: b.z * 5 + b.x * 0.12, easing, fill: 'backwards' as const }
    // The half that stands is hinged, so it folds up as it arrives.
    const end = el.dataset.z ? at(0, b.z, 1) : getComputedStyle(el).transform
    el.animate([{ transform: at(1, a.z, scale) }, { transform: at(0.5, Math.max(a.z, b.z) + rise, (1 + scale) / 2) }, { transform: end }], timing)
  })
}
