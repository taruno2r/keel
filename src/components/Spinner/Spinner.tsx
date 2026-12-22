import type { HTMLAttributes } from 'react'
import { ICON_MIN_SIZE } from '../Icon'
import './Spinner.css'

/** Figma's Spinner is 48×48px. */
const DEFAULT_SIZE = 48

/** The ring from Figma's "Loader (Stroke)" vector, drawn in a 48×48 box (outlined, so it scales with the size). */
const RING =
  'M42 24C42 20.44 40.945 16.96 38.967 14C36.989 11.04 34.178 8.733 30.889 7.37C27.6 6.008 23.98 5.651 20.488 6.346C16.997 7.04 13.79 8.755 11.273 11.273C8.755 13.79 7.04 16.997 6.346 20.488C5.651 23.98 6.008 27.6 7.37 30.889C8.733 34.178 11.04 36.989 14 38.967C16.96 40.945 20.44 42 24 42C25.657 42 27 43.343 27 45C27 46.657 25.657 48 24 48C19.253 48 14.613 46.592 10.666 43.955C6.72 41.318 3.644 37.57 1.827 33.185C0.011 28.799 -0.465 23.973 0.461 19.317C1.387 14.662 3.673 10.386 7.029 7.029C10.386 3.673 14.662 1.387 19.317 0.461C23.973 -0.465 28.799 0.011 33.185 1.827C37.57 3.644 41.318 6.72 43.955 10.666C46.592 14.613 48 19.253 48 24C48 25.657 46.657 27 45 27C43.343 27 42 25.657 42 24Z'

/**
 * The spinner has no Figma properties: in Figma you resize the instance (its aspect ratio is locked) instead of
 * setting `size`. `children` is left out: the spinner draws its own ring.
 */
export interface SpinnerProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
  /**
   * Code only (Figma resizes the instance instead). Width and height in pixels; the spinner is always square and
   * the ring's thickness scales with it (1/8 of the size). Defaults to 48, Figma's size. Anything below 12 is
   * drawn at 12, the smallest Icon size.
   */
  size?: number
  /**
   * Code only (in Figma you override the fill on the instance), like Icon's `color`. Any CSS colour, including a
   * token, like `var(--keel-color-icon-on-accent)` for a spinner on an accent surface inside another component.
   * Defaults to `--keel-color-icon-default`, the colour Figma's spinner is bound to.
   */
  color?: string
  /**
   * Code only: what screen readers announce while the spinner shows, as a polite status. Defaults to “Loading”;
   * name the work when it helps, like “Saving changes”. Pass an empty string when visible text next to the
   * spinner already says it, so it isn't announced twice (the spinner is then hidden from screen readers).
   */
  label?: string
}

/**
 * Use a spinner to show that something is loading or being processed when you can't tell how long it will
 * take, like fetching results or saving a form. When the wait has a known length, show progress instead. Put a
 * short message next to it when the reason for waiting isn't obvious, and keep it in place only while the work
 * is going on.
 */
export function Spinner({ size = DEFAULT_SIZE, color, label = 'Loading', className, style, ...rest }: SpinnerProps) {
  const px = Math.max(ICON_MIN_SIZE, size)
  const a11y = label ? { role: 'status' } : { 'aria-hidden': true as const }
  return (
    <span
      className={['keel-spinner', className].filter(Boolean).join(' ')}
      style={{ width: px, height: px, ...(color ? { color } : undefined), ...style }}
      {...a11y}
      {...rest}
    >
      <svg className="keel-spinner__ring" viewBox="0 0 48 48" width={px} height={px} fill="currentColor" focusable="false" aria-hidden="true">
        <path d={RING} />
      </svg>
      {label && <span className="keel-spinner__label">{label}</span>}
    </span>
  )
}
