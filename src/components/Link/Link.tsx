import type { AnchorHTMLAttributes, ReactNode } from 'react'
import './Link.css'

/**
 * The link is a native `<a>`, so it opens in a new tab, can be copied and works with screen readers as
 * usual; `...rest` goes to that `<a>` (like `target`, `rel` or `download`).
 */
export interface LinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  /** Figma `label`: the link text. Write where it goes, like “Read the privacy policy”, not “Click here”. */
  children: ReactNode
  /** Code only: where the link goes. Always required: something that does an action instead is a button. */
  href: string
}

/**
 * Use a link to take people to another page or place, like a help article or the terms. It can sit inside
 * a sentence, where it takes the size of the text around it. To do something, like saving or opening a
 * dialog, use a button instead. Write the link text so it says where it goes, like “Read the privacy
 * policy”, not “Click here”.
 */
export function Link({ children, className, ...rest }: LinkProps) {
  return (
    <a className={['keel-link', className].filter(Boolean).join(' ')} {...rest}>
      {children}
    </a>
  )
}
