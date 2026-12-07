import type { HTMLAttributes } from 'react'
import './Separator.css'

/**
 * The separator is a native `<hr>`, which screen readers announce as a separator; `...rest` goes to that
 * `<hr>`. For a purely visual line that doesn't divide content into sections, pass `aria-hidden`.
 */
export type SeparatorProps = HTMLAttributes<HTMLHRElement>

/**
 * Use a separator to divide groups of content, like the sections of a settings page or the items above
 * and below a list. It stretches across its container; set the space around it with the layout’s gap.
 * Use it sparingly: spacing alone often separates content well enough. For a line that’s only decoration,
 * pass `aria-hidden`, so screen readers don’t announce it.
 */
export function Separator({ className, ...rest }: SeparatorProps) {
  return <hr className={['keel-separator', className].filter(Boolean).join(' ')} {...rest} />
}
