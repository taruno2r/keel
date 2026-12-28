import { Children, Fragment, isValidElement, type HTMLAttributes, type ReactElement, type ReactNode } from 'react'
import { Separator } from '../Separator'
import './Footer.css'

/** The most links a footer shows: Figma's Links slot holds up to five. */
const MAX_LINKS = 5

/** The links as a flat list, looking inside fragments, so `<>…</>` around the Links counts each one. */
function flatten(children: ReactNode): ReactNode[] {
  return Children.toArray(children).flatMap((child) =>
    isValidElement(child) && child.type === Fragment
      ? flatten((child as ReactElement<{ children?: ReactNode }>).props.children)
      : [child],
  )
}

/** `...rest` goes to the `<footer>` element. */
export interface FooterProps extends HTMLAttributes<HTMLElement> {
  /** Same as Figma `copyrightText`: the copyright line at the start, like “©2026 Keel”. */
  copyrightText: string
  /**
   * Figma `Links` (a slot for Link): the `Link` components at the end, in order. Up to five, like Figma’s
   * slot; any after the fifth aren’t shown, and a warning says so in development. Leave it out for the
   * copyright only.
   */
  children?: ReactNode
  /**
   * The links’ name for screen readers (they’re a navigation landmark). Defaults to “Footer”. Not visible, so
   * not in Figma.
   */
  linksLabel?: string
}

/**
 * Use the footer at the bottom of every page, for the copyright and up to five links to pages people look
 * for at the end, like Privacy, Terms and Contact. Keep the link labels to a word or two. For the main way
 * around the product, use the header instead.
 */
export function Footer({ copyrightText, children, linksLabel = 'Footer', className, ...rest }: FooterProps) {
  const links = flatten(children)
  if (import.meta.env.DEV && links.length > MAX_LINKS)
    console.warn(
      `Footer shows up to ${MAX_LINKS} links, so the last ${links.length - MAX_LINKS} of ${links.length} aren’t shown.`,
    )
  return (
    <footer className={['keel-footer', className].filter(Boolean).join(' ')} {...rest}>
      {/* Figma's Separator along the top edge: decoration, the footer landmark already starts here. */}
      <Separator className="keel-footer__separator" aria-hidden="true" />
      <p className="keel-footer__copyright">{copyrightText}</p>
      {links.length > 0 && (
        <nav aria-label={linksLabel} className="keel-footer__links">
          {links.slice(0, MAX_LINKS)}
        </nav>
      )}
    </footer>
  )
}
